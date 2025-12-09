// middleware/auth.js
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    req.flash('error', 'Anda harus login terlebih dahulu');
    return res.redirect('/auth/login');
  }
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.userId) {
      req.flash('error', 'Anda harus login terlehih dahulu');
      return res.redirect('/auth/login');
    }
    if (req.session.userRole !== role) {
      req.flash('error', 'Akses ditolak');
      return res.redirect('/auth/login');
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
