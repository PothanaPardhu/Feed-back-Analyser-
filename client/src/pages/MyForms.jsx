import React, { useState, useEffect } from 'react';
import { Plus, BarChart2, Share2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/ui/Button';
import ShareModal from '../components/ShareModal';
import toast from 'react-hot-toast';

const MyForms = () => {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for Sharing Modal
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      // ✅ CRITICAL FIX: Changed from '/forms/my-forms' to '/forms'
      // This matches your backend route: router.route('/').get(getMyForms)
      const { data } = await api.get('/forms'); 
      setForms(data.data);
    } catch (error) {
      console.error("Failed to fetch forms", error);
      // Optional: toast.error("Could not load forms");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = (form) => {
    setSelectedForm(form);
    setIsShareOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This will delete the form and all its data.")) return;
    
    // Optimistic UI Update: Remove it from the screen immediately
    const previousForms = [...forms];
    setForms(forms.filter(f => f._id !== id));

    try {
      await api.delete(`/forms/${id}`);
      toast.success("Form deleted");
    } catch (error) {
      toast.error("Failed to delete form");
      setForms(previousForms); // Revert if API fails
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Forms</h1>
          <p className="text-slate-500 mt-1">Manage and track your feedback forms.</p>
        </div>
        <div className="w-40">
          <Button onClick={() => navigate('/dashboard/forms/create')}>
            <Plus size={20} /> Create New
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Empty State */}
      {!loading && forms.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
           <h3 className="text-xl font-medium text-slate-900">No forms yet</h3>
           <p className="text-slate-500 mb-6">Create your first feedback form to get started.</p>
           <div className="w-40 mx-auto">
             <Button onClick={() => navigate('/dashboard/forms/create')} variant="outline">
               Create Form
             </Button>
           </div>
        </div>
      )}

      {/* Grid of Forms */}
      {!loading && forms.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {forms.map((form) => (
            <div key={form._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
              
              {/* Card Header */}
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-lg text-slate-800 line-clamp-1" title={form.title}>
                  {form.title}
                </h3>
                <span className={`px-2 py-1 text-xs rounded-full font-medium ${form.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                  {form.isActive ? 'Active' : 'Draft'}
                </span>
              </div>
              
              <p className="text-slate-500 text-sm mb-6 line-clamp-2 flex-grow">
                {form.description || "No description provided."}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4 border-t border-slate-50 mt-auto">
                
                {/* 1. STATS BUTTON (Navigates to Analytics Page) */}
                <button 
                  onClick={() => navigate(`/dashboard/forms/${form._id}/analytics`)}
                  className="flex-1 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-primary-50 py-2 rounded-lg transition-colors"
                  title="View Analytics"
                >
                  <BarChart2 size={18} /> Stats
                </button>

                {/* 2. SHARE BUTTON */}
                <button 
                  onClick={() => handleShare(form)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Share Form"
                >
                  <Share2 size={18} />
                </button>

                {/* 3. DELETE BUTTON */}
                <button 
                  onClick={() => handleDelete(form._id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete Form"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* The Share Modal */}
      <ShareModal 
        isOpen={isShareOpen} 
        onClose={() => setIsShareOpen(false)}
        formId={selectedForm?._id}
        formTitle={selectedForm?.title}
      />
    </div>
  );
};

export default MyForms;