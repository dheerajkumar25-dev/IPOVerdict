// Navbar.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-primary">
          IPO<span className="text-gray-800">Verdict</span>
        </Link>

        <div className="flex items-center gap-5 text-sm">
          <Link to="/?status=live" className="hover:text-primary">Live IPOs</Link>
          <Link to="/?status=closed" className="hover:text-primary">Awaiting Allotment</Link>
          <Link to="/?status=listed" className="hover:text-primary">Listed</Link>

          {admin ? (
            <>
              <Link to="/admin/dashboard" className="hover:text-primary">Admin</Link>
              <button onClick={handleLogout} className="hover:text-red-600">Logout</button>
            </>
          ) : (
            <Link to="/admin/login" className="text-gray-400 hover:text-primary text-xs">Admin</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
