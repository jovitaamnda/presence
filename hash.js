// hash.js
const bcrypt = require('bcryptjs');

const password = '123456';
bcrypt.hash(password, 10, (err, hash) => {
  if (err) throw err;
  console.log('Hash:', hash);
  console.log('Copy ini ke Prisma Studio → password');
});