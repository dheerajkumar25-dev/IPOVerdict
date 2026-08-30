// ipoController.js
// CRUD for IPO listings, plus the detail endpoint that assembles
// everything a single IPO page needs: subscription breakdown, expert
// opinions, and the computed KPI health / allotment chance / AI
// prediction / verdict numbers from ipoMath.js.

const IPO = require("../models/IPO");
const Subscription = require("../models/Subscription");
const ExpertOpinion = require("../models/ExpertOpinion");
const {
  calculateKPIHealth,
  calculateRetailIssueSize,
  calculateAllotmentChance,
  predictListingGain,
  computeVerdict,
} = require("../utils/ipoMath");

// GET /api/ipos  (public)
// Query params: status, type - both optional filters
async function getIPOs(req, res) {
  try {
    const { status, type } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;

    const ipos = await IPO.find(filter).sort({ openDate: -1 });

    // Attach the total subscription figure to each card (if it has one
    // yet) so the listing page can show it without a separate request
    // per IPO.
    const ipoIds = ipos.map((ipo) => ipo._id);
    const totals = await Subscription.find({ ipoId: { $in: ipoIds }, category: "total" });
    const totalsByIpoId = Object.fromEntries(totals.map((t) => [String(t.ipoId), t.timesSubscribed]));

    const enriched = ipos.map((ipo) => {
      const totalSubscription = totalsByIpoId[String(ipo._id)] || 0;
      const kpiHealth = calculateKPIHealth(ipo.kpiSubScores);
      const prediction = predictListingGain({
        gmpPercent: ipo.gmp.percent,
        subscriptionMultiple: totalSubscription,
        kpiHealth,
      });
      return { ...ipo.toObject(), totalSubscription, kpiHealth, aiPrediction: prediction };
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch IPOs", error: error.message });
  }
}

// GET /api/ipos/:id  (public) - full detail page data
async function getIPOById(req, res) {
  try {
    const ipo = await IPO.findById(req.params.id);
    if (!ipo) return res.status(404).json({ message: "IPO not found" });

    const subscriptions = await Subscription.find({ ipoId: ipo._id });
    const expertOpinions = await ExpertOpinion.find({ ipoId: ipo._id }).sort({ publishedDate: -1 });

    const totalSub = subscriptions.find((s) => s.category === "total");
    const retailSub = subscriptions.find((s) => s.category === "retail");
    const totalSubscription = totalSub ? totalSub.timesSubscribed : 0;

    const kpiHealth = calculateKPIHealth(ipo.kpiSubScores);
    const retailIssueSizeCr = calculateRetailIssueSize(ipo.totalIssueSizeCr, ipo.reservationQuota.retail);
    const allotmentChance = calculateAllotmentChance(retailSub ? retailSub.timesSubscribed : 0);
    const prediction = predictListingGain({
      gmpPercent: ipo.gmp.percent,
      subscriptionMultiple: totalSubscription,
      kpiHealth,
    });
    const verdict = computeVerdict({
      gmpPercent: ipo.gmp.percent,
      subscriptionMultiple: totalSubscription,
      kpiHealth,
    });

    res.json({
      ipo,
      subscriptions,
      expertOpinions,
      computed: { kpiHealth, retailIssueSizeCr, allotmentChance, prediction, verdict },
    });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch IPO details", error: error.message });
  }
}

// POST /api/ipos  (protected - admin only)
async function createIPO(req, res) {
  try {
    const ipo = await IPO.create(req.body);
    res.status(201).json(ipo);
  } catch (error) {
    res.status(500).json({ message: "Could not create IPO", error: error.message });
  }
}

// PUT /api/ipos/:id  (protected - admin only)
async function updateIPO(req, res) {
  try {
    const ipo = await IPO.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!ipo) return res.status(404).json({ message: "IPO not found" });
    res.json(ipo);
  } catch (error) {
    res.status(500).json({ message: "Could not update IPO", error: error.message });
  }
}

// DELETE /api/ipos/:id  (protected - admin only)
async function deleteIPO(req, res) {
  try {
    const ipo = await IPO.findByIdAndDelete(req.params.id);
    if (!ipo) return res.status(404).json({ message: "IPO not found" });
    // Clean up related data so nothing orphaned is left behind
    await Subscription.deleteMany({ ipoId: ipo._id });
    await ExpertOpinion.deleteMany({ ipoId: ipo._id });
    res.json({ message: "IPO deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete IPO", error: error.message });
  }
}

module.exports = { getIPOs, getIPOById, createIPO, updateIPO, deleteIPO };
