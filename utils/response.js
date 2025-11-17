// src/utils/response.js
const success = (res, data, message = 'Success', statusCode = 200) => {
  // === KONVERSI SEMUA BigInt KE String ===
  const convertBigInt = (obj) => {
    return JSON.parse(JSON.stringify(obj, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    ));
  };

  return res.status(statusCode).json({
    status: 'success',
    message,
    data: convertBigInt(data), // ← INI YANG PENTING!
    time: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
    timezone: 'WIB',
    country: 'ID'
  });
};

const error = (res, message = 'Error', statusCode = 400) => {
  return res.status(statusCode).json({
    status: 'error',
    message,
    time: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
    timezone: 'WIB',
    country: 'ID'
  });
};

module.exports = { success, error };