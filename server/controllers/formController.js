const Form = require('../models/Form');
const Response = require('../models/Response');
const Sentiment = require('sentiment'); // 1. Import
const sentiment = new Sentiment();
const mongoose = require('mongoose'); // Import mongoose at the top if missing
const sendEmail = require('../utils/emailService'); // Import Email Service
const logAction = require('../utils/logger');
const User = require('../models/User'); // Import User model
// @desc    Create new form
// @route   POST /api/forms
// @access  Private
exports.createForm = async (req, res) => {
  try {
    const { title, description, questions } = req.body;

    const form = await Form.create({
      title,
      description,
      questions,
      user: req.user.id
    });
    await logAction(req.user.id, 'CREATE_FORM', `Created form: ${form.title}`, req.ip);
    res.status(201).json({ success: true, data: form });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get user's forms
// @route   GET /api/forms
// @access  Private
exports.getMyForms = async (req, res) => {
  try {
    const forms = await Form.find({ user: req.user.id, isDeleted: { $ne: true } }).sort('-createdAt');
    res.status(200).json({ success: true, count: forms.length, data: forms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single form by ID (Public)
// @route   GET /api/forms/public/:id
// @access  Public
exports.getFormPublic = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);

    // Check if form exists AND is not deleted
    if (!form || form.isDeleted === true) { 
      return res.status(404).json({ message: 'Form not found or has been deleted' });
    }

    if (!form.isActive) {
      return res.status(403).json({ message: 'This form is currently inactive' });
    }

    res.status(200).json({ success: true, data: form });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit feedback response
// @route   POST /api/forms/:id/submit
// @access  Public
exports.submitFeedback = async (req, res) => {
  try {
    const { answers } = req.body;
    const formId = req.params.id;

    // 1. CALCULATE SENTIMENT SCORE (AI Feature)
    const textAnswers = answers
      .filter(a => typeof a.answer === 'string')
      .map(a => a.answer)
      .join(' ');

    const result = sentiment.analyze(textAnswers);
    
    let sentimentLabel = 'Neutral';
    if (result.score > 0) sentimentLabel = 'Positive';
    if (result.score < 0) sentimentLabel = 'Negative';

    console.log(`Feedback Sentiment: ${sentimentLabel} (Score: ${result.score})`);

    // 2. SAVE RESPONSE
    await Response.create({
      form: formId,
      answers,
      sentiment: sentimentLabel,
      sentimentScore: result.score // <--- ADD THIS (Optional but good for analytics)
    });

    // 3. SEND EMAIL NOTIFICATION (Real-time Alert)
    // Find the form owner to get their email
    const formOwner = await Form.findById(formId).populate('user');
    
    if (formOwner && formOwner.user) {
      await sendEmail(
        formOwner.user.email,
        `New Feedback: ${formOwner.title}`,
        `You have received a new response for your form "${formOwner.title}". Log in to your dashboard to view details.`
      );
    }

    // 4. AUDIT LOG (Security Tracking)
    // Pass 'null' for userId since this is a public action (Guest User)
    await logAction(null, 'SUBMIT_FEEDBACK', `New response for form: ${formOwner ? formOwner.title : formId}`, req.ip);

    res.status(201).json({ success: true, message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error("Submit Error:", error);
    res.status(400).json({ success: false, message: error.message });
  }
};
// ... existing imports and functions ...

// @desc    Get analytics for a specific form
// @route   GET /api/forms/:id/analytics
// @access  Private


// ... other functions ...

// @desc    Get analytics for a specific form
// @route   GET /api/forms/:id/analytics
// @access  Private
exports.getFormAnalytics = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    
    // Check if form exists AND is not deleted
    if (!form || form.isDeleted === true) {
      return res.status(404).json({ message: 'Form not found' });
    }

    if (form.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const responses = await Response.find({ form: req.params.id }).sort('-submittedAt');

    res.status(200).json({
      success: true,
      data: {
        form,
        responses,
        totalResponses: responses.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteForm = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    // Check ownership
    if (form.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // --- PERFORM SOFT DELETE ---
    // We do NOT use form.remove(). We just update the flag.
    form.isDeleted = true;
    await form.save();

    // Audit Log
    await logAction(req.user.id, 'DELETE_FORM', `Soft deleted form: ${form.title}`, req.ip);

    res.status(200).json({ success: true, message: 'Form moved to trash' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};