// subscriptionController.js
// Admin updates subscription numbers for an IPO throughout its open
// days. Uses upsert so re-submitting the same category (e.g. "retail")
// updates the existing row instead of creating a duplicate.

const Subscription = require("../models/Subscription");

// PUT /api/subscriptions/:ipoId/:category  (protected - admin only)
async function upsertSubscription(req, res) {
  try {
    const { ipoId, category } = req.params;
    const { timesSubscribed, isFinal } = req.body;

    const subscription = await Subscription.findOneAndUpdate(
      { ipoId, category },
      { timesSubscribed, isFinal: !!isFinal },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(subscription);
  } catch (error) {
    res.status(500).json({ message: "Could not update subscription", error: error.message });
  }
}

// GET /api/subscriptions/:ipoId  (public)
async function getSubscriptions(req, res) {
  try {
    const subscriptions = await Subscription.find({ ipoId: req.params.ipoId });
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch subscriptions", error: error.message });
  }
}

module.exports = { upsertSubscription, getSubscriptions };
