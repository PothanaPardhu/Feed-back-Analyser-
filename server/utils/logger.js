const AuditLog = require('../models/AuditLog');

const logAction = async (userId, action, details, ip) => {
  try {
    await AuditLog.create({
      user: userId,
      action,
      details,
      ipAddress: ip
    });
  } catch (error) {
    console.error('Audit Log Failed:', error);
  }
};

module.exports = logAction;