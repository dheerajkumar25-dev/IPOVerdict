// authController.js
// Admin login only - there's no public registration. The first admin
// account is created by running `npm run seed` (see server/seed.js).
// An already-logged-in admin can create additional admin accounts via
// createAdmin below, if the team ever needs more than one.

const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const generateToken = require("../utils/generateToken");

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(admin._id);
    res.json({ token, admin: { id: admin._id, name: admin.name, email: admin.email } });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
}

// POST /api/auth/create-admin  (protected - only a logged-in admin can add another)
async function createAdmin(req, res) {
  try {
    const { name, email, password } = req.body;

    const existing = await Admin.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "An admin with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await Admin.create({ name, email, password: hashedPassword });

    res.status(201).json({ id: admin._id, name: admin.name, email: admin.email });
  } catch (error) {
    res.status(500).json({ message: "Could not create admin", error: error.message });
  }
}

module.exports = { login, createAdmin };
