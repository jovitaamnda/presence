// src/modules/attendance/controller/attendance.controller.js
const { prisma } = require('../../../../prisma/client');
const { success, error } = require('../../../../utils/response');
const moment = require('moment-timezone');

const clockIn = async (req, res) => {
  try {
    const userId = BigInt(req.user.id);

    // FIXED: AMBIL LAT & LONG DENGAN CHECK AMAN
    const lat = req.body.lat ? parseFloat(req.body.lat) : null;
    const long = req.body.long ? parseFloat(req.body.long) : null;

    // WAJIB ADA — TIDAK BOLEH NULL!
    if (lat === null || long === null) {
      return error(res, 'Lokasi GPS wajib diaktifkan saat clock in!');
    }

    if (isNaN(lat) || isNaN(long)) {
      return error(res, 'Koordinat GPS tidak valid!');
    }

    const note = req.body.note || null;

    const now = moment().tz('Asia/Jakarta');
    const today = now.format('YYYY-MM-DD');
    const timeNow = now.toDate();

    // Cek libur & cuti
    const [holiday, approvedLeave] = await Promise.all([
      prisma.holiday.findUnique({ where: { date: new Date(today) } }),
      prisma.leave_request.findFirst({
        where: {
          user_id: userId,
          status: 'approved',
          start_date: { lte: new Date(today) },
          end_date: { gte: new Date(today) }
        }
      })
    ]);

    const existing = await prisma.attendance.findUnique({
      where: { user_id_date: { user_id: userId, date: new Date(today) } }
    });

    if (existing?.clock_in) {
      return error(res, 'Kamu sudah clock in hari ini');
    }

    let status = 'pending';
    if (holiday) status = 'holiday';
    else if (approvedLeave) status = 'leave';
    else {
      const jamMasuk = now.clone().set({ hour: 8, minute: 0, second: 0 });
      status = now.isAfter(jamMasuk) ? 'late' : 'on_time';
    }

    const attendance = await prisma.attendance.upsert({
      where: { user_id_date: { user_id: userId, date: new Date(today) } },
      update: {
        clock_in: timeNow,
        lat_in: lat,
        long_in: long,
        status,
        note: note || existing?.note
      },
      create: {
        user_id: userId,
        date: new Date(today),
        clock_in: timeNow,
        lat_in: lat,
        long_in: long,
        status,
        note
      }
    });

    const message = holiday
      ? `Hari libur: ${holiday.name}`
      : approvedLeave
      ? `Sedang cuti: ${approvedLeave.type}`
      : status === 'on_time' ? 'Clock in tepat waktu!' : 'Clock in terlambat';

    return success(res, attendance, message);
  } catch (err) {
    return error(res, err.message || 'Clock in gagal');
  }
};

// CLOCK OUT — FIXED STATUS ENUM!
const clockOut = async (req, res) => {
  try {
    const userId = BigInt(req.user.id);

    // FIXED: AMBIL LAT & LONG DENGAN CHECK AMAN
    const lat = req.body.lat ? parseFloat(req.body.lat) : null;
    const long = req.body.long ? parseFloat(req.body.long) : null;

    // WAJIB ADA — TIDAK BOLEH NULL!
    if (lat === null || long === null) {
      return error(res, 'Lokasi GPS wajib diaktifkan saat clock out!');
    }

    if (isNaN(lat) || isNaN(long)) {
      return error(res, 'Koordinat GPS tidak valid!');
    }

    const note = req.body.note || null;
    const now = moment().tz('Asia/Jakarta');
    const today = now.format('YYYY-MM-DD');

    const attendance = await prisma.attendance.findUnique({
      where: { user_id_date: { user_id: userId, date: new Date(today) } }
    });

    if (!attendance) return error(res, 'Kamu belum clock in hari ini');
    if (attendance.clock_out) return error(res, 'Kamu sudah clock out hari ini');

    // FIXED: GUNAKAN ENUM YANG ADA — "on_time" untuk present
    let newStatus = attendance.status;
    if (attendance.status === 'on_time' || attendance.status === 'late') {
      newStatus = 'on_time'; // atau 'present' kalau sudah tambah enum
    }

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        clock_out: now.toDate(),
        lat_out: lat,
        long_out: long,
        note: note || attendance.note,
        status: newStatus
      }
    });

    return success(res, updated, 'Clock out berhasil');
  } catch (err) {
    return error(res, err.message || 'Clock out gagal');
  }
};

// GET TODAY
const getToday = async (req, res) => {
  try {
    const userId = BigInt(req.user.id);
    const today = moment().tz('Asia/Jakarta').format('YYYY-MM-DD');
    const todayDate = new Date(today);

    const attendance = await prisma.attendance.findUnique({
      where: { user_id_date: { user_id: userId, date: todayDate } }
    });

    if (attendance) return success(res, attendance);

    const [holiday, approvedLeave] = await Promise.all([
      prisma.holiday.findUnique({ where: { date: todayDate } }),
      prisma.leave_request.findFirst({
        where: {
          user_id: userId,
          status: 'approved',
          start_date: { lte: todayDate },
          end_date: { gte: todayDate }
        }
      })
    ]);

    if (holiday) {
      return success(res, { date: today, status: 'holiday', holiday_name: holiday.name });
    }

    if (approvedLeave) {
      return success(res, { date: today, status: 'leave', leave_type: approvedLeave.type });
    }

    return success(res, { date: today, status: 'absent' });
  } catch (err) {
    return error(res, err.message);
  }
};

// GET HISTORY
const getHistory = async (req, res) => {
  try {
    const userId = BigInt(req.user.id);
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const [total, data] = await Promise.all([
      prisma.attendance.count({ where: { user_id: userId } }),
      prisma.attendance.findMany({
        where: { user_id: userId },
        orderBy: { date: 'desc' },
        skip,
        take: limit
      })
    ]);

    return success(res, {
      data,
      pagination: { total, page, limit, total_pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return error(res, err.message);
  }
};

module.exports = { clockIn, clockOut, getToday, getHistory };