import React, { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  // Security Check: Kick user out if no token
  useEffect(() => {
    if (!token) {
      navigate('/');
    }
  }, [token, navigate]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar is fixed on the left */}
      <Sidebar />

      {/* Main Content Area (pushes over 64 units to make room for sidebar) */}
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen">
        <div className="max-w-7xl mx-auto">
          {/* <Outlet /> renders the child page (e.g., Dashboard or Analytics) */}
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;