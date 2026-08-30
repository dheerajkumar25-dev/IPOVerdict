// seed.js
// Creates the first admin account and a few demo IPOs so the site isn't
// empty the first time you run it. Safe to re-run - it skips anything
// that already exists instead of creating duplicates.
//
// Run with: npm run seed  (from the server/ folder)

require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const Admin = require("./models/Admin");
const IPO = require("./models/IPO");
const Subscription = require("./models/Subscription");

const demoIPOs = [
  {
    companyName: "Augmont Enterprises",
    sector: "Gold & Silver Refining",
    about: "India's integrated gold and silver platform, covering refining, minting, and digital gold products.",
    type: "mainboard",
    status: "closed",
    openDate: "2026-08-21",
    closeDate: "2026-08-25",
    allotmentDate: "2026-08-28",
    listingDate: "2026-08-31",
    priceBandMin: 750,
    priceBandMax: 788,
    lotSize: 19,
    totalIssueSizeCr: 825,
    freshIssueCr: 620,
    ofsCr: 205,
    registrarName: "KFin Technologies",
    registrarWebsite: "https://kfintech.com",
    reservationQuota: { qib: 50, nii: 15, retail: 35, employee: 0 },
    kpiSubScores: { financials: 7, valuation: 6, promoterReputation: 8, industryOutlook: 7, anchorInvestors: 8 },
    gmp: { percent: 36.2, rupees: 285, updatedAt: new Date() },
  },
  {
    companyName: "Hy-Tech Engineers",
    sector: "Industrial Engineering",
    about: "Precision engineering components manufacturer serving the automotive and industrial sectors.",
    type: "mainboard",
    status: "closed",
    openDate: "2026-08-24",
    closeDate: "2026-08-27",
    allotmentDate: "2026-08-28",
    listingDate: "2026-09-01",
    priceBandMin: 180,
    priceBandMax: 190,
    lotSize: 78,
    totalIssueSizeCr: 412,
    freshIssueCr: 412,
    ofsCr: 0,
    registrarName: "Link Intime India",
    registrarWebsite: "https://linkintime.co.in",
    reservationQuota: { qib: 50, nii: 15, retail: 35, employee: 0 },
    kpiSubScores: { financials: 8, valuation: 7, promoterReputation: 7, industryOutlook: 8, anchorInvestors: 9 },
    gmp: { percent: 75.5, rupees: 143, updatedAt: new Date() },
  },
  {
    companyName: "Annu Projects",
    sector: "Infrastructure",
    about: "Civil construction and infrastructure development company focused on government contracts.",
    type: "sme",
    status: "live",
    openDate: "2026-08-25",
    closeDate: "2026-08-28",
    allotmentDate: "2026-08-29",
    listingDate: "2026-09-03",
    priceBandMin: 45,
    priceBandMax: 48,
    lotSize: 3000,
    totalIssueSizeCr: 28,
    freshIssueCr: 28,
    ofsCr: 0,
    registrarName: "Bigshare Services",
    registrarWebsite: "https://bigshareonline.com",
    reservationQuota: { qib: 50, nii: 15, retail: 35, employee: 0 },
    kpiSubScores: { financials: 5, valuation: 5, promoterReputation: 4, industryOutlook: 5, anchorInvestors: 3 },
    gmp: { percent: 0, rupees: 0, updatedAt: new Date() },
  },
];

const demoSubscriptions = [
  { companyName: "Augmont Enterprises", category: "retail", timesSubscribed: 30.98, isFinal: true },
  { companyName: "Augmont Enterprises", category: "nii", timesSubscribed: 121.48, isFinal: true },
  { companyName: "Augmont Enterprises", category: "bnii", timesSubscribed: 126.92, isFinal: true },
  { companyName: "Augmont Enterprises", category: "snii", timesSubscribed: 110.58, isFinal: true },
  { companyName: "Augmont Enterprises", category: "qib", timesSubscribed: 226.96, isFinal: true },
  { companyName: "Augmont Enterprises", category: "employee", timesSubscribed: 21.14, isFinal: true },
  { companyName: "Augmont Enterprises", category: "total", timesSubscribed: 105.78, isFinal: true },
  { companyName: "Hy-Tech Engineers", category: "total", timesSubscribed: 244.41, isFinal: true },
  { companyName: "Hy-Tech Engineers", category: "retail", timesSubscribed: 85.2, isFinal: true },
  { companyName: "Annu Projects", category: "total", timesSubscribed: 2.93, isFinal: false },
  { companyName: "Annu Projects", category: "retail", timesSubscribed: 1.8, isFinal: false },
];

async function seed() {
  await connectDB();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@ipoverdict.com";
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || "change_this_password", 10);
    await Admin.create({ name: "Admin", email: adminEmail, password: hashedPassword });
    console.log(`Created admin account: ${adminEmail}`);
  } else {
    console.log("Admin account already exists, skipping.");
  }

  for (const ipoData of demoIPOs) {
    const existing = await IPO.findOne({ companyName: ipoData.companyName });
    if (existing) {
      console.log(`IPO "${ipoData.companyName}" already exists, skipping.`);
      continue;
    }
    const ipo = await IPO.create(ipoData);
    console.log(`Created demo IPO: ${ipo.companyName}`);

    const subsForThisIPO = demoSubscriptions.filter((s) => s.companyName === ipoData.companyName);
    for (const sub of subsForThisIPO) {
      await Subscription.create({ ipoId: ipo._id, category: sub.category, timesSubscribed: sub.timesSubscribed, isFinal: sub.isFinal });
    }
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
