const mongoose = require("mongoose");
require("dotenv").config();
const Company = require("./models/Company");
const Student = require("./models/Student");
const demoCompanies = require("./demoCompanies");
const demoStudents = require("./demoStudents");

async function seedDatabase() {
  const uri = process.env.SEED_DB_URL;
  if (!uri) throw new Error("Set SEED_DB_URL explicitly to a dedicated demo database. Existing records are never cleared.");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  try {
    const existingDrives = await Company.find({ demoKey: { $in: demoCompanies.map((_, i) => `campusflow-demo-drive-${i + 1}`) } }).select("_id name +demoKey").lean();
    const renamedIds = existingDrives.filter((drive) => {
      const index = Number(drive.demoKey.split("-").pop()) - 1;
      return drive.name !== demoCompanies[index].name;
    }).map((drive) => drive._id);
    if (renamedIds.length && process.env.ALLOW_DEMO_REPLACEMENT_WITH_REAL_APPLICATIONS !== "1") {
      const affected = await Student.countDocuments({ demoKey: { $exists: false }, appliedDrives: { $in: renamedIds } });
      if (affected) throw new Error(`${affected} non-demo student record(s) reference demo drives being renamed. Their applications would appear under different companies. Use a separate demo database, or set ALLOW_DEMO_REPLACEMENT_WITH_REAL_APPLICATIONS=1 only after reviewing those records.`);
    }
    const roles = ["Software Engineer", "Frontend Developer", "Data Analyst", "Cloud Engineer", "QA Engineer"];
    const branches = ["MCA", "Computer Engineering", "Information Technology", "E&TC", "Mechanical"];
    const drives = [];
    for (let i = 1; i <= demoCompanies.length; i++) {
      const key = `campusflow-demo-drive-${i}`;
      const company = demoCompanies[i - 1];
      const drive = await Company.findOneAndUpdate({ demoKey: key }, {
        $set: {
          isSample: true, name: company.name, role: `Sample ${roles[(i - 1) % roles.length]}`,
          package: company.package || "Not specified",
          description: "Sample data for demonstration only. This is not a confirmed campus drive; role, deadline and eligibility are illustrative.",
          ...(company.domain ? { logoDomain: company.domain } : {}),
        },
        ...(!company.domain ? { $unset: { logoDomain: 1 } } : {}),
        $setOnInsert: {
          demoKey: key, deadline: new Date(Date.now() + (i + 10) * 86400000),
          criteria: { minTenthPercentage: 60, minTwelfthPercentage: 60, minUgCgpa: 6.5, minPgCgpa: 6.5, maxBacklogs: i % 2 },
        },
      }, { upsert: true, new: true, runValidators: true });
      drives.push(drive._id);
    }
    for (let i = 1; i <= demoStudents.length; i++) {
      const key = `campusflow-demo-student-${i}`;
      await Student.updateOne({ demoKey: key }, { $setOnInsert: {
        demoKey: key, name: demoStudents[i - 1], rollNo: `DEMO-CF-${String(i).padStart(3, "0")}`,
        branch: branches[(i - 1) % branches.length], tenthPercentage: 65 + i % 30, twelfthPercentage: 63 + i % 30,
        ugCgpa: 6.5 + (i % 25) / 10, pgCgpa: 6.5 + (i % 25) / 10,
        resumeLink: "https://example.com/demo-resume", activeBacklogs: i % 3 === 0 ? 1 : 0,
        appliedDrives: [drives[(i - 1) % drives.length], drives[i % drives.length]],
      } }, { upsert: true, runValidators: true });
      // Migrate only untouched placeholders; preserve edited and linked profiles.
      await Student.updateOne({ demoKey: key, name: `Demo Student ${String(i).padStart(2, "0")}`, user: { $exists: false } },
        { $set: { name: demoStudents[i - 1] } }, { runValidators: true });
    }
    console.log(`Demo dataset ready: ${demoCompanies.length} sample drives and ${demoStudents.length} sample students. Existing non-demo records were not deleted.`);
  } finally { await mongoose.disconnect(); }
}
if (require.main === module) seedDatabase().catch((error) => { console.error("Seeding failed:", error.message); process.exitCode = 1; });
module.exports = seedDatabase;
