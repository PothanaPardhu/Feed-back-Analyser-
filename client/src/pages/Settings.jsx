import React, { useState, useEffect } from 'react';
import { User, Lock, Save, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const Settings = () => {
  // State for Profile Form
  const [profile, setProfile] = useState({
    name: '',
    email: ''
  });
  const [loadingProfile, setLoadingProfile] = useState(false);

  // State for Password Form
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loadingPassword, setLoadingPassword] = useState(false);

  // Load initial user data
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData) {
      setProfile({
        name: userData.name || '',
        email: userData.email || ''
      });
    }
  }, []);

  // --- Handlers ---

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    try {
      const { data } = await api.put('/auth/updatedetails', profile);
      
      // Update local storage so the UI stays consistent
      const currentUser = JSON.parse(localStorage.getItem('user'));
      localStorage.setItem('user', JSON.stringify({ ...currentUser, ...data.data }));
      
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("New passwords don't match");
    }
    
    setLoadingPassword(true);
    try {
      await api.put('/auth/updatepassword', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Account Settings</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* --- LEFT COLUMN: PROFILE --- */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-full">
            <div className="flex items-center gap-3 mb-6 text-slate-800">
              <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                <User size={24} />
              </div>
              <h2 className="text-xl font-bold">Profile Details</h2>
            </div>
            
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <Input 
                label="Full Name" 
                value={profile.name} 
                onChange={(e) => setProfile({ ...profile, name: e.target.value })} 
              />
              <Input 
                label="Email Address" 
                type="email"
                value={profile.email} 
                onChange={(e) => setProfile({ ...profile, email: e.target.value })} 
              />
              
              <div className="pt-4">
                <Button type="submit" isLoading={loadingProfile}>
                  <Save size={18} /> Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* --- RIGHT COLUMN: SECURITY --- */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-full">
            <div className="flex items-center gap-3 mb-6 text-slate-800">
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                <ShieldCheck size={24} />
              </div>
              <h2 className="text-xl font-bold">Security</h2>
            </div>

            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <Input 
                label="Current Password" 
                type="password"
                placeholder="••••••••"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              />
              <div className="border-t border-slate-50 my-4"></div>
              <Input 
                label="New Password" 
                type="password"
                placeholder="••••••••"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              />
              <Input 
                label="Confirm New Password" 
                type="password"
                placeholder="••••••••"
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              />

              <div className="pt-4">
                <Button type="submit" variant="outline" isLoading={loadingPassword}>
                  <Lock size={18} /> Update Password
                </Button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;