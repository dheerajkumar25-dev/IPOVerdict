// Footer.jsx
import React from "react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16 py-8">
      <div className="max-w-6xl mx-auto px-4 text-center text-sm">
        <p className="font-semibold text-white mb-1">IPOVerdict</p>
        <p>Know before you apply.</p>
        <p className="mt-3 text-gray-500 text-xs max-w-xl mx-auto">
          Built as a student project for educational purposes. The AI prediction and verdict
          are a transparent, rule-based scoring model — not financial advice.
          Always do your own research before investing.
        </p>
      </div>
    </footer>
  );
}
