const express = require('express');
const rateLimit = require('express-rate-limit');
const { registerStudent, loginUser } = require('../controllers/authController');
const { uploadProfileImage } = require('../middleware/uploadMiddleware');
const { validateRegistration, validateLogin } = require('../middleware/validationMiddleware');

const router = express.Router();

// Rate limiter: max 5 login attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.',
  },
});

// Note: uploadProfileImage runs first to parse multipart/form-data fields before express-validator
router.post('/register', uploadProfileImage, validateRegistration, registerStudent);
router.post('/login', loginLimiter, validateLogin, loginUser);

module.exports = router;
