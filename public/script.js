const projectsGrid = document.getElementById("projectsGrid");
const projectsNote = document.getElementById("projectsNote");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

document.getElementById("year").textContent = new Date().getFullYear();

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

function safeExternalLink(url, label) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return "";
    return `<a href="${parsed.href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  } catch {
    return "";
  }
}

function renderProject(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  const top = document.createElement("div");
  top.className = "project-top";
  top.innerHTML = '<span>✳</span><span>↗</span>';

  const title = document.createElement("h3");
  title.textContent = project.title;

  const description = document.createElement("p");
  description.textContent = project.description;

  const technologies = document.createElement("div");
  technologies.className = "tech-list";
  (Array.isArray(project.technologies) ? project.technologies : []).forEach((tech) => {
    const tag = document.createElement("span");
    tag.textContent = tech;
    technologies.appendChild(tag);
  });

  const links = document.createElement("div");
  links.className = "project-links";
  const live = safeExternalLink(project.liveUrl, "Live demo");
  const github = safeExternalLink(project.githubUrl, "GitHub");
  // API links are validated by the server; build anchors without injecting project text.
  if (live) {
    const a = document.createElement("a");
    a.href = project.liveUrl; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = "Live demo ↗"; links.appendChild(a);
  }
  if (github) {
    const a = document.createElement("a");
    a.href = project.githubUrl; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = "GitHub ↗"; links.appendChild(a);
  }

  card.append(top, title, description, technologies);
  if (links.childElementCount) card.appendChild(links);
  return card;
}

async function loadProjects() {
  try {
    const response = await fetch("/api/projects");
    if (!response.ok) throw new Error("Could not load projects.");
    const projects = await response.json();
    projectsGrid.replaceChildren();

    if (!projects.length) {
      const empty = document.createElement("p");
      empty.className = "empty-text";
      empty.textContent = "Projects will appear here soon.";
      projectsGrid.appendChild(empty);
      return;
    }

    projects.forEach((project) => projectsGrid.appendChild(renderProject(project)));
  } catch (error) {
    projectsGrid.replaceChildren();
    const fallback = document.createElement("p");
    fallback.className = "empty-text";
    fallback.textContent = "Projects are temporarily unavailable. Please try again later.";
    projectsGrid.appendChild(fallback);
    projectsNote.textContent = "Make sure the server is running and MongoDB is connected.";
  }
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.classList.remove("error");

  const submitButton = contactForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";

  const formData = new FormData(contactForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Unable to send your message.");
    formStatus.textContent = result.message;
    contactForm.reset();
  } catch (error) {
    formStatus.textContent = error.message || "Something went wrong. Please try again.";
    formStatus.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send message <span>↗</span>';
  }
});

loadProjects();
