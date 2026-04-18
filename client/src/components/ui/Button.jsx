import React from 'react';
import { motion } from 'framer-motion';

const Button = ({ children, onClick, type = 'button', variant = 'primary', isLoading, className = '' }) => {
  
  // Define styles based on variant
  const baseStyle = "w-full py-3 px-6 rounded-xl font-medium transition-all duration-300 flex justify-center items-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:brightness-110 border border-transparent",
    outline: "bg-transparent border-2 border-primary-500 text-primary-600 hover:bg-primary-50",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100 shadow-none hover:shadow-none"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      type={type}
      onClick={onClick}
      disabled={isLoading}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {isLoading ? (
        // Simple loading spinner SVG
        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        children
      )}
    </motion.button>
  );
};

export default Button;