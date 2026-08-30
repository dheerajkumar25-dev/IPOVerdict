// SubscriptionTable.jsx
// Category-by-category subscription breakdown (Retail, NII with BNII/SNII
// sub-rows, QIB, Employee, Total) - modeled on the reference screenshot's
// "Final Subscription" card.

import React from "react";

const CATEGORY_LABELS = {
  retail: "Retail",
  nii: "NII (HNI)",
  bnii: "BNII (>₹10L)",
  snii: "SNII (<₹10L)",
  qib: "QIB",
  employee: "Employee",
  total: "Total",
};

const ORDER = ["retail", "nii", "bnii", "snii", "qib", "employee", "total"];

export default function SubscriptionTable({ subscriptions }) {
  if (!subscriptions || subscriptions.length === 0) {
    return <p className="text-gray-500 text-sm">Subscription data not available yet.</p>;
  }

  const byCategory = Object.fromEntries(subscriptions.map((s) => [s.category, s]));
  const isFinal = subscriptions.some((s) => s.isFinal);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold">Subscription Status</h3>
        {isFinal && (
          <span className="text-xs font-medium bg-green-100 text-green-700 px-3 py-1 rounded-full">Final</span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ORDER.filter((cat) => byCategory[cat]).map((cat) => {
          const sub = byCategory[cat];
          const isTotal = cat === "total";
          return (
            <div
              key={cat}
              className={`rounded-xl p-3 ${isTotal ? "bg-primary/5 border border-primary/20" : "bg-gray-50"}`}
            >
              <p className="text-[11px] text-gray-500 uppercase tracking-wide">{CATEGORY_LABELS[cat]}</p>
              <p className={`text-lg font-bold ${isTotal ? "text-primary" : ""}`}>{sub.timesSubscribed}x</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
