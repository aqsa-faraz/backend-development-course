const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');

router.post('/register', upload.single('profileImage'), register);
router.get('/verify/:token', verifyEmail);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;
