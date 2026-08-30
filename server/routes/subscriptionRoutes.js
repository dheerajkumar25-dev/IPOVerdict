const express = require("express");
const protect = require("../middleware/auth");
const { upsertSubscription, getSubscriptions } = require("../controllers/subscriptionController");

const router = express.Router();

router.get("/:ipoId", getSubscriptions);
router.put("/:ipoId/:category", protect, upsertSubscription);

module.exports = router;
