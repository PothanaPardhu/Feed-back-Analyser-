const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
// const authRoutes = require('./routes/authRoutes'); // Import
// const mongoSanitize = require('express-mongo-sanitize'); // <--- DISABLED (Node 23 incompatibility)
// const xss = require('xss-clean'); // <--- DISABLED (Node 23 incompatibility)
const connectDB = require('./config/db');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const formRoutes = require('./routes/formRoutes');

// Load config
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// ====================================================
// 1. CORE PARSING MIDDLEWARE
// ====================================================
// Body Parser - Creates req.body (Must be before security middleware)
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('dev'));

// CORS
app.use(cors());

// ====================================================
// 2. SECURITY MIDDLEWARE
// ====================================================
// Secure Headers
app.use(helmet());

// Rate Limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, 
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Sanitization 
// Temporarily disabled because 'xss-clean' and 'express-mongo-sanitize' 
// crash on Node.js v23+ due to read-only req.query properties.
// app.use(mongoSanitize()); 
// app.use(xss());

// ====================================================
// 3. ROUTES
// ====================================================
app.use('/api/auth', authRoutes);
app.use('/api/forms', formRoutes);

// Test Route
app.get('/', (req, res) => {
  res.json({ message: 'Smart Feedback Platform API is running...' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});