const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  id: String,
  text: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['rating', 'text', 'multiple_choice'], 
    default: 'rating'
  },
  options: [String], 
  required: {
    type: Boolean,
    default: true
  }
});

const formSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title']
  },
  description: {
    type: String
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: [questionSchema], 
  isActive: {
    type: Boolean,
    default: true
  },
  // --- SOFT DELETE FLAG ---
  isDeleted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// NOTE: Middleware removed to prevent server crash. 
// We will filter isDeleted in the controller instead.

module.exports = mongoose.model('Form', formSchema);