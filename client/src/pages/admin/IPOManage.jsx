// IPOManage.jsx
// Where the admin updates the "living" data for an IPO after it's
// created: subscription numbers (throughout the open days) and expert
// opinions. Kept separate from IPOForm.jsx since these update far more
// often than the IPO's core details.

import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";

const SUB_CATEGORIES = ["retail", "bnii", "snii", "nii", "qib", "employee", "total"];

export default function IPOManage() {
  const { id } = useParams();
  const [ipoName, setIpoName] = useState("");
  const [subs, setSubs] = useState({});
  const [isFinal, setIsFinal] = useState(false);
  const [opinions, setOpinions] = useState([]);
  const [newOpinion, setNewOpinion] = useState({
    sourceName: "", sourceType: "news", author: "", sentiment: "positive", snippet: "", sourceUrl: "", publishedDate: "",
  });
  const [message, setMessage] = useState("");

  function loadData() {
    api.get(`/ipos/${id}`).then((res) => {
      setIpoName(res.data.ipo.companyName);
      const subMap = {};
      res.data.subscriptions.forEach((s) => { subMap[s.category] = s.timesSubscribed; });
      setSubs(subMap);
      setOpinions(res.data.expertOpinions);
    });
  }

  useEffect(loadData, [id]);

  async function saveSubscription(category) {
    const value = subs[category];
    if (value === undefined || value === "") return;
    await api.put(`/subscriptions/${id}/${category}`, { timesSubscribed: Number(value), isFinal });
    setMessage(`${category} subscription saved.`);
  }

  async function handleAddOpinion(e) {
    e.preventDefault();
    await api.post("/expert-opinions", { ...newOpinion, ipoId: id });
    setNewOpinion({ sourceName: "", sourceType: "news", author: "", sentiment: "positive", snippet: "", sourceUrl: "", publishedDate: "" });
    loadData();
  }

  async function handleDeleteOpinion(opinionId) {
    await api.delete(`/expert-opinions/${opinionId}`);
    loadData();
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/admin/dashboard" className="text-primary text-sm hover:underline">← Back to dashboard</Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">Manage Data — {ipoName}</h1>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold">Subscription Numbers</h3>
          <label className="text-xs flex items-center gap-1">
            <input type="checkbox" checked={isFinal} onChange={(e) => setIsFinal(e.target.checked)} />
            Mark as final
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {SUB_CATEGORIES.map((cat) => (
            <div key={cat} className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="text-xs text-gray-500 uppercase">{cat}</label>
                <input
                  type="number"
                  step="0.01"
                  value={subs[cat] ?? ""}
                  onChange={(e) => setSubs({ ...subs, [cat]: e.target.value })}
                  className="w-full border rounded-md px-3 py-2 mt-1 text-sm"
                />
              </div>
              <button onClick={() => saveSubscription(cat)} className="text-primary text-sm hover:underline pb-2">Save</button>
            </div>
          ))}
        </div>
        {message && <p className="text-xs text-gray-500 mt-3">{message}</p>}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-semibold mb-4">Expert Opinions</h3>

        <form onSubmit={handleAddOpinion} className="space-y-3 mb-6 border-b pb-6">
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Source name" value={newOpinion.sourceName} onChange={(e) => setNewOpinion({ ...newOpinion, sourceName: e.target.value })} className="border rounded-md px-3 py-2 text-sm" required />
            <input placeholder="Author" value={newOpinion.author} onChange={(e) => setNewOpinion({ ...newOpinion, author: e.target.value })} className="border rounded-md px-3 py-2 text-sm" />
            <select value={newOpinion.sourceType} onChange={(e) => setNewOpinion({ ...newOpinion, sourceType: e.target.value })} className="border rounded-md px-3 py-2 text-sm">
              <option value="news">News</option>
              <option value="youtuber">YouTuber</option>
              <option value="brokerage">Brokerage</option>
            </select>
            <select value={newOpinion.sentiment} onChange={(e) => setNewOpinion({ ...newOpinion, sentiment: e.target.value })} className="border rounded-md px-3 py-2 text-sm">
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>
            <input placeholder="Source URL" value={newOpinion.sourceUrl} onChange={(e) => setNewOpinion({ ...newOpinion, sourceUrl: e.target.value })} className="border rounded-md px-3 py-2 text-sm" />
            <input type="date" value={newOpinion.publishedDate} onChange={(e) => setNewOpinion({ ...newOpinion, publishedDate: e.target.value })} className="border rounded-md px-3 py-2 text-sm" />
          </div>
          <textarea placeholder="Snippet / quote" value={newOpinion.snippet} onChange={(e) => setNewOpinion({ ...newOpinion, snippet: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" rows={2} required />
          <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md text-sm hover:opacity-90">Add Opinion</button>
        </form>

        <div className="space-y-2">
          {opinions.map((o) => (
            <div key={o._id} className="flex justify-between items-start bg-gray-50 rounded-lg p-3">
              <div>
                <p className="text-sm font-medium">{o.sourceName} <span className="text-xs text-gray-400">({o.sentiment})</span></p>
                <p className="text-xs text-gray-500">{o.snippet}</p>
              </div>
              <button onClick={() => handleDeleteOpinion(o._id)} className="text-red-600 text-xs hover:underline">Delete</button>
            </div>
          ))}
          {opinions.length === 0 && <p className="text-gray-500 text-sm">No opinions added yet.</p>}
        </div>
      </div>
    </div>
  );
}
