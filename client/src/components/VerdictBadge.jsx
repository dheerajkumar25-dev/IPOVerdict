// VerdictBadge.jsx
// The Apply / Neutral / Avoid pill shown on the IPO detail page.

import React from "react";

const VERDICT_STYLES = {
  Apply: "bg-green-50 text-green-700 border-green-200",
  Neutral: "bg-amber-50 text-amber-700 border-amber-200",
  Avoid: "bg-red-50 text-red-700 border-red-200",
};

export default function VerdictBadge({ verdict, convictionScore }) {
  return (
    <div className={`inline-flex items-center gap-2 border rounded-full px-4 py-2 font-semibold ${VERDICT_STYLES[verdict]}`}>
      <span>{verdict}</span>
      <span className="text-xs font-normal opacity-70">({convictionScore}/100 conviction)</span>
    </div>
  );
}
