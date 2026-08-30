// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const ipoRoutes = require("./routes/ipoRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const expertOpinionRoutes = require("./routes/expertOpinionRoutes");

connectDB();

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(morgan("dev"));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "IPOVerdict API is running" }));

app.use("/api/auth", authRoutes);
app.use("/api/ipos", ipoRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/expert-opinions", expertOpinionRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`IPOVerdict server running on port ${PORT}`));
