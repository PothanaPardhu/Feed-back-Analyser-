import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom'; // Import Router hooks
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import api from '../services/api';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate(); // Use navigate hook

  // Handle Input Changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.type]: e.target.value });
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password
      });

      toast.success(`Welcome back, ${response.data.name}!`);
      
      // Save Token
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));

      // Redirect using React Router (Faster & smoother than window.location)
      navigate('/dashboard');

    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      <Toaster position="top-center" reverseOrder={false} />

      {/* LEFT SIDE - The Visual */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500/30 rounded-full blur-3xl" />
        
        <div className="relative z-10 text-center p-12 backdrop-blur-sm bg-white/5 rounded-3xl border border-white/10 max-w-lg mx-auto">
          <h2 className="text-4xl font-bold text-white mb-6">Your Voice Matters.</h2>
          <p className="text-slate-300 text-lg leading-relaxed">
            Join the Smart Feedback Platform to shape the future of your organization. 
          </p>
        </div>
      </div>

      {/* RIGHT SIDE - The Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl border border-slate-100"
        >
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-bold text-slate-900">Welcome Back</h1>
            <p className="text-slate-500 mt-2">Please enter your details to sign in.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="admin@college.edu" 
              icon={Mail}
              value={formData.email} 
              onChange={handleChange}
            />
            
            <div>
              <Input 
                label="Password" 
                type="password" 
                placeholder="••••••••" 
                icon={Lock}
                value={formData.password}
                onChange={handleChange}
              />
              {/* --- NEW FORGOT PASSWORD LINK --- */}
              <div className="flex justify-end mt-2">
                <Link 
                  to="/forgot-password" 
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline transition-all"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            <Button type="submit" isLoading={isLoading} variant="primary">
              Sign In <ArrowRight size={20} />
            </Button>
          </form>
          
          <div className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-primary-600 hover:text-primary-700 cursor-pointer">
              Create account
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;