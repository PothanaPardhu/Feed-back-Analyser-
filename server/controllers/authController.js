const User = require('../models/User');
const jwt = require('jsonwebtoken');
const logAction = require('../utils/logger'); // Import the logger
const sendEmail = require('../utils/emailService'); // Import Email Service
const bcrypt = require('bcryptjs'); // Needed for manual hashing

// Helper function to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role
    });

    // Send response with token
    res.status(201).json({
      success: true,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });

  } catch (error) {
    // ADD THIS LOG:
    console.error("❌ REGISTRATION FAILED:", error.message); 
    
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Check for user (include password field explicitly)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // --- AUDIT LOG ACTION ---
    // Log that this user just logged in
    await logAction(user._id, 'LOGIN', 'User logged in successfully', req.ip);

    // Send response with token
    res.json({
      success: true,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateDetails = async (req, res) => {
  try {
    const { name, email } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // 1. Get user with password explicitly
    const user = await User.findById(req.user.id).select('+password');

    // 2. Check current password
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Incorrect current password' });
    }

    // 3. Set new password
    user.password = newPassword;
    await user.save(); // This triggers the pre('save') hook to hash the new password

    // 4. Send token again (optional, but good practice)
    // const token = user.getSignedJwtToken(); 

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.forgotPassword = async (req, res) => {
  console.log("1. Forgot Password Requested for:", req.body.email);

  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      console.log("2. User not found");
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpire = Date.now() + 10 * 60 * 1000; // 10 mins

    console.log("3. User found. Updating OTP via findOneAndUpdate...");

    // --- THE FIX: Use findOneAndUpdate to BYPASS the 'save' hook crash ---
    await User.findOneAndUpdate(
      { email: req.body.email },
      { 
        resetPasswordOtp: otp,
        resetPasswordExpire: otpExpire 
      },
      { new: true, runValidators: false } // Safety: Turn off validation to prevent password errors
    );

    console.log("4. OTP Saved to DB.");

    // Send Email (Mock)
    const message = `Your Password Reset OTP is: ${otp}`;
    try {
      await sendEmail(user.email, 'Password Reset OTP', message);
      console.log("5. Email Logged.");
    } catch (err) {
      console.log("⚠️ Email Service Error:", err.message);
    }

    res.status(200).json({ success: true, message: 'OTP sent to email' });
  } catch (error) {
    console.error("❌ CRASH ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// @desc    Reset Password (Verify OTP)
// @route   POST /api/auth/resetpassword
// @access  Public
exports.resetPassword = async (req, res) => {
  console.log("1. Reset Password Requested for:", req.body.email);

  try {
    const { email, otp, newPassword } = req.body;

    // 1. Manually Hash the new password (Bypassing Model Hook)
    // This prevents the 'select: false' crash users often face
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    console.log("2. Password Hashed. Finding user...");

    // 2. Find User AND Update in one atomic operation
    // We verify Email, OTP, and Expiration Time here
    const user = await User.findOneAndUpdate(
      { 
        email: email, 
        resetPasswordOtp: otp, 
        resetPasswordExpire: { $gt: Date.now() } // Check if OTP is still valid
      },
      { 
        $set: { password: hashedPassword },        // Set new password
        $unset: { resetPasswordOtp: 1, resetPasswordExpire: 1 } // Remove OTP fields
      },
      { new: true } // Return the updated user
    );

    if (!user) {
      console.log("3. Reset Failed: Invalid OTP or Expired.");
      return res.status(400).json({ success: false, message: 'Invalid or Expired OTP' });
    }

    console.log("3. Password Updated Successfully for:", user.email);

    res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    console.error("❌ RESET CRASH:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};