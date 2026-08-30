// Home.jsx
// Lists IPOs grouped into Live / Awaiting Allotment / Listed sections,
// with a Mainboard/SME type filter. Reads an initial ?status= filter
// from the URL so Navbar links like "Live IPOs" work directly.

import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import IPOCard from "../components/IPOCard";
import LoadingSpinner from "../components/LoadingSpinner";

const SECTIONS = [
  { status: "live", title: "Live IPOs", subtitle: "Open for application right now" },
  { status: "closed", title: "Awaiting Allotment & Listing", subtitle: "Applications closed, results pending" },
  { status: "upcoming", title: "Upcoming IPOs", subtitle: "Opening soon" },
  { status: "listed", title: "Recently Listed", subtitle: "Already trading" },
];

export default function Home() {
  const [urlParams] = useSearchParams();
  const [ipos, setIpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");
  const statusFilter = urlParams.get("status") || "";

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (typeFilter) params.type = typeFilter;
    api
      .get("/ipos", { params })
      .then((res) => setIpos(res.data))
      .finally(() => setLoading(false));
  }, [typeFilter]);

  const sectionsToShow = statusFilter ? SECTIONS.filter((s) => s.status === statusFilter) : SECTIONS;

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-50 to-white py-16">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h1 className="text-4xl font-bold mb-3">Know before you apply</h1>
          <p className="text-gray-600">
            Track live IPOs, real subscription numbers, grey market premium, and get a clear
            Apply / Avoid verdict backed by a transparent scoring model — not guesswork.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex gap-2 mb-8">
          {["", "mainboard", "sme"].map((t) => (
            <button
              key={t || "all"}
              onClick={() => setTypeFilter(t)}
              className={`px-4 py-2 rounded-full text-sm border ${
                typeFilter === t ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200"
              }`}
            >
              {t === "" ? "All" : t === "mainboard" ? "Mainboard" : "SME"}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          sectionsToShow.map((section) => {
            const sectionIpos = ipos.filter((ipo) => ipo.status === section.status);
            if (sectionIpos.length === 0) return null;
            return (
              <div key={section.status} className="mb-12">
                <div className="flex items-baseline gap-2 mb-1">
                  <h2 className="text-xl font-bold">{section.title}</h2>
                  <span className="text-sm text-gray-400">({sectionIpos.length})</span>
                </div>
                <p className="text-sm text-gray-500 mb-4">{section.subtitle}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {sectionIpos.map((ipo) => (
                    <IPOCard key={ipo._id} ipo={ipo} />
                  ))}
                </div>
              </div>
            );
          })
        )}

        {!loading && ipos.length === 0 && (
          <p className="text-center text-gray-500 py-16">
            No IPOs listed yet. If you're the admin, log in and add your first IPO.
          </p>
        )}
      </div>
    </div>
  );
}
