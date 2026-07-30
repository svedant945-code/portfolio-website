const STORAGE_KEY = "portfolio-projects";
const ADMIN_PASSWORD = "admin123";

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

let projects = loadProjects();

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

function saveProjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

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
    card.innerHTML = `
      <img src="${project.image}" alt="${project.title}" loading="lazy" />
      <div class="project-body">
        <h3>${project.title}</h3>
        <p>${project.description}</p>
      </div>
    `;
    projectsGrid.appendChild(card);
  });
}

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

function resetForm() {
  if (projectForm) {
    projectForm.reset();
  }
  if (projectIdInput) {
    projectIdInput.value = "";
  }
}

function showAuthMessage(message, isError = false) {
  if (!adminMessage) {
    return;
  }

  adminMessage.textContent = message;
  adminMessage.classList.toggle("error", isError);
}

function authenticateAdmin(event) {
  if (event) {
    event.preventDefault();
  }

  const password = adminPasswordInput?.value.trim() || "";
  if (password === ADMIN_PASSWORD) {
    showAuthMessage("Access granted.");
    window.location.href = "dashboard.html";
    return;
  }

  showAuthMessage(
    "Incorrect password. Only the owner can access this dashboard.",
    true,
  );
}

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

function toggleTheme() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode",
  );
}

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

renderProjects();
renderAdminProjects();
renderPreviewGrid();
toggleTheme();

window.addEventListener("load", () => {
  renderPreviewGrid();
});
