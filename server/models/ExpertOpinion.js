// ExpertOpinion.js
// Admin-curated opinions/reviews about an IPO from YouTubers, news
// outlets, or brokerages. There's no free API for this, so it's entered
// manually through the admin panel rather than scraped.

const mongoose = require("mongoose");

const expertOpinionSchema = new mongoose.Schema(
  {
    ipoId: { type: mongoose.Schema.Types.ObjectId, ref: "IPO", required: true },
    sourceName: { type: String, required: true }, // e.g. "BusinessToday"
    sourceType: { type: String, enum: ["youtuber", "news", "brokerage"], required: true },
    author: { type: String, default: "" },
    sentiment: { type: String, enum: ["positive", "neutral", "negative"], required: true },
    snippet: { type: String, required: true },
    sourceUrl: { type: String, default: "" },
    publishedDate: { type: String, default: "" }, // "YYYY-MM-DD"
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExpertOpinion", expertOpinionSchema);
