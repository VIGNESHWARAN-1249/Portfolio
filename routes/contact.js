const express = require("express");
const { rateLimit } = require("express-rate-limit");
const Message = require("../models/Message");

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many messages sent. Please try again later." }
});

router.post("/", contactLimiter, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const message = String(req.body.message || "").trim();

    // Honeypot field: real visitors should leave this empty.
    if (req.body.website) {
      return res.status(200).json({ message: "Thanks! Your message has been received." });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }
    if (name.length > 80 || email.length > 120 || message.length > 2000) {
      return res.status(400).json({ message: "One or more fields are too long." });
    }
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    await Message.create({ name, email, message });
    res.status(201).json({ message: "Thanks! Your message has been sent." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
