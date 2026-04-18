import React from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, MessageCircle, TrendingUp } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Welcome back, {user?.name}. Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Responses" value="1,234" icon={MessageCircle} color="bg-blue-500" />
        <StatCard title="Active Forms" value="12" icon={FileText} color="bg-purple-500" />
        <StatCard title="Avg. Sentiment" value="4.8/5" icon={TrendingUp} color="bg-emerald-500" />
        <StatCard title="Total Users" value="892" icon={Users} color="bg-orange-500" />
      </div>

      {/* Placeholder for Recent Activity */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-96 flex items-center justify-center text-slate-400">
        Chart or Recent Activity will go here...
      </div>
    </div>
  );
};

export default Dashboard;