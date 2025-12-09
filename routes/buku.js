const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const bukuController = require('../controllers/bukuController');

// Validation rules
const bookValidation = [
  body('kode_buku').isInt().withMessage('Book code must be an integer'),
  body('judul_buku').notEmpty().withMessage('Book title is required'),
  body('pengarang').optional({ nullable: true }),
  body('penerbit').optional({ nullable: true }),
  body('tgl_terbit').optional({ nullable: true }).isDate().withMessage('Invalid publication date'),
  body('kategori').optional({ nullable: true }),
  body('status_buku').isIn(['Tersedia', 'Dipinjam', 'Hilang', 'Rusak']).withMessage('Invalid book status')
];

// Routes
router.get('/', bukuController.getAllBooks);
router.get('/add', bukuController.showAddBookForm);
router.post('/add', bookValidation, bukuController.createBook);
router.get('/edit/:id', bukuController.getBookById);
router.post('/edit/:id', bookValidation, bukuController.updateBook);
router.get('/delete/:id', bukuController.deleteBook);

module.exports = router;