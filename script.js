const STORAGE_KEY = "portfolio-projects";
const THEME_KEY = "portfolio-theme";
const ADMIN_SESSION_KEY = "portfolio-admin-session";
const DEMO_ADMIN_PASSWORD = "admin123";
const ANALYTICS_ENABLED = true;
const analyticsToken = "portfolio-mini-project-analytics";

const projectsGrid = document.getElementById("projectsGrid");
const themeToggle = document.getElementById("themeToggle");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminPasswordInput = document.getElementById("adminPassword");
const adminMessage = document.getElementById("adminMessage");
const projectForm = document.getElementById("projectForm");
const projectIdInput = document.getElementById("projectId");
const projectTitleInput = document.getElementById("projectTitle");
const projectDescriptionInput = document.getElementById("projectDescription");
const projectImageInput = document.getElementById("projectImage");
const resetFormButton = document.getElementById("resetForm");
const adminProjectList = document.getElementById("adminProjectList");
const previewGrid = document.getElementById("previewGrid");

const defaultProjects = [
  {
    id: 1,
    title: "Northstar Studio",
    description:
      "A polished brand website with immersive storytelling and a conversion-focused layout.",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    title: "Crest Finance",
    description:
      "A data-driven landing experience designed to simplify complex financial services.",
    image:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    title: "Lumen Health",
    description:
      "A modern healthcare platform interface with accessible components and clear messaging.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
  },
];

let projects = loadProjects();

function loadProjects() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultProjects.map((project) => ({ ...project }));

    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : defaultProjects.map((project) => ({ ...project }));
  } catch (error) {
    console.warn("Unable to load projects:", error);
    return defaultProjects.map((project) => ({ ...project }));
  }
}

function saveProjects(projectsToSave = projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projectsToSave));
  projects = projectsToSave;
}

function trackPageView() {
  if (!ANALYTICS_ENABLED) return;
  try {
    const visits = Number.parseInt(localStorage.getItem(analyticsToken) || "0", 10) + 1;
    localStorage.setItem(analyticsToken, String(visits));
  } catch (error) {
    console.warn("Unable to track page view:", error);
  }
}

function displayAnalytics() {
  const viewCountEl = document.getElementById("viewCount");
  if (!ANALYTICS_ENABLED || !viewCountEl) return;

  try {
    viewCountEl.textContent = localStorage.getItem(analyticsToken) || "0";
  } catch (error) {
    viewCountEl.textContent = "0";
  }
}

function isValidImageUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch (error) {
    return false;
  }
}

function renderProjects() {
  if (!projectsGrid) return;

  projectsGrid.replaceChildren();
  if (!projects.length) {
    const empty = document.createElement("p");
    empty.className = "lead";
    empty.textContent = "No projects to display yet.";
    projectsGrid.appendChild(empty);
    return;
  }

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const image = document.createElement("img");
    image.src = isValidImageUrl(project.image)
      ? project.image
      : "https://images.unsplash.com/photo-1488541659189-7587e4365743?auto=format&fit=crop&w=900&q=80";
    image.alt = project.title;
    image.loading = "lazy";

    const body = document.createElement("div");
    body.className = "project-body";
    const title = document.createElement("h3");
    title.textContent = project.title;
    const description = document.createElement("p");
    description.textContent = project.description;
    body.append(title, description);
    card.append(image, body);
    projectsGrid.appendChild(card);
  });
}

function renderPreviewGrid() {
  if (!previewGrid) return;

  previewGrid.replaceChildren();
  if (!projects.length) {
    const empty = document.createElement("p");
    empty.className = "lead";
    empty.textContent = "No projects to preview yet.";
    previewGrid.appendChild(empty);
    return;
  }

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "preview-card";
    const image = document.createElement("img");
    image.src = isValidImageUrl(project.image) ? project.image : "";
    image.alt = project.title;
    image.loading = "lazy";
    const body = document.createElement("div");
    body.className = "preview-card-body";
    const title = document.createElement("h4");
    title.textContent = project.title;
    const description = document.createElement("p");
    description.textContent = project.description;
    body.append(title, description);
    card.append(image, body);
    previewGrid.appendChild(card);
  });
}

function renderAdminProjects() {
  const projectCountEl = document.getElementById("projectCount");
  if (projectCountEl) projectCountEl.textContent = String(projects.length);
  if (!adminProjectList) return;

  adminProjectList.replaceChildren();
  if (!projects.length) {
    const empty = document.createElement("p");
    empty.className = "lead";
    empty.textContent = "No projects currently saved.";
    adminProjectList.appendChild(empty);
    return;
  }

  projects.forEach((project) => {
    const item = document.createElement("div");
    item.className = "admin-project-item";
    const title = document.createElement("strong");
    title.textContent = project.title;
    const actions = document.createElement("div");
    const edit = document.createElement("button");
    edit.type = "button";
    edit.dataset.action = "edit";
    edit.dataset.id = String(project.id);
    edit.textContent = "Edit";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "delete";
    remove.dataset.id = String(project.id);
    remove.textContent = "Delete";
    actions.append(edit, remove);
    item.append(title, actions);
    adminProjectList.appendChild(item);
  });
}

