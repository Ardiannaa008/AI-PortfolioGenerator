(() => {
  const qs = (s) => document.querySelector(s);
  const qsa = (s) => Array.from(document.querySelectorAll(s));
  const STORAGE_KEY = "ocp_state_v1";

  // Steps
  const step1 = qs("#step-1");
  const step2 = qs("#step-2");
  const step3 = qs("#step-3");
  const dots = qsa(".dot");

  // Buttons
  const toTemplates = qs("#to-templates");
  const backToInfo = qs("#back-to-info");
  const toCustomize = qs("#to-customize");

  const editInfoBtn = qs("#edit-info");
  const switchTemplateBtn = qs("#switch-template");
  const resetBtn = qs("#reset-portfolio");
  const openPortfolioBtn = qs("#open-portfolio");

  // Step1 inputs
  const fullName = qs("#fullName");
  const role = qs("#role");
  const bio = qs("#bio");
  const skills = qs("#skills");
  const projectsList = qs("#projects-list");
  const addProjectBtn = qs("#add-project");

  // Step2 templates
  const templateCards = qsa(".template-card");

  // Step3 style controls
  const primaryColor = qs("#primaryColor");
  const bgColor = qs("#bgColor");
  const textColor = qs("#textColor");
  const mutedColor = qs("#mutedColor");
  const fontSelect = qs("#fontSelect");
  const layoutWidth = qs("#layoutWidth");
  const heroStyle = qs("#heroStyle");
  const spacing = qs("#spacing");
  const cardStyle = qs("#cardStyle");

  // Step3 contact controls
  const contactEmail = qs("#contactEmail");
  const contactPhone = qs("#contactPhone");
  const contactLinkedin = qs("#contactLinkedin");
  const contactGithub = qs("#contactGithub");
  const contactLocation = qs("#contactLocation");

  // Step3 project manager
  const addProjectBtn3 = qs("#add-project-3");
  const projectsEditor3 = qs("#projects-editor-3");

  // Preview
  const livePreview = qs("#live-preview");

  let state = {
    info: {
      fullName: "",
      role: "",
      bio: "",
      skills: [],
      projects: [],
      contact: { email: "hello@example.com", phone: "", linkedin: "", github: "", location: "" }
    },
    template: "",
    styles: {
      primary: "#4f46e5",
      bg: "#ffffff",
      text: "#0f172a",
      muted: "#667085",
      font: "Inter, sans-serif",
      layout: "normal",
      hero: "gradient",
      spacing: "normal",
      cardStyle: "rounded"
    }
  };

  const TEMPLATE_DEFAULTS = {
  minimal: {
    primary: "#4f46e5",
    bg: "#ffffff",
    text: "#0f172a",
    muted: "#667085",
    font: "Inter, sans-serif"
  },
  dark: {
    primary: "#7c3aed",
    bg: "#050a14",
    text: "#e6eef8",
    muted: "#94a3b8",
    font: "Inter, sans-serif"
  },
  creative: {
    primary: "#ff4d9d",
    bg: "#ffffff",
    text: "#06142b",
    muted: "#51607a",
    font: "Montserrat, sans-serif"
  }
};


function applyTemplateDefaults(templateName) {
  const d = TEMPLATE_DEFAULTS[templateName];
  if (!d) return;

  // Reset ONLY theme colors (keep spacing/card/layout/hero choice if you want)
  state.styles.primary = d.primary;
  state.styles.bg = d.bg;
  state.styles.text = d.text;
  state.styles.muted = d.muted;

  // Optional: reset font to template default too
  state.styles.font = d.font;

  // reflect into UI controls
  applyStateToStyleControls();

  save();
  renderPreview();
}


  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state = JSON.parse(raw);
    } catch (e) {
      console.warn(e);
    }

    // normalize old states
    state.info ||= {};
    state.info.skills ||= [];
    state.info.projects ||= [];
    state.info.contact ||= { email: "hello@example.com", phone: "", linkedin: "", github: "", location: "" };

    state.styles ||= {};
    state.styles.primary ||= "#4f46e5";
    state.styles.bg ||= "#ffffff";
    state.styles.text ||= "#0f172a";
    state.styles.muted ||= "#667085";
    state.styles.font ||= "Inter, sans-serif";
    state.styles.layout ||= "normal";
    state.styles.hero ||= "gradient";
    state.styles.spacing ||= "normal";
    state.styles.cardStyle ||= "rounded";

    state.template ||= "";
  }

  function setStep(n) {
    step1.classList.toggle("hidden", n !== 1);
    step2.classList.toggle("hidden", n !== 2);
    step3.classList.toggle("hidden", n !== 3);
    dots.forEach((d, i) => d.classList.toggle("active", i === n - 1));
  }

  function escapeHtml(s = "") {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function normalizeUrl(url) {
    const u = (url || "").trim();
    if (!u) return "";
    if (/^(https?:\/\/|mailto:|\/)/i.test(u)) return u;
    return "https://" + u;
  }

  // Step 1 project UI
  function addProjectUI(data = { title: "", desc: "", url: "" }) {
    const wrap = document.createElement("div");
    wrap.className = "proj";
    wrap.innerHTML = `
      <div class="row" style="display:flex;gap:10px;align-items:flex-end">
        <label style="margin:0;flex:1">
          Title
          <input class="p-title" type="text" placeholder="Project title" value="${escapeHtml(data.title)}">
        </label>
        <button type="button" class="btn danger remove">Remove</button>
      </div>

      <label style="margin:10px 0 0">
        Description
        <textarea class="p-desc" rows="2" placeholder="Short description">${escapeHtml(data.desc)}</textarea>
      </label>

      <label style="margin:10px 0 0">
        Project Link (URL)
        <input class="p-url" type="text" placeholder="https://github.com/username/project" value="${escapeHtml(data.url)}">
      </label>
    `;
    wrap.querySelector(".remove").addEventListener("click", () => wrap.remove());
    projectsList.appendChild(wrap);
  }

  function collectProjectsFromStep1() {
    return Array.from(projectsList.querySelectorAll(".proj"))
      .map((node) => ({
        title: node.querySelector(".p-title").value.trim(),
        desc: node.querySelector(".p-desc").value.trim(),
        url: normalizeUrl(node.querySelector(".p-url").value)
      }))
      .filter((p) => p.title.length > 0);
  }

  function collectInfoFromForm() {
    state.info.fullName = fullName.value.trim();
    state.info.role = role.value.trim();
    state.info.bio = bio.value.trim();
    state.info.skills = skills.value.split(",").map((s) => s.trim()).filter(Boolean);
    state.info.projects = collectProjectsFromStep1();
  }

  function populateFormFromState() {
    fullName.value = state.info.fullName || "";
    role.value = state.info.role || "";
    bio.value = state.info.bio || "";
    skills.value = (state.info.skills || []).join(", ");
    projectsList.innerHTML = "";
    (state.info.projects || []).forEach((p) => addProjectUI(p));
  }

  function applyStateToStyleControls() {
    primaryColor.value = state.styles.primary;
    bgColor.value = state.styles.bg;
    textColor.value = state.styles.text;
    mutedColor.value = state.styles.muted;
    fontSelect.value = state.styles.font;
    layoutWidth.value = state.styles.layout;
    heroStyle.value = state.styles.hero;
    spacing.value = state.styles.spacing;
    cardStyle.value = state.styles.cardStyle;
  }

  function collectStylesFromControls() {
    state.styles.primary = primaryColor.value;
    state.styles.bg = bgColor.value;
    state.styles.text = textColor.value;
    state.styles.muted = mutedColor.value;
    state.styles.font = fontSelect.value;
    state.styles.layout = layoutWidth.value;
    state.styles.hero = heroStyle.value;
    state.styles.spacing = spacing.value;
    state.styles.cardStyle = cardStyle.value;
  }

  function applyContactToControls() {
    const c = state.info.contact || {};
    contactEmail.value = c.email || "hello@example.com";
    contactPhone.value = c.phone || "";
    contactLinkedin.value = c.linkedin || "";
    contactGithub.value = c.github || "";
    contactLocation.value = c.location || "";
  }

  function collectContactFromControls() {
    state.info.contact ||= {};
    state.info.contact.email = (contactEmail.value.trim() || "hello@example.com");
    state.info.contact.phone = contactPhone.value.trim();
    state.info.contact.linkedin = normalizeUrl(contactLinkedin.value);
    state.info.contact.github = normalizeUrl(contactGithub.value);
    state.info.contact.location = contactLocation.value.trim();
  }

  // Step3 projects editor
  function renderProjectsEditor3() {
    projectsEditor3.innerHTML = "";

    (state.info.projects || []).forEach((p, idx) => {
      const row = document.createElement("div");
      row.className = "proj";
      row.innerHTML = `
        <label style="margin:0">Title
          <input type="text" class="e-title" value="${escapeHtml(p.title)}">
        </label>

        <label style="margin:10px 0 0">Description
          <textarea rows="2" class="e-desc">${escapeHtml(p.desc || "")}</textarea>
        </label>

        <label style="margin:10px 0 0">Link
          <input type="text" class="e-url" value="${escapeHtml(p.url || "")}" placeholder="https://...">
        </label>

        <div class="form-actions" style="margin-top:10px">
          <button type="button" class="btn danger e-remove">Remove</button>
        </div>
      `;

      const t = row.querySelector(".e-title");
      const d = row.querySelector(".e-desc");
      const u = row.querySelector(".e-url");

      const sync = () => {
        state.info.projects[idx].title = t.value.trim();
        state.info.projects[idx].desc = d.value.trim();
        state.info.projects[idx].url = normalizeUrl(u.value);
        save();
        populateFormFromState(); // keep step1 in sync
        renderPreview();
      };

      t.addEventListener("input", sync);
      d.addEventListener("input", sync);
      u.addEventListener("input", sync);

      row.querySelector(".e-remove").addEventListener("click", () => {
        state.info.projects.splice(idx, 1);
        save();
        populateFormFromState();
        renderProjectsEditor3();
        renderPreview();
      });

      projectsEditor3.appendChild(row);
    });
  }

  function addProjectFromStep3() {
    state.info.projects ||= [];
    state.info.projects.push({ title: "New Project", desc: "", url: "" });
    save();
    populateFormFromState();
    renderProjectsEditor3();
    renderPreview();
  }

 function renderPreview() {
  const s = state;

  const template = s.template || "minimal";
  const spClass = s.styles.spacing === "compact" ? "compact" : "normal";
  const cardCls = s.styles.cardStyle === "sharp" ? "sharp" : "rounded";
  const layout = s.styles.layout || "normal"; // (your portfolio.css doesn't use this yet, ok)
  const hero = s.styles.hero || "gradient";   // (your portfolio.css hero is always gradient, ok)

  livePreview.className = `portfolio-root portfolio ${template} ${spClass} ${layout} ${cardCls}`;
  livePreview.style.setProperty("--p-primary", s.styles.primary);
  livePreview.style.setProperty("--p-bg", s.styles.bg);
  livePreview.style.setProperty("--p-text", s.styles.text);
  livePreview.style.setProperty("--p-muted", s.styles.muted);
  livePreview.style.setProperty("--p-font", s.styles.font);

  const c = s.info.contact || {};
  const email = c.email || "hello@example.com";
  const github = c.github || "";
  const linkedin = c.linkedin || "";

  const skillsHtml = (s.info.skills || [])
    .map((x) => `<span class="tag">${escapeHtml(x)}</span>`)
    .join("");

  const projectsHtml = (s.info.projects || []).map((p) => {
    const link = p.url
      ? `<a class="pbtn" href="${escapeHtml(p.url)}" target="_blank" rel="noopener">Visit ↗</a>`
      : `<span class="pbtn disabled">No link</span>`;

    return `
      <article class="card">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
          <h4 style="margin:0 0 6px">${escapeHtml(p.title)}</h4>
          ${link}
        </div>
        <p>${escapeHtml(p.desc || "")}</p>
      </article>
    `;
  }).join("");

  const ctas = [
    `<a class="pbtn" href="contact.html">Contact</a>`,
    github ? `<a class="pbtn" href="${escapeHtml(github)}" target="_blank" rel="noopener">GitHub ↗</a>` : "",
    linkedin ? `<a class="pbtn" href="${escapeHtml(linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ""
  ].filter(Boolean).join("");

  livePreview.innerHTML = `
    <div class="shell">
      <nav class="nav">
        <div class="brand">Portfolio</div>
        <div class="links">
          <a href="portfolio.html">Home</a>
          <a href="projects.html">Projects</a>
          <a href="contact.html">Contact</a>
        </div>
      </nav>

      <header class="hero">
        <h1>${escapeHtml(s.info.fullName || "Your Name")}</h1>
        <div class="role">${escapeHtml(s.info.role || "Your Role")}</div>
        <p class="bio">${escapeHtml(s.info.bio || "Add a short bio in the generator.")}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">${ctas}</div>
      </header>

      <section class="section">
        <h3>Skills</h3>
        <div class="tags">${skillsHtml || `<span style="color:var(--p-muted);font-weight:900">Add skills in Step 1.</span>`}</div>
      </section>

      <section class="section">
        <div class="sectionHead">
          <h3>Projects</h3>
          <span class="chip">${(s.info.projects || []).length} total</span>
        </div>
        <div class="grid">
          ${projectsHtml || `<div style="color:var(--p-muted);font-weight:900">Add projects in Step 1 or Step 3.</div>`}
        </div>
      </section>

      <section class="section">
        <h3>Contact</h3>
        <p>Email: <strong>${escapeHtml(email)}</strong></p>
      </section>
    </div>
  `;
}


  // ---- events ----
  addProjectBtn.addEventListener("click", () => addProjectUI());
  addProjectBtn3.addEventListener("click", addProjectFromStep3);

  toTemplates.addEventListener("click", () => {
    collectInfoFromForm();
    if (!state.info.fullName || !state.info.role) {
      alert("Please provide at least a Full Name and Role.");
      return;
    }
    save();
    setStep(2);
  });

  backToInfo.addEventListener("click", () => setStep(1));

  templateCards.forEach((btn) => {
  btn.addEventListener("click", () => {
    templateCards.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");

    const nextTemplate = btn.dataset.template;

    // If you pick a new template, reset colors to that template’s defaults
    const changed = state.template !== nextTemplate;
    state.template = nextTemplate;
    toCustomize.disabled = false;

    if (changed) applyTemplateDefaults(nextTemplate);
    else save();
  });
});



  toCustomize.addEventListener("click", () => {
    if (!state.template) return;
    setStep(3);
    applyStateToStyleControls();
    applyContactToControls();
    renderProjectsEditor3();
    renderPreview();
  });

  // style changes
  [primaryColor, bgColor, textColor, mutedColor, fontSelect, layoutWidth, heroStyle, spacing, cardStyle].forEach((el) => {
    el.addEventListener("input", () => {
      collectStylesFromControls();
      save();
      renderPreview();
    });
  });

  // contact changes
  [contactEmail, contactPhone, contactLinkedin, contactGithub, contactLocation].forEach((el) => {
    el.addEventListener("input", () => {
      collectContactFromControls();
      save();
      renderPreview();
    });
  });

  editInfoBtn.addEventListener("click", () => {
    populateFormFromState();
    setStep(1);
  });

  switchTemplateBtn.addEventListener("click", () => setStep(2));

  resetBtn.addEventListener("click", () => {
    if (!confirm("Reset all portfolio data?")) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  openPortfolioBtn.addEventListener("click", () => {
    collectInfoFromForm();
    collectStylesFromControls();
    collectContactFromControls();
    save();
    window.location.href = "portfolio.html";
  });

  // ---- init ----
  load();
  populateFormFromState();

  if (state.template) {
    const selected = templateCards.find((b) => b.dataset.template === state.template);
    if (selected) {
      selected.classList.add("selected");
      toCustomize.disabled = false;
    }
  }

  setStep(1);
})();
