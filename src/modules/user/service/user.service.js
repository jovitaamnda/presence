// src/modules/user/service/user.service.js
const { prisma } = require('../../../../prisma/client');

const getProfile = async (userId) => {
  return prisma.users.findUnique({
    where: { id: BigInt(userId) },
    select: { id: true, name: true, email: true, phone: true, role: true },
  });
};

const updateProfile = async (userId, data) => {
  return prisma.users.update({
    where: { id: BigInt(userId) },
    data,
  });
};

module.exports = { getProfile, updateProfile };