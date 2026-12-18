const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error('Unsupported file type. Only JPG, JPEG, and PNG are allowed.');
    err.statusCode = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB limit
  fileFilter,
});

// Wrapper to catch Multer errors and return exact HTTP status codes (413 / 400)
const uploadProfileImage = (req, res, next) => {
  req.body = req.body || {};
  const singleUpload = upload.single('profileImage');

  singleUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: 'File too large. Maximum allowed size is 2 MB.',
        });
      }
      return res.status(400).json({ success: false, message: err.message });
    } else if (err) {
      return res.status(err.statusCode || 400).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });
};

module.exports = { uploadProfileImage };
