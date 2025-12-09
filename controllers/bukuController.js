// bukuController.js
const db = require('../config/database');
const { validationResult } = require('express-validator');

// Get all books
const getAllBooks = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM buku ORDER BY id DESC');
    res.render('buku/index', {
      layout: 'admin',
      title: 'Kelola Buku',
      activePage: 'buku',
      books: rows,
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error retrieving books');
    res.redirect('/buku');
  }
};

// Get book by ID
const getBookById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM buku WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Book not found');
      return res.redirect('/buku');
    }
    res.render('buku/edit', {
      layout: 'admin',
      title: 'Edit Buku',
      activePage: 'buku',
      book: rows[0],
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error retrieving book');
    res.redirect('/buku');
  }
};

// Show add book form
const showAddBookForm = (req, res) => {
  res.render('buku/add', {
    layout: 'admin',
    title: 'Tambah Buku',
    activePage: 'buku',
    messages: req.flash()
  });
};

// Create a new book
const createBook = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map(err => err.msg).join(','));
    return res.redirect('/buku/add');
  }

  try {
    const { kode_buku, judul_buku, pengarang, penerbit, tgl_terbit, kategori, status_buku } = req.body;

    const [existingBook] = await db.query('SELECT * FROM buku WHERE kode_buku = ?', [kode_buku]);
    if (existingBook.length > 0) {
      req.flash('error', 'Book code already exists');
      return res.redirect('/buku/add');
    }

    await db.query(
      'INSERT INTO buku (kode_buku, judul_buku, pengarang, penerbit, tgl_terbit, kategori, status_buku) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [kode_buku, judul_buku, pengarang, penerbit, tgl_terbit, kategori, status_buku]
    );

    req.flash('success', 'Book added successfully');
    res.redirect('/buku');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error adding book');
    res.redirect('/buku/add');
  }
};

// Update a book
const updateBook = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map(err => err.msg).join(','));
    return res.redirect(`/buku/edit/${req.params.id}`);
  }

  try {
    const { kode_buku, judul_buku, pengarang, penerbit, tgl_terbit, kategori, status_buku } = req.body;

    await db.query(
      'UPDATE buku SET kode_buku = ?, judul_buku = ?, pengarang = ?, penerbit = ?, tgl_terbit = ?, kategori = ?, status_buku = ? WHERE id = ?',
      [kode_buku, judul_buku, pengarang, penerbit, tgl_terbit, kategori, status_buku, req.params.id]
    );

    req.flash('success', 'Book updated successfully');
    res.redirect('/buku');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error updating book');
    res.redirect(`/buku/edit/${req.params.id}`);
  }
};

// Delete a book
const deleteBook = async (req, res) => {
  try {
    await db.query('DELETE FROM buku WHERE id = ?', [req.params.id]);
    req.flash('success', 'Book deleted successfully');
    res.redirect('/buku');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error deleting book');
    res.redirect('/buku');
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  showAddBookForm,
  createBook,
  updateBook,
  deleteBook
};