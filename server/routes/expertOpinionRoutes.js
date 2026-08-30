const express = require("express");
const protect = require("../middleware/auth");
const { addExpertOpinion, getExpertOpinions, deleteExpertOpinion } = require("../controllers/expertOpinionController");

const router = express.Router();

router.get("/:ipoId", getExpertOpinions);
router.post("/", protect, addExpertOpinion);
router.delete("/:id", protect, deleteExpertOpinion);

module.exports = router;
