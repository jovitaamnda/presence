// src/modules/holiday/service/holiday.service.js
const { prisma } = require('../../../../prisma/client');
const moment = require('moment-timezone');

const createHoliday = async (data) => {
  const { date, name, is_national = true } = data;

  // Validasi date harus format YYYY-MM-DD
  const holidayDate = moment(date).format('YYYY-MM-DD');
  if (!moment(holidayDate, 'YYYY-MM-DD', true).isValid()) {
    throw new Error('Format tanggal tidak valid. Gunakan YYYY-MM-DD');
  }

  // Cek sudah ada belum
  const exists = await prisma.holiday.findUnique({
    where: { date: new Date(holidayDate) }
  });
  if (exists) throw new Error('Tanggal sudah jadi hari libur');

  return prisma.holiday.create({
    data: {
      date: new Date(holidayDate),
      name,
      is_national
    }
  });
};

const getAll = async () => {
  return prisma.holiday.findMany({
    orderBy: { date: 'desc' }
  });
};

const getUpcoming = async () => {
  const today = moment().tz('Asia/Jakarta').startOf('day').toDate();
  return prisma.holiday.findMany({
    where: { date: { gte: today } },
    orderBy: { date: 'asc' },
    take: 10
  });
};

module.exports = { createHoliday, getAll, getUpcoming };