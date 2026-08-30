const express = require("express");
const protect = require("../middleware/auth");
const { getIPOs, getIPOById, createIPO, updateIPO, deleteIPO } = require("../controllers/ipoController");

const router = express.Router();

router.get("/", getIPOs);
router.get("/:id", getIPOById);
router.post("/", protect, createIPO);
router.put("/:id", protect, updateIPO);
router.delete("/:id", protect, deleteIPO);

module.exports = router;
