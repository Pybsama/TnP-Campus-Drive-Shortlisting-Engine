const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/user");
const { isTpo } = require("../middleware");
const { normalizeCollegeEmail } = require("../utils/collegeEmail");
const { usernameExists, addUsername } = require("../utils/usernameBloomFilter");
const router = express.Router();

router.get("/", isTpo, async (req, res, next) => {
  try {
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const [coordinators, total] = await Promise.all([
      User.find({ role: "coordinator" }).select("username email fullName").sort({ username: 1, _id: 1 }).skip((page - 1) * 10).limit(10).lean(),
      User.countDocuments({ role: "coordinator" }),
    ]);
    return res.set("Cache-Control", "no-store").json({ coordinators, total, page, limit: 10 });
  } catch (error) { return next(error); }
});

router.post("/", isTpo, async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim();
    const fullName = String(req.body.fullName || "").trim();
    const email = normalizeCollegeEmail(req.body.email);
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (username.length < 3 || username.length > 80 || !fullName || fullName.length > 80 || !email || password.length < 8 || password.length > 256) {
      return res.status(400).json({ message: "Enter a full name, username (3–80 characters), PCCOE email, and password (8–256 characters)." });
    }
    if (await usernameExists(User, username)) return res.status(409).json({ message: "Username is already registered." });
    const existingEmail = await User.findOne({ email: { $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } });
    if (existingEmail) return res.status(409).json({ message: "Email is already registered." });
    const user = new User({ username, fullName, email, role: "coordinator" });
    user.setPassword(password);
    await user.save();
    addUsername(username);
    return res.status(201).json({ message: "Coordinator created.", coordinator: { _id: user._id, username: user.username, fullName: user.fullName, email: user.email } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Username or email is already registered." });
    return next(error);
  }
});

router.patch("/:id", isTpo, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid coordinator ID." });
    const username = String(req.body.username || "").trim();
    const fullName = String(req.body.fullName || "").trim();
    const email = normalizeCollegeEmail(req.body.email);
    if (username.length < 3 || username.length > 80 || !fullName || fullName.length > 80 || !email) {
      return res.status(400).json({ message: "Enter a full name, username (3-80 characters), and PCCOE email." });
    }
    const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const otherUser = await User.findOne({ _id: { $ne: req.params.id }, $or: [
      { username: { $regex: `^${escape(username)}$`, $options: "i" } },
      { email: { $regex: `^${escape(email)}$`, $options: "i" } },
    ] }).select("_id");
    if (otherUser) return res.status(409).json({ message: "Username or email is already registered." });
    const coordinator = await User.findOneAndUpdate({ _id: req.params.id, role: "coordinator" }, { username, fullName, email }, { new: true, runValidators: true }).select("username email fullName");
    if (!coordinator) return res.status(404).json({ message: "Coordinator not found." });
    addUsername(username);
    return res.json({ message: "Coordinator updated.", coordinator });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Username or email is already registered." });
    return next(error);
  }
});

router.delete("/:id", isTpo, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid coordinator ID." });
    const coordinator = await User.findOneAndDelete({ _id: req.params.id, role: "coordinator" });
    if (!coordinator) return res.status(404).json({ message: "Coordinator not found." });
    return res.json({ message: "Coordinator account removed." });
  } catch (error) { return next(error); }
});
module.exports = router;
