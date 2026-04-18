const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

// Ensure env vars are loaded
dotenv.config();

const sendEmail = async (to, subject, text) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail', // Built-in support for Gmail
      auth: {
        user: process.env.EMAIL_USER, // Your email from .env
        pass: process.env.EMAIL_PASS  // Your App Password from .env
      },
    });

    const info = await transporter.sendMail({
      from: `"Feedback Hub" <${process.env.EMAIL_USER}>`, // Sender address
      to: to,                                             // Receiver (the user)
      subject: subject,                                   // Subject line
      text: text,                                         // Plain text body
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #4f46e5;">Feedback Hub Security</h2>
          <p>You requested a password reset. Here is your OTP code:</p>
          <h1 style="background: #f3f4f6; padding: 10px 20px; display: inline-block; border-radius: 8px; letter-spacing: 5px;">
            ${text.replace('Your Password Reset OTP is: ', '')}
          </h1>
          <p>This code expires in 10 minutes.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 12px; color: #888;">If you didn't request this, please ignore this email.</p>
        </div>
      `
    });

    console.log("✅ REAL EMAIL SENT:", info.messageId);

  } catch (error) {
    console.error("❌ EMAIL FAILED:", error.message);
    // If real email fails (e.g., wrong password), we log it so you can debug
    throw new Error("Email could not be sent"); 
  }
};

module.exports = sendEmail;