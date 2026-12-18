const express = require('express');
const { getAllStudents, deleteStudent } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/students', getAllStudents);
router.delete('/students/:id', deleteStudent);

module.exports = router;
