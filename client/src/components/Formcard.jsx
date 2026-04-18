import React from 'react';
import { motion } from 'framer-motion';
import { Share2, Calendar, BarChart2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const FormCard = ({ form, onShare, onDelete }) => { 
  const navigate = useNavigate();

  // SAFETY CHECK: If form is missing or has no ID, don't render
  if (!form || !form._id) return null; 

  const handleCardClick = () => {
    navigate(`/dashboard/forms/${form._id}/analytics`);
  };

  const handleDelete = async (e) => {
    e.stopPropagation(); // Stop card click event
    if (window.confirm('Are you sure you want to delete this form?')) {
      try {
        await api.delete(`/forms/${form._id}`);
        toast.success('Form deleted');
        if (onDelete) onDelete(form._id); // Update parent state
      } catch (error) {
        console.error(error);
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <motion.div
      onClick={handleCardClick}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
      className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative group cursor-pointer transition-all"
    >
      <div className="cursor-pointer">
        {/* Status Badge */}
        <div className={`absolute top-6 right-6 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${form.isActive ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
          {form.isActive ? 'Active' : 'Draft'}
        </div>

        <h3 className="text-xl font-bold text-slate-800 pr-12 line-clamp-1">
          {form.title || "Untitled Form"}
        </h3>
        <p className="text-slate-500 text-sm mt-1 line-clamp-2 h-10">
          {form.description || "No description provided."}
        </p>
      </div>

      {/* Stats Footer */}
      <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between text-slate-400 text-sm">
        <div className="flex items-center gap-2">
          <Calendar size={14} />
          <span>{new Date(form.createdAt).toLocaleDateString()}</span>
        </div>
        
        <div className="flex gap-2">
          {/* Delete Button */}
          <button 
            onClick={handleDelete}
            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
            title="Delete Form"
          >
            <Trash2 size={18} />
          </button>

          {/* Share Button */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (onShare) onShare(form);
            }}
            className="p-2 hover:bg-primary-50 text-slate-400 hover:text-primary-600 rounded-lg transition-colors"
            title="Share Form"
          >
            <Share2 size={18} />
          </button>
          
          {/* Analytics Button */}
          <button 
            onClick={(e) => {
               e.stopPropagation();
               handleCardClick();
            }}
            className="flex items-center gap-1 text-slate-600 hover:text-primary-600 font-medium transition-colors"
          >
            <BarChart2 size={18} />
            <span>Results</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default FormCard;