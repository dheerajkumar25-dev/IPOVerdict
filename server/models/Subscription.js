// Subscription.js
// One document per category per IPO (retail, qib, nii, etc). Kept
// separate from IPO so the admin can update subscription numbers
// throughout the IPO's open days without touching the IPO document
// itself, and so the frontend can show a per-category breakdown table.

const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    ipoId: { type: mongoose.Schema.Types.ObjectId, ref: "IPO", required: true },
    category: {
      type: String,
      enum: ["retail", "bnii", "snii", "nii", "qib", "employee", "total"],
      required: true,
    },
    timesSubscribed: { type: Number, required: true }, // e.g. 30.98
    isFinal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One entry per category per IPO - re-saving the same category updates
// the existing row instead of creating duplicates (handled in the
// controller with findOneAndUpdate + upsert).
subscriptionSchema.index({ ipoId: 1, category: 1 }, { unique: true });

module.exports = mongoose.model("Subscription", subscriptionSchema);
