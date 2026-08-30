// IPO.js
// The core document - one per IPO. Subscription numbers and expert
// opinions live in their own collections (see Subscription.js,
// ExpertOpinion.js) since an IPO can have many of each and they update
// independently of the IPO's own static details.

const mongoose = require("mongoose");

const ipoSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    logoUrl: { type: String, default: "" }, // pasted image URL, no upload infra needed
    sector: { type: String, default: "" },
    about: { type: String, default: "" },
    website: { type: String, default: "" },

    type: { type: String, enum: ["mainboard", "sme"], required: true },
    status: {
      type: String,
      enum: ["upcoming", "live", "closed", "listed"],
      default: "upcoming",
      // upcoming = not yet open · live = currently accepting applications
      // closed  = applications closed, awaiting allotment/listing
      // listed  = fully listed and trading
    },

    openDate: { type: String, required: true }, // "YYYY-MM-DD" - kept as
    closeDate: { type: String, required: true }, // strings for simple,
    allotmentDate: { type: String, default: "" }, // consistent display
    listingDate: { type: String, default: "" }, // formatting, same
    // pattern used in the AI-Network-Anomaly-Detection and CareBridge
    // projects for date fields.

    priceBandMin: { type: Number, required: true },
    priceBandMax: { type: Number, required: true },
    lotSize: { type: Number, required: true },

    totalIssueSizeCr: { type: Number, required: true }, // in Rs crore
    freshIssueCr: { type: Number, default: 0 },
    ofsCr: { type: Number, default: 0 },

    registrarName: { type: String, default: "" },
    registrarWebsite: { type: String, default: "" },

    reservationQuota: {
      qib: { type: Number, default: 50 },
      nii: { type: Number, default: 15 },
      retail: { type: Number, default: 35 },
      employee: { type: Number, default: 0 },
    },

    kpiSubScores: {
      financials: { type: Number, min: 1, max: 10, default: 5 },
      valuation: { type: Number, min: 1, max: 10, default: 5 },
      promoterReputation: { type: Number, min: 1, max: 10, default: 5 },
      industryOutlook: { type: Number, min: 1, max: 10, default: 5 },
      anchorInvestors: { type: Number, min: 1, max: 10, default: 5 },
    },

    gmp: {
      percent: { type: Number, default: 0 },
      rupees: { type: Number, default: 0 },
      updatedAt: { type: Date, default: Date.now },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("IPO", ipoSchema);
