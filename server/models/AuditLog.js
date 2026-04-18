const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Can be null for public actions
  },
  action: {
    type: String,
    required: true,
    enum: ['LOGIN', 'CREATE_FORM', 'DELETE_FORM', 'SUBMIT_FEEDBACK']
  },
  details: {
    type: String
  },
  ipAddress: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);