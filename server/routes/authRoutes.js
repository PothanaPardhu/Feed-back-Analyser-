const express = require('express');
const { 
  register, 
  login, 
  forgotPassword, 
  resetPassword,
  updateDetails, 
  updatePassword 
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware'); 

console.log("--------------------------------------");
console.log("✅ AUTH ROUTES FILE IS BEING READ"); 
console.log("--------------------------------------");

const router = express.Router();

// Public Routes
router.post('/register', register);
router.post('/login', login);

// OTP Routes (The missing ones)
console.log("-> Registering /forgotpassword route...");
router.post('/forgotpassword', forgotPassword);
router.post('/resetpassword', resetPassword);

// Protected Routes
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);

module.exports = router;