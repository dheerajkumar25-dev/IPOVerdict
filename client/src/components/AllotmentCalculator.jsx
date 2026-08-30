// AllotmentCalculator.jsx
// Interactive version of the allotment chance formula - defaults to the
// IPO's actual retail subscription number, but lets the user override it
// to explore "what if this closes at 15x instead of 21x" scenarios. Uses
// the same tested calculateAllotmentChance() function that powers the
// static number on the detail page, so the two never disagree.

import React, { useState, useMemo } from "react";
import { calculateAllotmentChance } from "../utils/ipoMath";

export default function AllotmentCalculator({ defaultSubscription }) {
  const [subscription, setSubscription] = useState(defaultSubscription || 1);

  const result = useMemo(() => calculateAllotmentChance(Number(subscription)), [subscription]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <h3 className="font-semibold mb-1">Allotment Chance Calculator</h3>
      <p className="text-xs text-gray-500 mb-4">Retail category, approximate — based on the SEBI lottery method</p>

      <label className="text-xs text-gray-500">Retail subscription (x)</label>
      <input
        type="number"
        step="0.01"
        min="0"
        value={subscription}
        onChange={(e) => setSubscription(e.target.value)}
        className="w-full border rounded-md px-3 py-2 mt-1 mb-4"
      />

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <p className="text-[11px] text-gray-500">Allotment Chance</p>
          <p className="text-2xl font-bold text-primary">{result.chancePercent}%</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <p className="text-[11px] text-gray-500">Competing Investors</p>
          <p className="text-2xl font-bold">1 of {result.competingInvestors}</p>
        </div>
      </div>
    </div>
  );
}
