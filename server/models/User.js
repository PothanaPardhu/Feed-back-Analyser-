const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); 

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false // Don't return password by default
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'superadmin'],
    default: 'student'
  },
  // --- OTP FIELDS ---
  resetPasswordOtp: String,
  resetPasswordExpire: Date,
  
  createdAt: {
    type: Date,
    default: Date.now
  },
});

// =======================================================
// ✅ MODERN ASYNC FIX (No 'next' parameter)
// =======================================================
// We use a simple async function. Mongoose waits for the Promise to resolve.
// If an error happens, it is automatically caught by Mongoose.
userSchema.pre('save', async function() {
  
  console.log("🔒 Hashing Password for:", this.email); 

  // 1. If password is NOT modified, just return (Promise resolves automatically)
  if (!this.isModified('password')) {
    return;
  }

  // 2. Hash the password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  
  // No need to call next() - the end of the function signals success.
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);