const mongoose = require('mongoose');

// 1. The Schema for a Single Question
// This defines what a "Question" looks like inside a form
const questionSchema = new mongoose.Schema({
  questionText: { 
    type: String, 
    required: true 
  },
  type: {
    type: String,
    enum: ['text', 'rating', 'multipleChoice', 'radio'], // The types of blocks we support
    required: true
  },
  options: [String], // Only used if type is 'multipleChoice' or 'radio'
  required: { 
    type: Boolean, 
    default: false 
  }
});

// 2. The Main Form Schema
const feedbackFormSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a form title'],
    trim: true
  },
  description: {
    type: String
  },
  // Link to the Admin who created it
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // The "active" switch - false means nobody can submit feedback
  isActive: {
    type: Boolean,
    default: true
  },
  // The Security Feature: Verified Anonymous?
  isAnonymous: {
    type: Boolean,
    default: false
  },
  // The "Lego Blocks" - An array of question objects
  questions: [questionSchema],
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FeedbackForm', feedbackFormSchema);