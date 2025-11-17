// src/modules/leave-request/service/leave-request.service.js
const { prisma } = require('../../../../prisma/client');
const moment = require('moment');

const create = async (userId, data) => {
  const start = moment(data.start_date).startOf('day').toDate();
  const end = moment(data.end_date).startOf('day').toDate();
  if (end < start) throw new Error('Tanggal selesai harus setelah mulai');

  return prisma.leave_request.create({
    data: {
      user_id: BigInt(userId),
      type: data.type,
      start_date: start,
      end_date: end,
      reason: data.reason,
      status: 'pending',
    },
  });
};

const getMy = async (userId) => {
  return prisma.leave_request.findMany({
    where: { user_id: BigInt(userId) },
    orderBy: { created_at: 'desc' },
  });
};

const getAll = async () => {
  return prisma.leave_request.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { created_at: 'desc' },
  });
};

const approve = async (id, approverId, status) => {
  const leave = await prisma.leave_request.findUnique({ where: { id } });
  if (!leave) throw new Error('Pengajuan tidak ditemukan');
  if (leave.status !== 'pending') throw new Error('Sudah diproses');

  const updated = await prisma.leave_request.update({
    where: { id },
    data: { status, approved_by: BigInt(approverId), approved_at: new Date() },
  });

  if (status === 'approved') {
    await autoFillAttendance(leave.user_id, leave.start_date, leave.end_date);
  }

  return updated;
};

const autoFillAttendance = async (userId, start, end) => {
  let current = moment(start);
  while (current <= moment(end)) {
    const date = current.startOf('day').toDate();
    await prisma.attendance.upsert({
      where: { user_id_date: { user_id: userId, date } },
      update: { status: 'leave' },
      create: { user_id: userId, date, status: 'leave' },
    });
    current = current.add(1, 'day');
  }
};

module.exports = { create, getMy, getAll, approve };