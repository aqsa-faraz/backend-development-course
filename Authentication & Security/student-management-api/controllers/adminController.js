const Student = require('../models/Student');

// @desc    Get all registered students
// @route   GET /api/admin/students
// @access  Admin only
const getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find().select('-password');
    return res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a student by ID
// @route   DELETE /api/admin/students/:id
// @access  Admin only
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllStudents, deleteStudent };
