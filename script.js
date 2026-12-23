const STORAGE_KEY = "portfolio-projects";
const ADMIN_PASSWORD = "admin123"; // <-- Change this password if you deploy. Keep it secret!
const PROJECTS_KEY = "portfolio-projects-v2"; // version key for future-proofing

// Configurable analytics - simple page view counter
const ANALYTICS_ENABLED = true;
const analyticsToken = "portfolio-mini-project-analytics";

// DOM Elements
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

// Analytics helper
function trackPageView() {
  if (!ANALYTICS_ENABLED) return;
  try {
    // Simple localStorage analytics - counts unique visits
    let visits = parseInt(localStorage.getItem(analyticsToken) || "0");
    visits++;
    localStorage.setItem(analyticsToken, visits.toString());
    // In a real deployment, you'd send this to an analytics service
    console.log(`Portfolio visit #${visits} tracked`);
  } catch (e) {
    // localStorage full or unavailable - silently fail
  }
}

// Load projects from localStorage
function loadProjects() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [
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
    }

    return JSON.parse(stored);
  } catch (error) {
    console.warn("Unable to load projects:", error);
    return [];
  }
}

// Save projects to localStorage
function saveProjects(projectsToSave) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projectsToSave || projects));
}

// Export projects as JSON file
function exportProjects() {
  const projects = loadProjects();
  const data = JSON.stringify(projects, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "portfolio-projects-backup.json";
  a.click();
  URL.revokeObjectURL(url);
  showAuthMessage("Projects exported successfully!", false);
}

// Import projects from JSON file
function importProjects(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const imported = JSON.parse(e.target.result);
      // Basic validation - must be an array
      if (!Array.isArray(imported)) {
        showAuthMessage("Invalid projects file: must contain a JSON array.", true);
        return;
      }

      // Validate each project has required fields
      const valid = imported.every(
        (p) => p && p.title && p.description && p.image,
      );
      if (!valid) {
        showAuthMessage(
          "Invalid projects file: each project needs title, description, and image.",
          true,
        );
        return;
      }

      saveProjects(imported);
      renderProjects();
      renderAdminProjects();
      renderPreviewGrid();
      showAuthMessage("Projects imported successfully!", false);
    } catch (error) {
      showAuthMessage("Error parsing projects file: " + error.message, true);
    }
  };
  reader.readAsText(file);
}

// Validate image URL
function isValidImageUrl(url) {
  if (!url) return false;
  try {
    new URL(url); // basic URL validation
    const validExtensions = [/.jpg$/i, /.jpeg$/i, /.png$/i, /.gif$/i, /.svg$/i, /.webp$/i];
    return validExtensions.some((re) => re.test(url));
  } catch (e) {
    return false;
  }
}

// Render projects
function renderProjects() {
  if (!projectsGrid) {
    return;
  }

  projectsGrid.innerHTML = "";

  if (!projects.length) {
    projectsGrid.innerHTML = '<p class="lead">No projects to display yet.</p>';
    return;
  }

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    // Validate image, use placeholder if invalid
    const safeImage = isValidImageUrl(project.image)
      ? project.image
      : "https://images.unsplash.com/photo-1488541659189-7587e4365743?auto=format&fit=crop&w=900&q=80";

    card.innerHTML = `
      <img src="${safeImage}" alt="${project.title}" loading="lazy" />
      <div class="project-body">
        <h3>${project.title}</h3>
        <p>${project.description}</p>
      </div>
    `;
    projectsGrid.appendChild(card);
  });
}

// Render preview grid
function renderPreviewGrid() {
  if (!previewGrid) return;

  previewGrid.innerHTML = "";

  if (!projects.length) {
    previewGrid.innerHTML = '<p class="lead">No projects to preview yet.</p>';
    return;
  }

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "preview-card";
    card.innerHTML = `
      <img src="${project.image}" alt="${project.title}" loading="lazy" />
      <div class="preview-card-body">
        <h4>${project.title}</h4>
        <p>${project.description}</p>
      </div>
    `;
    previewGrid.appendChild(card);
  });
}

// Render admin projects
function renderAdminProjects() {
  const projectCountEl = document.getElementById("projectCount");
  if (projectCountEl) {
    projectCountEl.textContent = projects.length;
  }

  if (!adminProjectList) {
    return;
  }

  adminProjectList.innerHTML = "";

  if (!projects.length) {
    adminProjectList.innerHTML =
      '<p class="lead">No projects currently saved.</p>';
    return;
  }

  projects.forEach((project) => {
    const item = document.createElement("div");
    item.className = "admin-project-item";
    item.innerHTML = `
      <strong>${project.title}</strong>
      <div>
        <button type="button" data-action="edit" data-id="${project.id}">Edit</button>
        <button type="button" data-action="delete" data-id="${project.id}">Delete</button>
      </div>
    `;
    adminProjectList.appendChild(item);
  });
}

// Reset form fields
function resetForm() {
  if (projectForm) {
    projectForm.reset();
  }
  if (projectIdInput) {
    projectIdInput.value = "";
  }
}

// Show auth message
function showAuthMessage(message, isError = false) {
  if (!adminMessage) {
    return;
  }

  adminMessage.textContent = message;
  adminMessage.classList.toggle("error", isError);
}

