// src/modules/auth/controller/auth.controller.js
const { prisma } = require('../../../../prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { success, error } = require('../../../../utils/response');

const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) throw new Error('Name, email, password wajib');

    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.users.create({
      data: { name, email, password: hash, phone, role: 'employee' }
    });

    return success(res, { id: user.id, email: user.email }, 'Register berhasil');
  } catch (err) {
    return error(res, err.message);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw new Error('Email dan password wajib');

    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) throw new Error('User tidak ditemukan');

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new Error('Password salah');

    const token = jwt.sign(
      { id: user.id.toString(), email: user.email, role: user.role },
      process.env.JWT_SECRET || 'supersecret123',
      { expiresIn: '7d' }
    );

    // INI YANG DIBACA OLEH MIDDLEWARE!
    return success(res, {
      token,
      user: {
        id: user.id.toString(),  // WAJIB ADA & STRING!
        name: user.name,
        email: user.email,
        role: user.role
      }
    }, 'Login berhasil');
  } catch (err) {
    return error(res, err.message);
  }
};

module.exports = { register, login };