const Student = require('../models/Student');
const { uploadToCloudinary } = require('../config/cloudinary');

// @desc    Get logged-in user's profile
// @route   GET /api/student/profile
// @access  Authenticated (Student & Admin)
const getOwnProfile = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in user's profile picture
// @route   PATCH /api/student/profile-image
// @access  Authenticated (Student & Admin)
const updateProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a valid image file (JPG, JPEG, or PNG).',
      });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer);

    const updatedUser = await Student.findByIdAndUpdate(
      req.user._id,
      { profileImage: uploadResult.secure_url },
      { new: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile picture updated successfully.',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOwnProfile, updateProfileImage };
