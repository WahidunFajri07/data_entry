const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const studentController = require('../controllers/studentController');

// Validation rules
const studentValidation = [
  body('nim').notEmpty().withMessage('NIM is required'),
  body('nama').notEmpty().withMessage('Name is required'),
  body('jk').isIn(['L', 'P']).withMessage('Invalid gender'),
  body('prodi').isIn(['TIF', 'IND', 'PET']).withMessage('Invalid study program')
];

// Routes
router.get('/', studentController.getAllStudents);
router.get('/add', studentController.showAddStudentForm);
router.post('/add', studentValidation, studentController.createStudent);
router.get('/edit/:id', studentController.getStudentById);
router.post('/edit/:id', studentValidation, studentController.updateStudent);
router.get('/delete/:id', studentController.deleteStudent);

module.exports = router;