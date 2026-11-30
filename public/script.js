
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
  if (!url || typeof url !== "string") return null;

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
// PROJECT CARD CREATION
// ==========================================

function renderProject(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  const top = document.createElement("div");
  top.className = "project-top";
  top.innerHTML = "<span>✳</span><span>↗</span>";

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

  card.append(
    top,
    title,
    description,
    technologies
  );

  if (links.childElementCount > 0) {
    card.appendChild(links);
  }

  return card;
}

// ==========================================
// LOAD PROJECTS FROM MONGODB API
// ==========================================

async function loadProjects() {
  if (!projectsGrid) return;

  projectsGrid.innerHTML = `
    <p class="loading-text">Loading projects...</p>
  `;

  if (projectsNote) {
    projectsNote.textContent = "";
  }

  try {
    const response = await fetch("/api/projects");

    if (!response.ok) {
      throw new Error("Unable to fetch projects.");
    }

    const projects = await response.json();

    if (!Array.isArray(projects)) {
      throw new Error("Invalid project data.");
    }

    projectsGrid.replaceChildren();

    if (projects.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-text";
      empty.textContent = "Projects will appear here soon.";

      projectsGrid.appendChild(empty);
      return;
    }

    projects.forEach((project) => {
      projectsGrid.appendChild(renderProject(project));
    });

  } catch (error) {
    console.error("Project loading error:", error);

    projectsGrid.replaceChildren();

    const fallback = document.createElement("p");
    fallback.className = "empty-text";
    fallback.textContent =
      "Projects are temporarily unavailable. Please try again later.";

    projectsGrid.appendChild(fallback);

    if (projectsNote) {
      projectsNote.textContent = "";
    }
  }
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
