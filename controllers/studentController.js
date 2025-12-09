// studentController.js
const db = require('../config/database');
const { validationResult } = require('express-validator');

// Get all students
const getAllStudents = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM students ORDER BY id DESC');
    res.render('students/index', {
      layout: 'admin',
      title: 'Kelola Mahasiswa',
      activePage: 'students',
      students: rows,
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error retrieving students');
    res.redirect('/students');
  }
};

// Get student by ID
const getStudentById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Student not found');
      return res.redirect('/students');
    }
    res.render('students/edit', {
      layout: 'admin',
      title: 'Edit Mahasiswa',
      activePage: 'students',
      student: rows[0],
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error retrieving student');
    res.redirect('/students');
  }
};

// Show add student form
const showAddStudentForm = (req, res) => {
  res.render('students/add', {
    layout: 'admin',
    title: 'Tambah Mahasiswa',
    activePage: 'students',
    messages: req.flash()
  });
};

// Create a new student
const createStudent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map(err => err.msg).join(','));
    return res.redirect('/students/add');
  }

  try {
    const { nim, nama, jk, prodi } = req.body;

    const [existingStudent] = await db.query('SELECT * FROM students WHERE nim = ?', [nim]);
    if (existingStudent.length > 0) {
      req.flash('error', 'Student NIM already exists');
      return res.redirect('/students/add');
    }

    await db.query(
      'INSERT INTO students (nim, nama, jk, prodi) VALUES (?, ?, ?, ?)',
      [nim, nama, jk, prodi]
    );

    req.flash('success', 'Student added successfully');
    res.redirect('/students');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error adding student');
    res.redirect('/students/add');
  }
};

// Update a student
const updateStudent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map(err => err.msg).join(','));
    return res.redirect(`/students/edit/${req.params.id}`);
  }

  try {
    const { nim, nama, jk, prodi } = req.body;

    await db.query(
      'UPDATE students SET nim = ?, nama = ?, jk = ?, prodi = ? WHERE id = ?',
      [nim, nama, jk, prodi, req.params.id]
    );

    req.flash('success', 'Student updated successfully');
    res.redirect('/students');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error updating student');
    res.redirect(`/students/edit/${req.params.id}`);
  }
};

// Delete a student
const deleteStudent = async (req, res) => {
  try {
    await db.query('DELETE FROM students WHERE id = ?', [req.params.id]);
    req.flash('success', 'Student deleted successfully');
    res.redirect('/students');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error deleting student');
    res.redirect('/students');
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  showAddStudentForm
};