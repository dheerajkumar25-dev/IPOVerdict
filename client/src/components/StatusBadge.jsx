// StatusBadge.jsx
// Small colored pill for IPO status and type. Kept as one component with
// two lookup tables rather than two components, since they're used
// together everywhere (see IPOCard.jsx).

import React from "react";

const STATUS_STYLES = {
  upcoming: { label: "Upcoming", className: "bg-gray-100 text-gray-600" },
  live: { label: "Live", className: "bg-green-100 text-green-700" },
  closed: { label: "Awaiting Allotment", className: "bg-amber-100 text-amber-700" },
  listed: { label: "Listed", className: "bg-blue-100 text-blue-700" },
};

const TYPE_STYLES = {
  mainboard: { label: "Mainboard", className: "bg-mainboard/10 text-mainboard" },
  sme: { label: "SME", className: "bg-purple-100 text-purple-700" },
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.upcoming;
  return <span className={`text-xs font-medium px-3 py-1 rounded-full ${style.className}`}>{style.label}</span>;
}

export function TypeBadge({ type }) {
  const style = TYPE_STYLES[type] || TYPE_STYLES.mainboard;
  return <span className={`text-xs font-medium px-3 py-1 rounded-full ${style.className}`}>{style.label}</span>;
}