function resetForm() {
  if (projectForm) projectForm.reset();
  if (projectIdInput) projectIdInput.value = "";
}

function showAuthMessage(message, isError = false) {
  if (!adminMessage) return;
  adminMessage.textContent = message;
  adminMessage.classList.toggle("error", isError);
}

function authenticateAdmin(event) {
  if (event) event.preventDefault();

  const password = adminPasswordInput?.value.trim() || "";
  if (password !== DEMO_ADMIN_PASSWORD) {
    showAuthMessage("Incorrect password. Use admin123 for the demo.", true);
    adminPasswordInput?.focus();
    return;
  }

  sessionStorage.setItem(ADMIN_SESSION_KEY, "active");
  showAuthMessage("Access granted.");
  window.location.href = "dashboard.html";
}

function addOrUpdateProject(event) {
  event.preventDefault();
  if (!projectIdInput || !projectTitleInput || !projectDescriptionInput || !projectImageInput) return;

  const id = projectIdInput.value || String(Date.now());
  const title = projectTitleInput.value.trim();
  const description = projectDescriptionInput.value.trim();
  const image = projectImageInput.value.trim();

  if (!title || !description || !image) {
    window.alert("Please fill in all project fields.");
    return;
  }
  if (!isValidImageUrl(image)) {
    window.alert("Please enter a valid HTTP or HTTPS image URL.");
    return;
  }

  const numericId = Number(id);
  const existingIndex = projects.findIndex((project) => Number(project.id) === numericId);
  if (existingIndex >= 0) {
    projects[existingIndex] = { ...projects[existingIndex], title, description, image };
  } else {
    projects.unshift({ id: numericId, title, description, image });
  }

  saveProjects();
  renderProjects();
  renderAdminProjects();
  renderPreviewGrid();
  resetForm();
}

function handleAdminAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);
  if (action === "edit") {
    const project = projects.find((item) => Number(item.id) === id);
    if (!project) return;
    projectIdInput.value = String(project.id);
    projectTitleInput.value = project.title;
    projectDescriptionInput.value = project.description;
    projectImageInput.value = project.image;
    projectTitleInput.focus();
  }
  if (action === "delete") {
    if (!window.confirm("Delete this project from the portfolio?")) return;
    projects = projects.filter((project) => Number(project.id) !== id);
    saveProjects();
    renderProjects();
    renderAdminProjects();
    renderPreviewGrid();
  }
}

function exportProjects() {
  const blob = new Blob([JSON.stringify(projects, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "portfolio-projects-backup.json";
  link.click();
  URL.revokeObjectURL(url);
}

function importProjects(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported)) throw new Error("The file must contain a JSON array.");
      const valid = imported.every(
        (project) =>
          project &&
          typeof project.title === "string" &&
          typeof project.description === "string" &&
          isValidImageUrl(project.image),
      );
      if (!valid) throw new Error("Every project needs a title, description, and valid image URL.");

      saveProjects(imported);
      renderProjects();
      renderAdminProjects();
      renderPreviewGrid();
    } catch (error) {
      window.alert(error.message);
    }
  };
  reader.readAsText(file);
}

function setupAdminActions() {
  const adminToolbar = document.querySelector(".admin-toolbar");
  if (!adminToolbar) return;

  const actionsContainer = document.createElement("div");
  actionsContainer.className = "admin-toolbar-actions";

  const exportButton = document.createElement("button");
  exportButton.type = "button";
  exportButton.className = "button secondary";
  exportButton.textContent = "Export Projects";
  exportButton.addEventListener("click", exportProjects);

  const importButton = document.createElement("button");
  importButton.type = "button";
  importButton.className = "button secondary";
  importButton.textContent = "Import Projects";
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".json";
  fileInput.hidden = true;
  fileInput.addEventListener("change", importProjects);
  importButton.addEventListener("click", () => fileInput.click());

  actionsContainer.append(exportButton, importButton, fileInput);
  adminToolbar.appendChild(actionsContainer);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  if (themeToggle) {
    themeToggle.textContent = isDark ? "☀️" : "🌙";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }
}

function toggleTheme() {
  const isDark = !document.body.classList.contains("dark");
  const theme = isDark ? "dark" : "light";
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
}

function gateDashboard() {
  if (
    document.body.dataset.page === "dashboard" &&
    sessionStorage.getItem(ADMIN_SESSION_KEY) !== "active"
  ) {
    window.location.replace("admin.html");
  }
}

if (adminLoginForm) adminLoginForm.addEventListener("submit", authenticateAdmin);
if (projectForm) projectForm.addEventListener("submit", addOrUpdateProject);
if (resetFormButton) resetFormButton.addEventListener("click", resetForm);
if (adminProjectList) adminProjectList.addEventListener("click", handleAdminAction);
if (themeToggle) themeToggle.addEventListener("click", toggleTheme);

document.addEventListener("DOMContentLoaded", () => {
  gateDashboard();
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  renderProjects();
  renderAdminProjects();
  renderPreviewGrid();
  displayAnalytics();
  setupAdminActions();
  trackPageView();
});
