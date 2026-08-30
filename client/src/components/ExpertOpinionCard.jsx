// ExpertOpinionCard.jsx
import React from "react";

const SENTIMENT_STYLES = {
  positive: { icon: "👍", className: "bg-green-100 text-green-700" },
  neutral: { icon: "➖", className: "bg-gray-100 text-gray-600" },
  negative: { icon: "👎", className: "bg-red-100 text-red-700" },
};

const SOURCE_TYPE_LABELS = { youtuber: "YouTube", news: "News", brokerage: "Brokerage" };

export default function ExpertOpinionCard({ opinion }) {
  const sentiment = SENTIMENT_STYLES[opinion.sentiment] || SENTIMENT_STYLES.neutral;

  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="font-semibold text-sm">{opinion.sourceName}</span>
        <span className="text-[11px] bg-indigo-100 text-primary px-2 py-0.5 rounded-full">
          {SOURCE_TYPE_LABELS[opinion.sourceType]}
        </span>
        <span className={`text-[11px] px-2 py-0.5 rounded-full ${sentiment.className}`}>
          {sentiment.icon} {opinion.sentiment[0].toUpperCase() + opinion.sentiment.slice(1)}
        </span>
      </div>
      {opinion.author && <p className="text-xs text-gray-500 mb-1">By {opinion.author}</p>}
      <p className="text-sm text-gray-700 mb-2">{opinion.snippet}</p>
      <div className="flex justify-between text-xs text-gray-400">
        <span>{opinion.publishedDate}</span>
        {opinion.sourceUrl && (
          <a href={opinion.sourceUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
            View Source ↗
          </a>
        )}
      </div>
    </div>
  );
}
