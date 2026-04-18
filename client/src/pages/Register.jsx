import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import api from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // API Call to Register
      const response = await api.post('/auth/register', formData);

      toast.success("Account created! Redirecting...");
      
      // Auto-login (save token)
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));

      // Redirect to Dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);

    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      <Toaster position="top-center" reverseOrder={false} />

      {/* LEFT SIDE - Visuals */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-500/30 rounded-full blur-3xl" />
        
        <div className="relative z-10 text-center p-12 backdrop-blur-sm bg-white/5 rounded-3xl border border-white/10 max-w-lg mx-auto">
          <h2 className="text-4xl font-bold text-white mb-6">Start Your Journey.</h2>
          <p className="text-slate-300 text-lg leading-relaxed">
            Create an account to start gathering insights and managing feedback instantly.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE - Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl border border-slate-100"
        >
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900">Create Account</h1>
            <p className="text-slate-500 mt-2">Join us today! It takes less than a minute.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input 
              label="Full Name" 
              name="name"
              type="text" 
              placeholder="John Doe" 
              icon={User}
              value={formData.name} 
              onChange={handleChange}
            />

            <Input 
              label="Email Address" 
              name="email"
              type="email" 
              placeholder="john@example.com" 
              icon={Mail}
              value={formData.email} 
              onChange={handleChange}
            />
            
            <Input 
              label="Password" 
              name="password"
              type="password" 
              placeholder="••••••••" 
              icon={Lock}
              value={formData.password}
              onChange={handleChange}
            />

            <Button type="submit" isLoading={isLoading} variant="primary">
              Sign Up <ArrowRight size={20} />
            </Button>
          </form>
          
          <div className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary-600 hover:text-primary-700 cursor-pointer">
              Log In
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;