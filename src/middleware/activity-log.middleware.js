// src/middleware/activity-log.middleware.js
const { prisma } = require('../../prisma/client');

const activityLog = async (req, res, next) => {
  const start = Date.now();

  // Simpan response body sementara (untuk login)
  const originalJson = res.json;
  let responseBody = null;

  res.json = function (body) {
    responseBody = body;
    return originalJson.call(this, body);
  };

  res.on('finish', async () => {
    try {
      // Coba ambil user ID dari req.user (setelah auth)
      let userId = req.user?.id ? BigInt(req.user.id) : null;

      // Kalau belum ada (misal login), ambil dari response body
      if (!userId && req.path.includes('/login') && res.statusCode === 200 && responseBody) {
        if (responseBody.data && responseBody.data.user && responseBody.data.user.id) {
          userId = BigInt(responseBody.data.user.id);
        }
      }

      // Kalau tetap tidak ada user → skip log
      if (!userId) return;

      let action = '';
      let description = '';
      let related_table = null;
      let related_id = null;

      const path = req.path;
      const method = req.method;

      // DETEKSI AKSI
      if (method === 'POST' && path.includes('/login')) {
        action = 'login';
        description = 'Login berhasil';
      }
      else if (method === 'POST' && path.includes('/register')) {
        action = 'register';
        description = 'Registrasi akun baru';
      }
      else if (method === 'POST' && path.includes('/clock-in')) {
        action = 'clock_in';
        description = 'Clock in berhasil';
        related_table = 'attendance';
      }
      else if (method === 'POST' && path.includes('/clock-out')) {
        action = 'clock_out';
        description = 'Clock out berhasil';
        related_table = 'attendance';
      }
      else if (method === 'POST' && path.includes('/leave-request') && !path.includes('/approve') && !path.includes('/reject')) {
        action = 'leave_request_created';
        description = 'Mengajukan cuti';
        related_table = 'leave_request';
      }
      else if (path.includes('/approve')) {
        action = 'leave_approved';
        description = `Menyetujui cuti ID: ${req.params.id}`;
        related_table = 'leave_request';
        related_id = BigInt(req.params.id);
      }
      else if (path.includes('/reject')) {
        action = 'leave_rejected';
        description = `Menolak cuti ID: ${req.params.id}`;
        related_table = 'leave_request';
        related_id = BigInt(req.params.id);
      }
      else if (path.includes('/profile') && method === 'PATCH') {
        action = 'profile_updated';
        description = 'Update profil';
      }

      if (!action) {
        action = 'unknown_action';
        description = `${method} ${path}`;
      }

      await prisma.activity_log.create({
        data: {
          user_id: userId,
          action,
          description,
          ip_address: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown',
          user_agent: req.headers['user-agent'] || 'unknown',
          related_table,
          related_id,
          created_at: new Date()
        }
      });
    } catch (err) {
      console.error('Activity log gagal:', err.message);
    }
  });

  next();
};

module.exports = { activityLog };