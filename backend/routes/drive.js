const express = require("express");
const router = express.Router();
const driveController = require("../controllers/driveController");
const { isCoordinator: isLoggedIn } = require("../middleware");
const { isStudentOrCoordinator: isAuthenticated } = require("../middleware");
const { requireUnconflictedDrive } = require("../utils/driveConflict");

// Public drive listings
router.get("/", driveController.getAllDrives);

// Create new drive (Form & Submit) - Admin Only
router.get("/new", isLoggedIn, driveController.renderNewDriveForm);
router.post("/", isLoggedIn, driveController.createDrive);

// Results page
router.get("/results", driveController.renderPublicResults);

// Specific drive shortlisting result - Admin Only
router.get("/:id/shortlist", isLoggedIn, requireUnconflictedDrive, driveController.renderDriveShortlist);

// Edit existing drive - Admin Only
router.get("/:id/edit", isLoggedIn, requireUnconflictedDrive, driveController.renderEditDriveForm);
router.put("/:id", isLoggedIn, requireUnconflictedDrive, driveController.updateDrive);

// Delete drive - Admin Only
router.delete("/:id", isLoggedIn, requireUnconflictedDrive, driveController.deleteDrive);

// Student application routes
router.get("/:id/apply", isAuthenticated, driveController.renderApplyForm);
router.post("/:id/apply", isAuthenticated, driveController.submitApplication);

module.exports = router;
