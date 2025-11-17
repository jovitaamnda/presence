// src/modules/holiday/controller/holiday.controller.js
const holidayService = require('../service/holiday.service');
const { success, error } = require('../../../../utils/response');

const create = async (req, res) => {
  try {
    const { date, name, is_national } = req.body;
    if (!date || !name) throw new Error('date dan name wajib diisi');

    const holiday = await holidayService.createHoliday({ date, name, is_national });
    return success(res, holiday, 'Hari libur berhasil ditambahkan');
  } catch (err) {
    return error(res, err.message);
  }
};

const getAll = async (req, res) => {
  try {
    const holidays = await holidayService.getAll();
    return success(res, holidays);
  } catch (err) {
    return error(res, err.message);
  }
};

const getUpcoming = async (req, res) => {
  try {
    const holidays = await holidayService.getUpcoming();
    return success(res, holidays);
  } catch (err) {
    return error(res, err.message);
  }
};

module.exports = { create, getAll, getUpcoming };