// Authenticate admin
function authenticateAdmin(event) {
  if (event) {
    event.preventDefault();
  }

  const password = adminPasswordInput?.value.trim() || "";
  if (password === ADMIN_PASSWORD) {
    showAuthMessage("Access granted.");
    trackPageView(); // track admin login as a "page view"
    window.location.href = "dashboard.html";
    return;
  }

  showAuthMessage(
    "Incorrect password. Only the owner can access this dashboard.",
    true,
  );
}

// Add or update project
function addOrUpdateProject(event) {
  event.preventDefault();

  if (
    !projectIdInput ||
    !projectTitleInput ||
    !projectDescriptionInput ||
    !projectImageInput
  ) {
    return;
  }

  const id = projectIdInput.value || Date.now().toString();
  const title = projectTitleInput.value.trim();
  const description = projectDescriptionInput.value.trim();
  const image = projectImageInput.value.trim();

  if (!title || !description || !image) {
    window.alert("Please fill in all project fields.");
    return;
  }

  // Validate image URL
  if (!isValidImageUrl(image)) {
    window.alert("Please enter a valid image URL (ending in .jpg, .png, .webp, etc.).");
    return;
  }

  const existingIndex = projects.findIndex(
    (project) => project.id === Number(id),
  );

  if (existingIndex >= 0) {
    projects[existingIndex] = {
      ...projects[existingIndex],
      title,
      description,
      image,
    };
  } else {
    projects.unshift({ id: Number(id), title, description, image });
  }

  saveProjects();
  renderProjects();
  renderAdminProjects();
  renderPreviewGrid();
  resetForm();
}

// Handle admin actions (edit/delete)
function handleAdminAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  event.preventDefault();
  const action = button.getAttribute("data-action");
  const id = Number(button.getAttribute("data-id"));

  if (action === "edit") {
    const project = projects.find((item) => item.id === id);
    if (!project) return;
    projectIdInput.value = project.id;
    projectTitleInput.value = project.title;
    projectDescriptionInput.value = project.description;
    projectImageInput.value = project.image;
    projectTitleInput.focus();
    return;
  }

  if (action === "delete") {
    const confirmed = window.confirm("Delete this project from the portfolio?");
    if (!confirmed) return;
    projects = projects.filter((project) => project.id !== id);
    saveProjects();
    renderProjects();
    renderAdminProjects();
    renderPreviewGrid();
  }
}

// Toggle theme
function toggleTheme() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode",
  }
)

// Event listeners
if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", authenticateAdmin);
}

if (projectForm) {
  projectForm.addEventListener("submit", addOrUpdateProject);
}

if (resetFormButton) {
  resetFormButton.addEventListener("click", resetForm);
}

if (adminProjectList) {
  adminProjectList.addEventListener("click", handleAdminAction);
}

if (themeToggle) {
  themeToggle.addEventListener("click", toggleTheme);
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  renderAdminProjects();
  renderPreviewGrid();
  toggleTheme();

  // Display analytics on dashboard
  displayAnalytics();

  // Add export/import buttons to admin dashboard
  setupAdminActions();
});

/**
 * Display analytics count on dashboard
 */
function displayAnalytics() {
  if (!ANALYTICS_ENABLED) return;
  try {
    const visits = parseInt(localStorage.getItem(analyticsToken) || "0");
    const viewCountEl = document.getElementById("viewCount");
    if (viewCountEl) {
      viewCountEl.textContent = visits;
    }
  } catch (e) {
    // silently fail
  }
}

/**
 * Add Export/Import buttons to the admin dashboard toolbar
 */
function setupAdminActions() {
  // Only run on dashboard/admin pages
  const adminToolbar = document.querySelector(".admin-toolbar");
  if (!adminToolbar) return;

  // Create actions container
  const actionsContainer = document.createElement("div");
  actionsContainer.className = "admin-toolbar-actions";
  actionsContainer.style.display = "flex";
  actionsContainer.style.gap = "0.6rem";
  actionsContainer.style.flexWrap = "wrap";
  actionsContainer.style.alignItems = "center";

  // Export button
  const exportBtn = document.createElement("button");
  exportBtn.className = "button secondary";
  exportBtn.style.marginRight = "0.5rem";
  exportBtn.innerHTML = '<i>Export</i> Projects';
  exportBtn.title = "Download projects JSON";
  exportBtn.addEventListener("click", exportProjects);

  // Import button + hidden file input
  const importBtn = document.createElement("button");
  importBtn.className = "button secondary";
  importBtn.innerHTML = '<i>Import</i> Projects';
  importBtn.title = "Upload projects JSON";
  
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".json";
  fileInput.style.display = "none";
  fileInput.addEventListener("change", importProjects);

  importBtn.addEventListener("click", () => fileInput.click());

  // Append to toolbar
  actionsContainer.appendChild(exportBtn);
  actionsContainer.appendChild(importBtn);
  adminToolbar.appendChild(actionsContainer);
  
  // Track the export/import as analytics
  if (ANALYTICS_ENABLED) {
    console.log("Admin export/import action available");
  }
}

// Track initial load
trackPageView();