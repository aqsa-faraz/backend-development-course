const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const { uploadToCloudinary } = require('../config/cloudinary');
const { sendWelcomeEmail } = require('../config/mailer');

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
const registerStudent = async (req, res, next) => {
  try {
    const { name, email, password, course } = req.body;

    // Ensure profile image is attached
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Profile image (JPG, JPEG, or PNG) is required.',
      });
    }

    // Check for duplicate email -> 409 Conflict
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: 'A student with this email already exists.',
      });
    }

    // Hash password using bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Upload image buffer to Cloudinary
    const uploadResult = await uploadToCloudinary(req.file.buffer);

    // Create student (role is hardcoded to 'student' to prevent privilege escalation)
    const student = await Student.create({
      name,
      email,
      password: hashedPassword,
      course,
      profileImage: uploadResult.secure_url,
      role: 'student',
    });

    // Send welcome email automatically
    await sendWelcomeEmail(student.email, student.name, student.course);

    // Exclude password from response
    const studentResponse = {
      id: student._id,
      name: student.name,
      email: student.email,
      course: student.course,
      profileImage: student.profileImage,
      role: student.role,
      createdAt: student.createdAt,
    };

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully. Welcome email sent.',
      data: studentResponse,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get JWT
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Fetch user including password field
    const user = await Student.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Verify password with bcrypt.compare()
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate 15-minute JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        course: user.course,
        profileImage: user.profileImage,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerStudent, loginUser };
