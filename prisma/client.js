// prisma/client.js
const { PrismaClient } = require('../generated/client'); // DARI generated/prisma

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
  errorFormat: 'pretty'
});

module.exports = { prisma };