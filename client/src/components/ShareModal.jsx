import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';

const ShareModal = ({ isOpen, onClose, formId, formTitle }) => {
  if (!isOpen) return null;

  // The link students will visit
  const shareUrl = `${window.location.origin}/feedback/${formId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied to clipboard!");
  };

  const handleOpen = () => {
    window.open(shareUrl, '_blank');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md overflow-hidden"
        >
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Share Feedback Form</h2>
            <p className="text-slate-500 mt-2 text-sm">
              Anyone with this link can submit feedback for: <br/>
              <span className="font-semibold text-primary-600">{formTitle}</span>
            </p>
          </div>

          {/* QR Code Section */}
          <div className="flex justify-center mb-8">
            <div className="p-4 bg-white border-2 border-slate-100 rounded-2xl shadow-sm">
              <QRCodeSVG value={shareUrl} size={160} />
            </div>
          </div>

          {/* Link Section */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Public Link</label>
            
            <div className="flex gap-2">
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 truncate font-mono">
                {shareUrl}
              </div>
              
              <button 
                onClick={handleCopy}
                className="bg-slate-900 text-white px-4 rounded-xl hover:bg-slate-800 transition-colors flex items-center gap-2"
                title="Copy Link"
              >
                <Copy size={18} />
              </button>
            </div>

            <button 
              onClick={handleOpen}
              className="w-full py-3 text-primary-600 font-medium text-sm flex items-center justify-center gap-2 hover:bg-primary-50 rounded-xl transition-colors"
            >
              Open in new tab <ExternalLink size={16} />
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ShareModal;