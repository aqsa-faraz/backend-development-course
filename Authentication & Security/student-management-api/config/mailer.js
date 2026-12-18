const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendWelcomeEmail = async (toEmail, studentName, course) => {
  const mailOptions = {
    from: `"Student Portal" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Welcome to Student Portal',
    text: `Hello ${studentName},\n\nCongratulations! Your Student Portal account has been successfully created for the course: ${course}.\n\nWe are excited to have you on board.\n\nBest regards,\nStudent Portal Team`,
    html: `
      <h3>Hello ${studentName},</h3>
      <p>Congratulations! Your <strong>Student Portal</strong> account has been successfully created.</p>
      <p><strong>Enrolled Course:</strong> ${course}</p>
      <p>Best regards,<br/><strong>Student Portal Team</strong></p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendWelcomeEmail };
