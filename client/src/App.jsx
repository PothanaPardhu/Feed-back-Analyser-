import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register'; // <--- Import Register
import Dashboard from './pages/Dashboard';
import DashboardLayout from './layouts/DashboardLayout';
import MyForms from './pages/MyForms';
import CreateForm from './pages/CreateForm';
import PublicFeedback from './pages/PublicFeedback'; // Ensure this is imported
import Analytics from './pages/Analytics';
import Landing from './pages/Landing'; // Import Landing
import Settings from './pages/Settings'; // <--- Import Settings
import ForgotPassword from './pages/ForgotPassword'; // Import

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Public Login Page */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} /> {/* <--- Make sure this line exists! */}
        <Route path="/forgot-password" element={<ForgotPassword />} /> {/* NEW ROUTE */}

        {/* 2. Public Feedback Page (Standalone - NO Sidebar) */}
        {/* MOVED HERE: It is now outside the Dashboard Layout */}
        <Route path="/feedback/:id" element={<PublicFeedback />} />

        {/* 3. Protected Dashboard Routes (Has Sidebar) */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="forms" element={<MyForms />} />
          <Route path="forms/create" element={<CreateForm />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="forms/:id/analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} /> {/* <--- ADD THIS LINE */}
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;