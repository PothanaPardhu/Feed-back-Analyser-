import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, CheckCircle, Star } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import api from '../services/api';
import Button from '../components/ui/Button';

const PublicFeedback = () => {
  const { id } = useParams(); // Get ID from URL
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({}); // Stores { questionId: value }
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Form Data
  useEffect(() => {
    const fetchForm = async () => {
      try {
        const { data } = await api.get(`/forms/public/${id}`);
        setForm(data.data);
      } catch (error) {
        toast.error("Form not found or link expired.");
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [id]);

  // 2. Handle Input Change
  const handleAnswer = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  // 3. Submit Logic
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Simple validation
    const missing = form.questions.filter(q => q.required && !answers[q._id]);
    if (missing.length > 0) {
      return toast.error("Please fill in all required fields.");
    }

    try {
      // Convert answers object to array format for Backend
      const formattedAnswers = Object.entries(answers).map(([qId, val]) => ({
        questionId: qId,
        answer: val
      }));

      await api.post(`/forms/${id}/submit`, { answers: formattedAnswers });
      setSubmitted(true);
    } catch (error) {
      toast.error("Submission failed. Try again.");
    }
  };

  // Loading State
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-10 h-10 border-4 border-primary-500 rounded-full border-t-transparent"/></div>;

  // Success State
  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-md w-full"
        >
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Thank You!</h2>
          <p className="text-slate-500">Your feedback has been securely recorded.</p>
        </motion.div>
      </div>
    );
  }

  // Form Render
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <Toaster />
      <div className="max-w-2xl mx-auto">
        
        {/* Header Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white p-8 rounded-t-3xl border-b-4 border-primary-500 shadow-sm mb-6"
        >
          <h1 className="text-3xl font-bold text-slate-900">{form?.title}</h1>
          <p className="text-slate-500 mt-2 text-lg">{form?.description}</p>
        </motion.div>

        {/* Questions */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {form?.questions.map((q, index) => (
            <motion.div
              key={q._id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100"
            >
              <label className="block text-lg font-semibold text-slate-800 mb-4">
                {q.text} {q.required && <span className="text-red-500">*</span>}
              </label>

              {/* RENDER INPUT BASED ON TYPE */}
              
              {/* 1. Text Input */}
              {q.type === 'text' && (
                <textarea 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all"
                  rows={3}
                  placeholder="Your answer..."
                  onChange={(e) => handleAnswer(q._id, e.target.value)}
                />
              )}

              {/* 2. Rating Input (Stars) */}
              {q.type === 'rating' && (
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleAnswer(q._id, star)}
                      className={`p-2 rounded-full transition-all ${answers[q._id] >= star ? 'text-yellow-400 scale-110' : 'text-slate-200 hover:text-yellow-200'}`}
                    >
                      <Star size={32} fill={answers[q._id] >= star ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              )}

              {/* 3. Yes/No Input */}
              {q.type === 'multiple_choice' && (
                <div className="flex gap-4">
                  {['Yes', 'No'].map((opt) => (
                    <label key={opt} className={`flex-1 border p-4 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 font-medium ${answers[q._id] === opt ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200 hover:bg-slate-50'}`}>
                      <input 
                        type="radio" 
                        name={q._id} 
                        value={opt}
                        onChange={(e) => handleAnswer(q._id, e.target.value)}
                        className="hidden" 
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}

            </motion.div>
          ))}

          <div className="pt-4">
            <Button type="submit">
              Submit Feedback <Send size={20} />
            </Button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default PublicFeedback;