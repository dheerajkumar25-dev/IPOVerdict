const express = require("express");
const protect = require("../middleware/auth");
const { login, createAdmin } = require("../controllers/authController");

const router = express.Router();

router.post("/login", login);
router.post("/create-admin", protect, createAdmin);

module.exports = router;
