import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart2, Shield, Zap, CheckCircle } from 'lucide-react';
import Button from '../components/ui/Button';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Zap size={24} className="text-yellow-500" />,
      title: "Instant Feedback",
      desc: "Create forms in seconds and get real-time responses via QR codes."
    },
    {
      icon: <BarChart2 size={24} className="text-blue-500" />,
      title: "Smart Analytics",
      desc: "Visualize data with beautiful charts and gain actionable insights."
    },
    {
      icon: <Shield size={24} className="text-emerald-500" />,
      title: "Enterprise Security",
      desc: "Role-based access control and encrypted data storage."
    }
  ];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
          FeedbackHub
        </div>
        <div className="space-x-4">
          <button 
            onClick={() => navigate('/login')}
            className="text-slate-600 font-medium hover:text-primary-600 transition-colors"
          >
            Sign In
          </button>
          <button 
            onClick={() => navigate('/login')} // In real app, this goes to Register
            className="bg-slate-900 text-white px-5 py-2 rounded-full font-medium hover:bg-slate-800 transition-colors"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-6 pt-20 pb-32 text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-700 font-medium text-sm mb-8 border border-primary-100">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
            </span>
            v1.0 is now live
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 tracking-tight mb-8">
            Collect Feedback. <br />
            <span className="bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
              Drive Growth.
            </span>
          </h1>
          
          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            The intelligent platform for institutions and businesses to collect, 
            analyze, and act on feedback. Secure, scalable, and beautiful.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-primary-600 text-white rounded-full font-bold text-lg hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/30 flex items-center justify-center gap-2"
            >
              Start for Free <ArrowRight size={20} />
            </button>
            <button className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-bold text-lg hover:bg-slate-50 transition-all">
              View Demo
            </button>
          </div>
        </motion.div>

        {/* Dashboard Preview Image (Abstract Representation) */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="mt-20 relative mx-auto max-w-5xl"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 to-purple-600 rounded-2xl blur opacity-20"></div>
          <div className="relative bg-slate-900 rounded-2xl p-2 shadow-2xl ring-1 ring-slate-900/10">
             {/* Simple Mockup of Dashboard Interface */}
             <div className="bg-slate-800 rounded-xl overflow-hidden aspect-[16/9] flex items-center justify-center border border-slate-700/50">
                <div className="text-center">
                  <BarChart2 size={64} className="text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 font-medium">Interactive Dashboard Preview</p>
                </div>
             </div>
          </div>
        </motion.div>
      </header>

      {/* Features Section */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">Everything you need</h2>
            <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
              Built for modern teams who care about user experience and data-driven decisions.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100"
              >
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-12 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 text-center text-slate-400">
          <p>&copy; 2026 Smart Feedback Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;