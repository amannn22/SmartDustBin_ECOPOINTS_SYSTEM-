require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
  const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
      }
  });

  try {
      console.log("Sending email...");
      await transporter.sendMail({
          from: `"EcoPoints" <${process.env.EMAIL_USER}>`,
          to: 'test@example.com',
          subject: 'Test',
          text: 'Hello'
      });
      console.log("Success");
  } catch (err) {
      console.error("Email Error:", err.message);
  }
}
testEmail();
