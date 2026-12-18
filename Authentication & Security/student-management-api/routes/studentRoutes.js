const express = require('express');
const { getOwnProfile, updateProfileImage } = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { uploadProfileImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/profile', protect, getOwnProfile);
router.patch('/profile-image', protect, uploadProfileImage, updateProfileImage);

module.exports = router;
