// ProtectedRoute.jsx
// Only one role exists (admin), so this is simpler than the CareBridge
// version - just "logged in or not".

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { admin } = useAuth();
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}
