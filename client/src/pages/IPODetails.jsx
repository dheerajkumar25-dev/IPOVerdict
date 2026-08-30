// IPODetails.jsx
// The main product page - everything about one IPO in one place:
// issue details, reservation quota chart, KPI health, subscription
// table, GMP + AI prediction, the allotment calculator, the verdict,
// and expert opinions.

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { StatusBadge, TypeBadge } from "../components/StatusBadge";
import VerdictBadge from "../components/VerdictBadge";
import SubscriptionTable from "../components/SubscriptionTable";
import AllotmentCalculator from "../components/AllotmentCalculator";
import ExpertOpinionCard from "../components/ExpertOpinionCard";

const KPI_LABELS = {
  financials: "Financial Health",
  valuation: "Valuation",
  promoterReputation: "Promoter Reputation",
  industryOutlook: "Industry Outlook",
  anchorInvestors: "Anchor Investor Support",
};

const ISSUE_COLORS = ["#4338CA", "#F59E0B"];
const QUOTA_COLORS = ["#4338CA", "#16A34A", "#F59E0B", "#DC2626"];

export default function IPODetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [opinionFilter, setOpinionFilter] = useState("all");

  useEffect(() => {
    setLoading(true);
    api.get(`/ipos/${id}`).then((res) => setData(res.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!data) return <p className="text-center py-16">IPO not found.</p>;

  const { ipo, subscriptions, expertOpinions, computed } = data;
  const retailSub = subscriptions.find((s) => s.category === "retail");

  const issueSplitData = [
    { name: "Fresh Issue", value: ipo.freshIssueCr },
    { name: "OFS", value: ipo.ofsCr },
  ].filter((d) => d.value > 0);

  const quotaData = [
    { name: "QIB", value: ipo.reservationQuota.qib },
    { name: "Retail", value: ipo.reservationQuota.retail },
    { name: "NII", value: ipo.reservationQuota.nii },
    { name: "Employee", value: ipo.reservationQuota.employee },
  ].filter((d) => d.value > 0);

  const sentimentCounts = {
    positive: expertOpinions.filter((o) => o.sentiment === "positive").length,
    neutral: expertOpinions.filter((o) => o.sentiment === "neutral").length,
    negative: expertOpinions.filter((o) => o.sentiment === "negative").length,
  };
  const filteredOpinions =
    opinionFilter === "all" ? expertOpinions : expertOpinions.filter((o) => o.sourceType === opinionFilter);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="flex items-start gap-4">
            <img
              src={ipo.logoUrl || "https://placehold.co/64x64?text=IPO"}
              alt={ipo.companyName}
              className="w-16 h-16 rounded-xl object-contain bg-gray-50 border border-gray-100"
            />
            <div>
              <h1 className="text-2xl font-bold">{ipo.companyName}</h1>
              <p className="text-sm text-gray-500">{ipo.sector}</p>
              <div className="flex gap-2 mt-2">
                <StatusBadge status={ipo.status} />
                <TypeBadge type={ipo.type} />
              </div>
            </div>
          </div>
          <VerdictBadge verdict={computed.verdict.verdict} convictionScore={computed.verdict.convictionScore} />
        </div>

        {ipo.about && <p className="text-sm text-gray-600 mt-4">{ipo.about}</p>}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          <InfoStat label="Apply Dates" value={`${ipo.openDate} – ${ipo.closeDate}`} />
          <InfoStat label="Allotment Date" value={ipo.allotmentDate || "TBA"} />
          <InfoStat label="Listing Date" value={ipo.listingDate || "TBA"} />
          <InfoStat label="Lot Size" value={`${ipo.lotSize} shares`} />
        </div>
      </div>

      {/* Why this verdict */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h3 className="font-semibold mb-3">Why this verdict?</h3>
        <ul className="space-y-2">
          {computed.verdict.reasons.map((reason, i) => (
            <li key={i} className="text-sm text-gray-600 flex gap-2">
              <span className="text-primary">•</span> {reason}
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-400 mt-4">
          This verdict comes from a transparent scoring formula (40% GMP, 35% subscription demand, 25% KPI
          health) — not a trained AI model. Treat it as a starting point for your own research, not financial advice.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* GMP + AI Prediction */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold mb-4">Grey Market Premium & Prediction</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-[11px] text-gray-500">Current GMP</p>
              <p className={`text-2xl font-bold ${ipo.gmp.percent >= 0 ? "text-gain" : "text-loss"}`}>
                {ipo.gmp.percent >= 0 ? "+" : ""}{ipo.gmp.percent}%
              </p>
              <p className="text-xs text-gray-400">₹{ipo.gmp.rupees} / share</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-[11px] text-gray-500">AI Predicted Gain</p>
              <p className="text-2xl font-bold text-primary">
                {computed.prediction.predictedGainPercent >= 0 ? "+" : ""}{computed.prediction.predictedGainPercent}%
              </p>
              <p className="text-xs text-gray-400">{computed.prediction.confidence} confidence</p>
            </div>
          </div>
        </div>

        {/* Allotment calculator */}
        <AllotmentCalculator defaultSubscription={retailSub ? retailSub.timesSubscribed : 1} />
      </div>

      <div className="mb-6">
        <SubscriptionTable subscriptions={subscriptions} />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Issue details */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold mb-4">Issue Details</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <InfoStat label="Total Issue Size" value={`₹${ipo.totalIssueSizeCr} Cr`} />
            <InfoStat label="Price Band" value={`₹${ipo.priceBandMin}-${ipo.priceBandMax}`} />
            <InfoStat label="Retail Issue Size" value={`₹${computed.retailIssueSizeCr} Cr`} />
            <InfoStat label="Min Investment" value={`₹${(ipo.lotSize * ipo.priceBandMax).toLocaleString("en-IN")}`} />
          </div>
          {issueSplitData.length > 0 && (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={issueSplitData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70}>
                  {issueSplitData.map((_, i) => <Cell key={i} fill={ISSUE_COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => `₹${v} Cr`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Reservation quota */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold mb-4">Reservation Quota</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={quotaData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} label={(d) => `${d.name} ${d.value}%`}>
                {quotaData.map((_, i) => <Cell key={i} fill={QUOTA_COLORS[i % QUOTA_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* KPI Health */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold">KPI Health</h3>
          <span className="text-2xl font-bold text-primary">{computed.kpiHealth}/10</span>
        </div>
        <div className="space-y-3">
          {Object.entries(KPI_LABELS).map(([key, label]) => (
            <div key={key}>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{label}</span>
                <span>{ipo.kpiSubScores[key]}/10</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: `${ipo.kpiSubScores[key] * 10}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Registrar info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h3 className="font-semibold mb-2">Registrar</h3>
        <p className="text-sm text-gray-600">{ipo.registrarName || "Not specified"}</p>
        {ipo.registrarWebsite && (
          <a href={ipo.registrarWebsite} target="_blank" rel="noreferrer" className="text-primary text-sm hover:underline">
            {ipo.registrarWebsite}
          </a>
        )}
      </div>

      {/* Expert opinions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-semibold mb-4">Expert Reviews & Opinions</h3>

        <div className="flex gap-2 mb-4">
          {["all", "youtuber", "news", "brokerage"].map((t) => (
            <button
              key={t}
              onClick={() => setOpinionFilter(t)}
              className={`px-3 py-1 rounded-full text-xs border ${
                opinionFilter === t ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200"
              }`}
            >
              {t === "all" ? "All" : t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-green-50 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-green-700">{sentimentCounts.positive}</p>
            <p className="text-xs text-green-700">Positive</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-amber-700">{sentimentCounts.neutral}</p>
            <p className="text-xs text-amber-700">Neutral</p>
          </div>
          <div className="bg-red-50 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-red-700">{sentimentCounts.negative}</p>
            <p className="text-xs text-red-700">Negative</p>
          </div>
        </div>

        {filteredOpinions.length === 0 ? (
          <p className="text-gray-500 text-sm">No expert opinions added yet.</p>
        ) : (
          <div className="space-y-3">
            {filteredOpinions.map((opinion) => (
              <ExpertOpinionCard key={opinion._id} opinion={opinion} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoStat({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <p className="text-[11px] text-gray-500">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}
