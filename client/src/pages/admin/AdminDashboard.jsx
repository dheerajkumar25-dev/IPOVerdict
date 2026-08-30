// AdminDashboard.jsx
// Lists every IPO with quick actions: edit core details, manage
// subscription/expert-opinion data, or delete.

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import { StatusBadge, TypeBadge } from "../../components/StatusBadge";

export default function AdminDashboard() {
  const [ipos, setIpos] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadIPOs() {
    setLoading(true);
    api.get("/ipos").then((res) => setIpos(res.data)).finally(() => setLoading(false));
  }

  useEffect(loadIPOs, []);

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"? This also removes its subscription and opinion data.`)) return;
    await api.delete(`/ipos/${id}`);
    loadIPOs();
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage IPOs</h1>
        <Link to="/admin/ipos/new" className="bg-primary text-white px-4 py-2 rounded-md text-sm hover:opacity-90">
          + Add New IPO
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Company</th>
              <th className="p-3">Type</th>
              <th className="p-3">Status</th>
              <th className="p-3">Dates</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {ipos.map((ipo) => (
              <tr key={ipo._id} className="border-t">
                <td className="p-3 font-medium">{ipo.companyName}</td>
                <td className="p-3"><TypeBadge type={ipo.type} /></td>
                <td className="p-3"><StatusBadge status={ipo.status} /></td>
                <td className="p-3 text-xs text-gray-500">{ipo.openDate} – {ipo.closeDate}</td>
                <td className="p-3 space-x-3">
                  <Link to={`/admin/ipos/${ipo._id}/edit`} className="text-primary hover:underline">Edit</Link>
                  <Link to={`/admin/ipos/${ipo._id}/manage`} className="text-primary hover:underline">Manage Data</Link>
                  <button onClick={() => handleDelete(ipo._id, ipo.companyName)} className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ipos.length === 0 && <p className="text-center text-gray-500 py-6">No IPOs yet. Add your first one above.</p>}
      </div>
    </div>
  );
}
