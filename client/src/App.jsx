// App.jsx
// All routes. Simpler than CareBridge's - only one protected role
// (admin), so there's no role-specific route branching.

import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import IPODetails from "./pages/IPODetails";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import IPOForm from "./pages/admin/IPOForm";
import IPOManage from "./pages/admin/IPOManage";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/ipo/:id" element={<IPODetails />} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/ipos/new" element={<ProtectedRoute><IPOForm /></ProtectedRoute>} />
          <Route path="/admin/ipos/:id/edit" element={<ProtectedRoute><IPOForm /></ProtectedRoute>} />
          <Route path="/admin/ipos/:id/manage" element={<ProtectedRoute><IPOManage /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<p className="text-center py-20">Page not found.</p>} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
