require("dotenv").config();
const mongoose = require("mongoose");
const Project = require("./models/Project");

const starterProjects = [
  {
    title: "DocuMind AI",
    description: "A RAG-powered document assistant that lets users upload documents and ask questions about their content.",
    technologies: ["Node.js", "Express", "JavaScript", "MongoDB / Vector DB"],
    liveUrl: "https://documind-ai-eight-pi.vercel.app",
    githubUrl: "https://github.com/VIGNESHWARAN-1249/Documind-AI",
    featured: true,
    sortOrder: 1
  },
  {
    title: "CodeLens AI",
    description: "An AI-assisted code review project focused on helping developers understand and improve code.",
    technologies: ["JavaScript", "AI", "Web Development"],
    liveUrl: "",
    githubUrl: "https://github.com/VIGNESHWARAN-1249/iloveAgents",
    featured: true,
    sortOrder: 2
  },
  {
    title: "AI-ChatBuddy",
    description: "A conversational AI application built with a Node.js and Express backend.",
    technologies: ["Node.js", "Express", "JavaScript", "AI API"],
    liveUrl: "",
    githubUrl: "",
    featured: false,
    sortOrder: 3
  }
];

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Configure your .env file first.");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const count = await Project.countDocuments();

  if (count > 0) {
    console.log(`Seed skipped: ${count} project(s) already exist. No data was changed.`);
  } else {
    await Project.insertMany(starterProjects);
    console.log("Added 3 starter projects. Edit or remove them to match your work.");
  }

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
