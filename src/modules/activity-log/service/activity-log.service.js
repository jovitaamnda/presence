// src/modules/activity-log/service/activity-log.service.js
const { prisma } = require('../../../../prisma/client');
const { success, error } = require('../../../../utils/response');

const getLogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 50;
    const skip = (page - 1) * limit;

    const [total, logs] = await Promise.all([
      prisma.activity_log.count(),
      prisma.activity_log.findMany({
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          user: { select: { name: true, email: true } }
        }
      })
    ]);

    const formatted = logs.map(log => ({
      id: log.id.toString(),
      user: log.user ? `${log.user.name} (${log.user.email})` : 'Unknown',
      action: log.action,
      description: log.description,
      ip_address: log.ip_address,
      created_at: log.created_at.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
    }));

    return success(res, {
      data: formatted,
      pagination: { total, page, limit, total_pages: Math.ceil(total / limit) }
    }, 'Activity log berhasil diambil');
  } catch (err) {
    return error(res, err.message || 'Gagal mengambil log');
  }
};

module.exports = { getLogs };