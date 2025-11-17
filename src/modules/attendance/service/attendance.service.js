// src/modules/attendance/service/attendance.service.js
const { prisma } = require('../../../../prisma/client');
const moment = require('moment');

const clockIn = async (userId, lat, long) => {
  const today = moment().startOf('day').toDate();
  const existing = await prisma.attendance.findUnique({
    where: { user_id_date: { user_id: BigInt(userId), date: today } },
  });

  if (existing?.clock_in) throw new Error('Sudah clock in hari ini');

  return prisma.attendance.upsert({
    where: { user_id_date: { user_id: BigInt(userId), date: today } },
    update: { clock_in: new Date(), lat_in: lat, long_in: long },
    create: {
      user_id: BigInt(userId),
      date: today,
      clock_in: new Date(),
      lat_in: lat,
      long_in: long,
      status: 'on_time',
    },
  });
};

const clockOut = async (userId, lat, long) => {
  const today = moment().startOf('day').toDate();
  const attendance = await prisma.attendance.findUnique({
    where: { user_id_date: { user_id: BigInt(userId), date: today } },
  });

  if (!attendance?.clock_in) throw new Error('Belum clock in');
  if (attendance.clock_out) throw new Error('Sudah clock out');

  const status = calculateStatus(attendance.clock_in, new Date());

  return prisma.attendance.update({
    where: { id: attendance.id },
    data: { clock_out: new Date(), lat_out: lat, long_out: long, status },
  });
};

const calculateStatus = (clockIn, clockOut) => {
  const inHour = moment(clockIn).hour();
  const duration = moment(clockOut).diff(moment(clockIn), 'hours', true);
  if (inHour > 9) return 'late';
  if (duration < 8) return 'early_leave';
  return 'on_time';
};

const getToday = async (userId) => {
  const today = moment().startOf('day').toDate();
  return prisma.attendance.findUnique({
    where: { user_id_date: { user_id: BigInt(userId), date: today } },
    include: { holiday: true, leave_request: true },
  });
};

const getHistory = async (userId) => {
  return prisma.attendance.findMany({
    where: { user_id: BigInt(userId) },
    orderBy: { date: 'desc' },
    take: 30,
  });
};

module.exports = { clockIn, clockOut, getToday, getHistory };