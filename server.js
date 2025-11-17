// server.js
const express = require('express');
const cors = require('cors');
const moment = require('moment-timezone');
const { auth } = require('./src/middleware/auth.middleware');
const allRoutes = require('./src/modules/route/index');
const { prisma } = require('./prisma/client');

const app = express();

app.use(cors());
app.use(express.json());

// === KONEKSI DB ===
async function connectDB() {
  try {
    await prisma.$connect();
    console.log('Database Connect Successfully');
  } catch (err) {
    console.error('Database Connection Failed:', err.message);
    process.exit(1);
  }
}
connectDB();

// === PUBLIC: Info Server ===
app.get('/', (req, res) => {
  const now = moment().tz('Asia/Jakarta');
  res.json({
    message: 'Presence API',
    time: now.format('YYYY-MM-DD HH:mm:ss'),
    timezone: 'WIB',
    country: 'ID',
    status: 'OK'
  });
});

// === PUBLIC: Auth Routes (TANPA MIDDLEWARE) ===
app.use('/api/auth', allRoutes); // → /api/auth/register, /api/auth/login

// === PROTECTED: Semua route lain ===
app.use('/api', auth, allRoutes); // → /api/attendance/..., /api/user/...

// === GRACEFUL SHUTDOWN ===
const server = app.listen(process.env.PORT || 3000, () => {
  const now = moment().tz('Asia/Jakarta').format('YYYY-MM-DD HH:mm:ss');
  console.log(`Server running on http://localhost:${process.env.PORT || 3000}`);
  console.log(`Waktu: ${now} WIB`);
  console.log(`Negara: ID`);
});

process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});