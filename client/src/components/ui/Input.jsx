import React from 'react';

const Input = ({ label, type = "text", className = "", icon: Icon, ...props }) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon size={20} />
          </div>
        )}
        
        <input
          type={type}
          className={`
            w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl 
            focus:ring-2 focus:ring-primary-500 focus:border-primary-500 block p-3 
            transition-all duration-200 outline-none
            ${Icon ? 'pl-10' : ''} 
          `}
          {...props} 
        />
      </div>
    </div>
  );
};

export default Input;