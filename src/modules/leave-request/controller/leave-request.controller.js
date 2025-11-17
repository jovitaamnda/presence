// src/modules/leave-request/controller/leave-request.controller.js
const { prisma } = require('../../../../prisma/client');
const { success, error } = require('../../../../utils/response');

// CREATE LEAVE REQUEST
const create = async (req, res) => {
  try {
    const userId = BigInt(req.user.id);
    const { type, start_date, end_date, reason } = req.body;

    if (!type || !start_date || !end_date) {
      throw new Error('type, start_date, dan end_date wajib diisi');
    }

    const leave = await prisma.leave_request.create({
      data: {
        user_id: userId,
        type,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        reason: reason || null
      }
    });

    return success(res, leave, 'Pengajuan cuti berhasil');
  } catch (err) {
    return error(res, err.message);
  }
};

// GET MY LEAVE REQUESTS (dengan nama approver)
const getMy = async (req, res) => {
  try {
    const leaves = await prisma.leave_request.findMany({
      where: { user_id: BigInt(req.user.id) },
      orderBy: { created_at: 'desc' },
      include: {
        approver: { select: { name: true } }
      }
    });

    const formatted = leaves.map(leave => ({
      ...leave,
      approved_by_name: leave.approver?.name || null,
      approver: undefined // bersihkan object relation
    }));

    return success(res, formatted);
  } catch (err) {
    return error(res, err.message);
  }
};

// GET ALL LEAVE REQUESTS (untuk admin)
const getAll = async (req, res) => {
  try {
    const leaves = await prisma.leave_request.findMany({
      orderBy: { created_at: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        approver: { select: { name: true } }
      }
    });

    const formatted = leaves.map(leave => ({
      ...leave,
      approved_by_name: leave.approver?.name || null,
      user_name: leave.user.name,
      approver: undefined
    }));

    return success(res, formatted);
  } catch (err) {
    return error(res, err.message);
  }
};

// HANDLE APPROVE & REJECT — HANYA ADMIN!
const handleApproval = async (req, res, newStatus) => {
  try {
    const { id } = req.params;
    const approverId = BigInt(req.user.id);

    // HANYA ADMIN YANG BOLEH
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak. Hanya Admin yang dapat menyetujui/menolak cuti.',
        time: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
        timezone: 'WIB',
        country: 'ID'
      });
    }

    const leave = await prisma.leave_request.update({
      where: { id: BigInt(id) },
      data: {
        status: newStatus,
        approved_by: approverId,
        approved_at: new Date()
      },
      include: {
        user: { select: { name: true } },
        approver: { select: { name: true } }
      }
    });

    const result = {
      ...leave,
      approved_by_name: leave.approver?.name || null,
      approver: undefined
    };

    const message = newStatus === 'approved' ? 'Cuti disetujui' : 'Cuti ditolak';
    return success(res, result, message);
  } catch (err) {
    return error(res, err.message || 'Gagal memproses cuti');
  }
};

const approve = (req, res) => handleApproval(req, res, 'approved');
const reject  = (req, res) => handleApproval(req, res, 'rejected');

module.exports = { create, getMy, getAll, approve, reject };