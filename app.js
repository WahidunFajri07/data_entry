// app.js
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const cookieParser = require('cookie-parser');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');

// protect CRUD
const { requireAuth } = require('./middleware/auth');
const csrf = require('csurf');

// Load Routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const bukuRoutes = require('./routes/buku');

const app = express();
const PORT = process.env.PORT;

// Ensure SESSION_SECRET exists
if (!process.env.SESSION_SECRET) {
  console.error('FATAL: SESSION_SECRET not set in .env');
  process.exit(1);
}

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Session setup — using .env secret
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // set to true if using HTTPS
}));

// Flash messages
app.use(flash());

// CSRF protection (must come after session)
const csrfProtection = csrf({ cookie: false });
app.use(csrfProtection);

// Make CSRF token and user session available in all views
app.use((req, res, next) => {
  res.locals.csrfToken = req.csrfToken();
  res.locals.user = req.session.userId ? {
    id: req.session.userId,
    name: req.session.userName,
    role: req.session.userRole
  } : null;
  next();
});

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);

// Set Routes
app.use('/auth', authRoutes);
app.use('/students', requireAuth, studentRoutes);
app.use('/buku', requireAuth, bukuRoutes);

//===== Role-Based Dashboard Routes=====
app.get('/admin/dashboard', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'ADMIN') {
    req.flash('error', 'Akses ditolak. Halaman ini hanya untuk admin.');
    return res.redirect('/auth/login');
  }
  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    userName: req.session.userName,
    userRole: req.session.userRole,
    messages: req.flash()
  });
});

// Home route
app.get('/', (req, res) => {
  if (req.session.userId) {
    if (req.session.userRole === 'ADMIN') {
      return res.redirect('/admin/dashboard');
    }
  }
  res.redirect('/auth/login');
});

// Global 404 handler (optional)
app.use((req, res) => {
  res.status(404).render('errors/404', { title: 'Halaman Tidak Ditemukan' });
});

// Global error handler for CSRF and other errors
app.use((err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    req.flash('error', 'Permintaan tidak valid. Token keamanan hilang atau kedaluwarsa.');
    return res.redirect('/auth/login');
  }
  console.error(err.stack);
  res.status(500).send('Terjadi kesalahan pada server.');
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});