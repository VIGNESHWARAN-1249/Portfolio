
// ==========================================
// DOM ELEMENTS
// ==========================================

const projectsGrid = document.getElementById("projectsGrid");
const projectsNote = document.getElementById("projectsNote");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

// ==========================================
// PROJECT DATA
// ==========================================

const featuredProjects = [
  {
    title: "CodeLens AI – AI Code Review Assistant",
    description:
      "An AI-powered code review application designed to analyze code and provide useful feedback to help developers improve code quality.",
    technologies: ["AI", "JavaScript", "Web Development"],
    liveUrl: "https://codelense-ai-ten.vercel.app/",
    githubUrl: ""
  },
  {
    title: "DocuMind AI – RAG-Powered Document Assistant",
    description:
      "An AI-powered application that allows users to upload documents and ask questions based on their content. Built with a React frontend, Express backend, and vector database integration.",
    technologies: ["React", "Node.js", "Express", "RAG", "Qdrant"],
    liveUrl: "https://documind-ai-eight-pi.vercel.app/",
    githubUrl: "https://github.com/VIGNESHWARAN-1249/Documind-AI"
  },
  {
    title: "Rapid Rescue – Emergency Response System",
    description:
      "An emergency response system designed to detect sudden impacts or crashes and send an alert with the current location to a registered emergency contact.",
    technologies: ["Application Development", "Location Services", "Emergency Alerts"],
    liveUrl: "",
    githubUrl: ""
  },
  {
    title: "Mnetir Mentrix – Mentor–Mentee Platform",
    description:
      "A platform connecting mentors and mentees, featuring test uploads, placement readiness assessment, and AI-assisted guidance.",
    technologies: ["Web Development", "AI Integration", "Mentorship"],
    liveUrl: "",
    githubUrl: ""
  }
];

// ==========================================
// CURRENT YEAR
// ==========================================

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// ==========================================
// MOBILE NAVIGATION
// ==========================================

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (event) => {
    if (
      !navLinks.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// ==========================================
// EXTERNAL LINK VALIDATION
// ==========================================

function safeExternalLink(url) {
  if (!url || typeof url !== "string") {
    return null;
  }

  try {
    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return null;
    }

    return parsed.href;
  } catch {
    return null;
  }
}

// ==========================================
// CREATE PROJECT CARD
// ==========================================

function renderProject(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  const top = document.createElement("div");
  top.className = "project-top";

  const symbol = document.createElement("span");
  symbol.textContent = "✳";

  const arrow = document.createElement("span");
  arrow.textContent = "↗";

  top.append(symbol, arrow);

  const title = document.createElement("h3");
  title.textContent = project.title || "Untitled Project";

  const description = document.createElement("p");
  description.textContent =
    project.description || "Project description unavailable.";

  const technologies = document.createElement("div");
  technologies.className = "tech-list";

  const techArray = Array.isArray(project.technologies)
    ? project.technologies
    : [];

  techArray.forEach((tech) => {
    const tag = document.createElement("span");
    tag.textContent = tech;
    technologies.appendChild(tag);
  });

  const links = document.createElement("div");
  links.className = "project-links";

  const liveUrl = safeExternalLink(project.liveUrl);
  const githubUrl = safeExternalLink(project.githubUrl);

  if (liveUrl) {
    const liveLink = document.createElement("a");
    liveLink.href = liveUrl;
    liveLink.target = "_blank";
    liveLink.rel = "noopener noreferrer";
    liveLink.textContent = "Live Demo ↗";
    links.appendChild(liveLink);
  }

  if (githubUrl) {
    const githubLink = document.createElement("a");
    githubLink.href = githubUrl;
    githubLink.target = "_blank";
    githubLink.rel = "noopener noreferrer";
    githubLink.textContent = "GitHub ↗";
    links.appendChild(githubLink);
  }

  card.append(top, title, description, technologies);

  if (links.childElementCount > 0) {
    card.appendChild(links);
  }

  return card;
}

// ==========================================
// LOAD PROJECTS
// ==========================================

async function loadProjects() {
  if (!projectsGrid) return;

  projectsGrid.innerHTML =
    '<p class="loading-text">Loading projects...</p>';

  if (projectsNote) {
    projectsNote.textContent = "";
  }

  let projects = [...featuredProjects];

  try {
    const response = await fetch("/api/projects");

    if (response.ok) {
      const databaseProjects = await response.json();

      if (Array.isArray(databaseProjects)) {
        // Keep the featured projects and add any extra
        // projects stored in MongoDB without duplicates.
        const existingTitles = new Set(
          projects.map((project) =>
            (project.title || "").trim().toLowerCase()
          )
        );

        databaseProjects.forEach((project) => {
          const title = (project.title || "").trim().toLowerCase();

          if (title && !existingTitles.has(title)) {
            projects.push(project);
            existingTitles.add(title);
          }
        });
      }
    }
  } catch (error) {
    // Featured projects will still be displayed if the API
    // or database is temporarily unavailable.
    console.warn("Could not load additional database projects:", error);
  }

  projectsGrid.replaceChildren();

  projects.forEach((project) => {
    projectsGrid.appendChild(renderProject(project));
  });
}

// ==========================================
// CONTACT FORM
// ==========================================

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    formStatus.textContent = "";
    formStatus.classList.remove("error");

    const submitButton = contactForm.querySelector(
      "button[type='submit']"
    );

    if (!submitButton) return;

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to send your message."
        );
      }

      formStatus.textContent =
        result.message || "Message sent successfully!";

      contactForm.reset();

    } catch (error) {
      console.error("Contact form error:", error);

      formStatus.textContent =
        error.message || "Something went wrong. Please try again.";

      formStatus.classList.add("error");

    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML =
        'Send message <span>↗</span>';
    }
  });
}

// ==========================================
// INITIALIZE PORTFOLIO
// ==========================================

loadProjects();
