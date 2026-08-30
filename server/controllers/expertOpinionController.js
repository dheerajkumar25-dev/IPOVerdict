// expertOpinionController.js
// Admin-curated expert opinions/reviews (see ExpertOpinion.js for why
// this is manual entry rather than scraped).

const ExpertOpinion = require("../models/ExpertOpinion");

// POST /api/expert-opinions  (protected - admin only)
async function addExpertOpinion(req, res) {
  try {
    const opinion = await ExpertOpinion.create(req.body);
    res.status(201).json(opinion);
  } catch (error) {
    res.status(500).json({ message: "Could not add expert opinion", error: error.message });
  }
}

// GET /api/expert-opinions/:ipoId  (public)
async function getExpertOpinions(req, res) {
  try {
    const opinions = await ExpertOpinion.find({ ipoId: req.params.ipoId }).sort({ publishedDate: -1 });
    res.json(opinions);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch expert opinions", error: error.message });
  }
}

// DELETE /api/expert-opinions/:id  (protected - admin only)
async function deleteExpertOpinion(req, res) {
  try {
    const opinion = await ExpertOpinion.findByIdAndDelete(req.params.id);
    if (!opinion) return res.status(404).json({ message: "Opinion not found" });
    res.json({ message: "Opinion deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete opinion", error: error.message });
  }
}

module.exports = { addExpertOpinion, getExpertOpinions, deleteExpertOpinion };
