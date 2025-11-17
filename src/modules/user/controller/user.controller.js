// src/modules/user/controller/user.controller.js
const userService = require('../service/user.service');
const { success, error } = require('../../../../utils/response');

const getProfile = async (req, res) => {
  try {
    const result = await userService.getProfile(req.user.id);
    return success(res, result);
  } catch (err) {
    return error(res, err.message);
  }
};

const updateProfile = async (req, res) => {
  try {
    const result = await userService.updateProfile(req.user.id, req.body);
    return success(res, result, 'Profil diperbarui');
  } catch (err) {
    return error(res, err.message);
  }
};

module.exports = { getProfile, updateProfile };