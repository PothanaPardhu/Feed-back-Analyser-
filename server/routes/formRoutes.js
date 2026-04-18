const express = require('express');
const { createForm,
     getMyForms ,
      getFormPublic, 
  submitFeedback,
  getFormAnalytics,
  deleteForm} = require('../controllers/formController');
const { protect } = require('../middleware/authMiddleware'); // Import protection

const router = express.Router();

// Both routes are protected
router.route('/')
  .post(protect, createForm)
  .get(protect, getMyForms);

router.route('/:id')
  .delete(protect, deleteForm); // <--- Add this DELETE endpoint


// Public Student Routes
router.get('/public/:id', getFormPublic);      // Get form details
router.post('/:id/submit', submitFeedback);
router.get('/:id/analytics', protect, getFormAnalytics);    // Submit answers

module.exports = router;