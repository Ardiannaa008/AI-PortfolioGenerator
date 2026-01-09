(() => {
  const STORAGE_KEY = "ocp_state_v1";
  const root = document.getElementById("portfolio");
  const clearBtn = document.getElementById("clear");
  const page = document.body.dataset.page || "home";

  function escapeHtml(s = "") {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn("Failed to load state:", e);
      return null;
    }
  }

function applyTheme(styles = {}) {
  document.documentElement.style.setProperty("--p-primary", styles.primary || "#4f46e5");
  document.documentElement.style.setProperty("--p-bg", styles.bg || "#ffffff");
  document.documentElement.style.setProperty("--p-font", styles.font || "Inter, sans-serif");

  // ADD THESE:
  document.documentElement.style.setProperty("--p-text", styles.text || "#0f172a");
  document.documentElement.style.setProperty("--p-muted", styles.muted || "#667085");
}


  function navHtml() {
    return `
      <nav class="nav">
        <div class="brand">Portfolio</div>
        <div class="links">
          <a href="portfolio.html">Home</a>
          <a href="about.html">About</a>
          <a href="projects.html">Projects</a>
          <a href="contact.html">Contact</a>
        </div>
      </nav>
    `;
  }

  function setRootClasses(state) {
    const styles = state.styles || {};
    const template = state.template || "minimal";
    const spacingClass = styles.spacing === "compact" ? "compact" : "normal";
    const cardClass = styles.cardStyle === "sharp" ? "sharp" : "rounded";
    root.className = `portfolio ${template} ${spacingClass} ${cardClass}`;
  }

  function renderEmpty() {
    root.className = "portfolio minimal normal rounded";
    root.innerHTML = `
      <div class="shell">
        ${navHtml()}
        <header class="hero">
          <h1>No portfolio data yet</h1>
          <div class="role">Go back and generate it</div>
          <p class="bio">Open the generator, fill out the form, then click “Open Portfolio Page”.</p>
        </header>
      </div>
    `;
  }

  function projectCard(p) {
    const hasLink = !!(p.url && p.url.trim());
    const link = hasLink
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
  }

  function renderHome(state) {
    const info = state.info || {};
    const projects = info.projects || [];
    const skillsHtml = (info.skills || []).map(s => `<span class="tag">${escapeHtml(s)}</span>`).join("");

    root.innerHTML = `
      <div class="shell">
        ${navHtml()}

        <header class="hero">
          <h1>${escapeHtml(info.fullName || "Your Name")}</h1>
          <div class="role">${escapeHtml(info.role || "Your Role")}</div>
          <p class="bio">${escapeHtml(info.bio || "Add a short bio in the generator.")}</p>
        </header>

        <section class="section">
          <h3>Skills</h3>
          <div class="tags">
            ${skillsHtml || `<span style="color:var(--p-muted);font-weight:900">No skills yet.</span>`}
          </div>
        </section>

        <section class="section">
          <div class="sectionHead">
            <h3>Featured Projects</h3>
            <span class="chip">${projects.length} total</span>
          </div>
          <div class="grid">
            ${projects.slice(0, 3).map(projectCard).join("") ||
              `<div style="color:var(--p-muted);font-weight:900">No projects yet.</div>`}
          </div>
        </section>

        <section class="section">
          <h3>Contact</h3>
          <p>Go to the <a href="contact.html" style="font-weight:900;color:var(--p-primary);text-decoration:none">contact page</a> to reach out.</p>
        </section>
      </div>
    `;
  }

  function renderAbout(state) {
    const info = state.info || {};

    root.innerHTML = `
      <div class="shell">
        ${navHtml()}

        <header class="hero">
          <h1>About</h1>
          <div class="role">${escapeHtml(info.fullName || "")}</div>
          <p class="bio">${escapeHtml(info.bio || "Add your bio in Step 1.")}</p>
        </header>

        <section class="section">
          <h3>My Story</h3>
          <p>${escapeHtml(info.bio || "Write your bio in the generator to populate this section.")}</p>
        </section>
      </div>
    `;
  }

  function renderProjects(state) {
    const info = state.info || {};
    const projects = info.projects || [];

    root.innerHTML = `
      <div class="shell">
        ${navHtml()}

        <header class="hero">
          <h1>Projects</h1>
          <div class="role">${projects.length} total</div>
          <p class="bio">Each project includes a title, description, and a link.</p>
        </header>

        <section class="section">
          <div class="grid">
            ${projects.map(projectCard).join("") ||
              `<div style="color:var(--p-muted);font-weight:900">No projects yet. Add them in the generator.</div>`}
          </div>
        </section>
      </div>
    `;
  }

  function renderContact(state) {
  const info = state.info || {};
  const c = info.contact || {};
  const name = info.fullName || "Your Name";
  const email = c.email || "hello@example.com";
  const github = c.github || "";
  const linkedin = c.linkedin || "";
  const phone = c.phone || "";
  const location = c.location || "";

  root.innerHTML = `
    <div class="shell">
      ${navHtml()}

      <header class="hero">
        <h1>Contact</h1>
        <div class="role">${escapeHtml(name)}</div>
        <p class="bio">This form is UI-only (no backend). Use the email button below.</p>
      </header>

      <section class="section">
        <div class="contactGrid">
          <div class="contactCard">
            <h3 style="margin:0 0 10px">Send a message</h3>

            <form onsubmit="return false;">
              <div class="formGrid">
                <label>Name
                  <input type="text" placeholder="Your name">
                </label>

                <label>Email
                  <input type="text" placeholder="your@email.com">
                </label>

                <label style="grid-column:1/-1">Message
                  <textarea rows="5" placeholder="Write your message..."></textarea>
                </label>
              </div>

              <div class="sendRow">
                <button class="primaryBtn" type="button">Send (UI only)</button>
                <a class="ghostBtn" href="mailto:${escapeHtml(email)}" style="text-decoration:none;color:inherit;display:inline-flex;align-items:center">
                  Email me
                </a>
              </div>
            </form>
          </div>

          <div class="contactCard">
            <h3 style="margin:0 0 10px">Contact details</h3>

            <div style="display:grid;gap:10px;margin-top:10px">
              <div style="border:1px solid var(--p-border);border-radius:14px;padding:12px;background:rgba(255,255,255,.55)">
                <div style="font-weight:900">Email</div>
                <div style="color:var(--p-muted);font-weight:800">${escapeHtml(email)}</div>
              </div>

              ${phone ? `
              <div style="border:1px solid var(--p-border);border-radius:14px;padding:12px;background:rgba(255,255,255,.55)">
                <div style="font-weight:900">Phone</div>
                <div style="color:var(--p-muted);font-weight:800">${escapeHtml(phone)}</div>
              </div>` : ""}

              ${location ? `
              <div style="border:1px solid var(--p-border);border-radius:14px;padding:12px;background:rgba(255,255,255,.55)">
                <div style="font-weight:900">Location</div>
                <div style="color:var(--p-muted);font-weight:800">${escapeHtml(location)}</div>
              </div>` : ""}

              ${linkedin ? `
              <div style="border:1px solid var(--p-border);border-radius:14px;padding:12px;background:rgba(255,255,255,.55)">
                <div style="font-weight:900">LinkedIn</div>
                <div style="color:var(--p-muted);font-weight:800">${escapeHtml(linkedin)}</div>
              </div>` : ""}

              ${github ? `
              <div style="border:1px solid var(--p-border);border-radius:14px;padding:12px;background:rgba(255,255,255,.55)">
                <div style="font-weight:900">GitHub</div>
                <div style="color:var(--p-muted);font-weight:800">${escapeHtml(github)}</div>
              </div>` : ""}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}


  // Reset button (topbar)
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (!confirm("Reset portfolio data?")) return;
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    });
  }

  // ---- RUN ----
  const state = loadState();
  if (!state || !state.info || !state.info.fullName) {
    renderEmpty();
    return;
  }

  
  applyTheme(state.styles || {});
  setRootClasses(state);

  if (page === "about") renderAbout(state);
  else if (page === "projects") renderProjects(state);
  else if (page === "contact") renderContact(state);
  else renderHome(state);
})();
