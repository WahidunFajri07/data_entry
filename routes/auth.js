// routes/auth.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const flash = require('connect-flash');

// Login page (GET)
router.get('/login', (req, res) => {
  res.render('auth/login', {
    title: 'Login',
    messages: req.flash()
  });
});

// Login form submission (POST)
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email tidak valid'),
    body('password').notEmpty().withMessage('Password wajib diisi')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array()[0].msg);
      return res.redirect('/auth/login');
    }

    const { email, password } = req.body;

    try {
      const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
      if (rows.length === 0) {
        req.flash('error', 'Email atau password salah');
        return res.redirect('/auth/login');
      }

      const user = rows[0];

      // Check if user is approved (optional)
      if (!user.is_approved) {
        req.flash('error', 'Akun Anda belum disetujui oleh admin');
        return res.redirect('/auth/login');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        req.flash('error', 'Email atau password salah');
        return res.redirect('/auth/login');
      }

      // Save user in session
      req.session.userId = user.id;
      req.session.userRole = user.role;
      req.session.userName = user.name;

      // Redirect based on role (optional)
      if (user.role === 'ADMIN') {
        return res.redirect('/admin/dashboard');
      } else if (user.role === 'DOSEN') {
        return res.redirect('/dosen/dashboard');
      } else {
        return res.redirect('/mahasiswa/dashboard');
      }
    } catch (err) {
      console.error(err);
      req.flash('error', 'Terjadi kesalahan server');
      res.redirect('/auth/login');
    }
  }
);

// Logout route
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/auth/login');
  });
});

module.exports = router;
