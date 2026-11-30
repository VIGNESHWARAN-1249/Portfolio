const express = require("express");
const mongoose = require("mongoose");
const Project = require("../models/Project");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

function validOptionalUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

// Public: list projects for the portfolio.
router.get("/", async (req, res, next) => {
  try {
    const projects = await Project.find()
      .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
      .select("-__v");
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// Protected: add a project.
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const { title, description, technologies = [], liveUrl = "", githubUrl = "", featured = false, sortOrder = 0 } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required." });
    }
    if (!validOptionalUrl(liveUrl) || !validOptionalUrl(githubUrl)) {
      return res.status(400).json({ message: "Links must be valid http or https URLs." });
    }
    if (!Array.isArray(technologies) || technologies.length > 12) {
      return res.status(400).json({ message: "Technologies must be an array of up to 12 items." });
    }

    const project = await Project.create({
      title, description, technologies, liveUrl, githubUrl,
      featured: Boolean(featured),
      sortOrder: Number(sortOrder) || 0
    });
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// Protected: update a project.
router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }
    const allowed = ["title", "description", "technologies", "liveUrl", "githubUrl", "featured", "sortOrder"];
    const updates = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) updates[key] = req.body[key];
    }
    if (updates.liveUrl !== undefined && !validOptionalUrl(updates.liveUrl)) {
      return res.status(400).json({ message: "Live link must be a valid http or https URL." });
    }
    if (updates.githubUrl !== undefined && !validOptionalUrl(updates.githubUrl)) {
      return res.status(400).json({ message: "GitHub link must be a valid http or https URL." });
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true
    });
    if (!project) return res.status(404).json({ message: "Project not found." });
    res.json(project);
  } catch (error) {
    next(error);
  }
});

// Protected: delete a project.
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found." });
    res.json({ message: "Project deleted." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
