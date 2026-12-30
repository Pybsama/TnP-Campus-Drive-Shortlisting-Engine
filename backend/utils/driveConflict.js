const Student = require("../models/Student");

async function coordinatorConflicts(user) {
  if (!user || user.role !== "coordinator") return [];
  const student = await Student.findOne({ user: user._id }).select("appliedDrives").lean();
  return [...new Set([...(user.conflictedDrives || []), ...(student?.appliedDrives || [])].map(String))];
}

async function requireUnconflictedDrive(req, res, next) {
  try {
    if ((await coordinatorConflicts(req.user)).includes(String(req.params.id))) {
      const message = "You applied for this drive, so another coordinator or the TPO must manage it.";
      if (req.get("Accept")?.includes("application/json")) return res.status(403).json({ error: message });
      return res.status(403).send(message);
    }
    return next();
  } catch (error) { return next(error); }
}

module.exports = { coordinatorConflicts, requireUnconflictedDrive };
