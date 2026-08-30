// Admin.js
// Single-role admin account for the content-management side of the site.
// No public registration - accounts are created only via server/seed.js
// or by an already-logged-in admin (see authController.js).

const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Admin", adminSchema);
