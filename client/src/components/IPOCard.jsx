// IPOCard.jsx
// Summary card shown on the home page listing - price band, subscription,
// issue size, GMP, and the AI prediction. Modeled on the reference
// screenshots but simplified: fewer nested badges, clearer hierarchy.

import React from "react";
import { Link } from "react-router-dom";
import { StatusBadge, TypeBadge } from "./StatusBadge";

export default function IPOCard({ ipo }) {
  const gmpPositive = ipo.gmp.percent >= 0;

  return (
    <Link
      to={`/ipo/${ipo._id}`}
      className="block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5"
    >
      <div className="flex items-start gap-3 mb-3">
        <img
          src={ipo.logoUrl || "https://placehold.co/48x48?text=IPO"}
          alt={ipo.companyName}
          className="w-12 h-12 rounded-lg object-contain bg-gray-50 border border-gray-100"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{ipo.companyName}</h3>
          <p className="text-xs text-gray-500">
            {ipo.openDate} – {ipo.closeDate}
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <StatusBadge status={ipo.status} />
        <TypeBadge type={ipo.type} />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-[11px] text-gray-500">Price Band</p>
          <p className="text-sm font-semibold">₹{ipo.priceBandMin}-{ipo.priceBandMax}</p>
        </div>
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-[11px] text-gray-500">Subscription</p>
          <p className="text-sm font-semibold">{ipo.totalSubscription ? `${ipo.totalSubscription}x` : "—"}</p>
        </div>
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-[11px] text-gray-500">Issue Size</p>
          <p className="text-sm font-semibold">₹{ipo.totalIssueSizeCr} Cr</p>
        </div>
      </div>

      <div className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2">
        <div>
          <span className="text-xs text-gray-500 mr-1">GMP</span>
          <span className={`font-semibold text-sm ${gmpPositive ? "text-gain" : "text-loss"}`}>
            {gmpPositive ? "+" : ""}{ipo.gmp.percent}%
          </span>
        </div>
        <div>
          <span className="text-xs text-gray-500 mr-1">AI Pred</span>
          <span className="font-semibold text-sm text-primary">
            {ipo.aiPrediction.predictedGainPercent >= 0 ? "+" : ""}{ipo.aiPrediction.predictedGainPercent}%
          </span>
        </div>
      </div>
    </Link>
  );
}
