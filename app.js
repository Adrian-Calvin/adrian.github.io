/* ==========================================================================
   Personal Portfolio — Read-Only Production Engine
   Zero dependencies — works over HTTP or direct file:// open
   ========================================================================== */

(function () {
  "use strict";

  const THEME_KEY = "portfolio_theme";

  const ACCENT_PRESETS = {
    cobalt: { label: "Cobalt", light: "#1d4ed8", dark: "#60a5fa" },
    emerald: { label: "Emerald", light: "#047857", dark: "#34d399" },
    violet: { label: "Violet", light: "#6d28d9", dark: "#a78bfa" },
    white: { label: "White", light: "#18181b", dark: "#f8fafc" },
    rose: { label: "Rose", light: "#be123c", dark: "#fb7185" },
    red: { label: "Red", light: "#dc2626", dark: "#f87171" },
    slate: { label: "Slate", light: "#334155", dark: "#94a3b8" }
  };

  const state = window.DEFAULT_PORTFOLIO;
  let activeCategory = "All";
  let projectSearchQuery = "";
  let currentModalProjectId = null;
  let lastFocusedElement = null;
  let toastTimer = null;
  let cmdSelectedIndex = 0;
  let currentCmdItems = [];

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function safeUrl(url) {
    const trimmed = String(url ?? "").trim();
    if (!trimmed) return "";
    if (/^(https?:|mailto:|#)/i.test(trimmed)) return trimmed;
    return "https://" + trimmed;
  }

  function safeHexColor(val, fallback) {
    return /^#[0-9a-f]{6}$/i.test(String(val || "").trim()) ? String(val).trim() : fallback;
  }

  function computeInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "P";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value ?? "";
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
  }

  /* ------------------------------------------------------------------------
     Appearance & Theme Engine
     ------------------------------------------------------------------------ */
  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function getResolvedAccent() {
    const a = state.appearance || {};
    const theme = getCurrentTheme();
    if (a.accentPreset === "custom") {
      return safeHexColor(a.customAccent, ACCENT_PRESETS.cobalt[theme]);
    }
    const preset = ACCENT_PRESETS[a.accentPreset] || ACCENT_PRESETS.cobalt;
    return preset[theme];
  }

  function applyAppearance() {
    const a = state.appearance || {};
    const root = document.documentElement;
    root.setAttribute("data-typography", a.typography || "editorial");
    root.setAttribute("data-radius", a.radiusStyle || "rounded");
    root.setAttribute("data-ambient", a.ambientEffects === false ? "off" : "on");
    root.style.setProperty("--accent", getResolvedAccent());

    const statusPill = document.getElementById("hero-status-pill");
    if (statusPill) statusPill.hidden = a.showAvailability === false;

    const photoSrc = String(state.profile?.photo || "").trim();
    const hasPhoto = Boolean(photoSrc) && a.showPhoto !== false;
    const photoWrap = document.getElementById("hero-photo-wrap");
    const heroGrid = document.querySelector(".hero-grid");
    if (photoWrap) photoWrap.hidden = !hasPhoto;
    if (heroGrid) heroGrid.classList.toggle("no-photo", !hasPhoto);

    const certsEl = document.getElementById("certifications-section");
    if (certsEl) {
      const hasCerts = Array.isArray(state.certifications) && state.certifications.length > 0;
      certsEl.hidden = a.showCertifications === false || !hasCerts;
    }

    const layout = a.projectLayout === "list" ? "list" : "grid";
    document.getElementById("projects-grid")?.classList.toggle("is-list", layout === "list");
    const gridBtn = document.getElementById("layout-grid-btn");
    const listBtn = document.getElementById("layout-list-btn");
    if (gridBtn) {
      gridBtn.classList.toggle("is-active", layout === "grid");
      gridBtn.setAttribute("aria-pressed", String(layout === "grid"));
    }
    if (listBtn) {
      listBtn.classList.toggle("is-active", layout === "list");
      listBtn.setAttribute("aria-pressed", String(layout === "list"));
    }
  }

  /* ------------------------------------------------------------------------
     Project Visuals
     ------------------------------------------------------------------------ */
  const ARTWORK_PALETTES = {
    cobalt: { bg1: "#eef2ff", bg2: "#dbeafe", accent: "#1d4ed8", accent2: "#60a5fa", ink: "#1e293b" },
    emerald: { bg1: "#ecfdf5", bg2: "#d1fae5", accent: "#047857", accent2: "#34d399", ink: "#064e3b" },
    white: { bg1: "#ffffff", bg2: "#f8fafc", accent: "#1e293b", accent2: "#64748b", ink: "#0f172a" },
    slate: { bg1: "#f1f5f9", bg2: "#e2e8f0", accent: "#334155", accent2: "#64748b", ink: "#0f172a" },
    rose: { bg1: "#fff1f2", bg2: "#ffe4e6", accent: "#be123c", accent2: "#fb7185", ink: "#4c0519" }
  };

  function getProjectArtwork(project, idx) {
    const palette = ARTWORK_PALETTES[project.theme] || ARTWORK_PALETTES.cobalt;
    const gradId = `pg-${escapeHtml(project.id || idx)}-${idx}`;
    return `
      <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(project.title)} preview">
        <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${palette.bg1}"/><stop offset="100%" stop-color="${palette.bg2}"/></linearGradient></defs>
        <rect width="640" height="400" fill="url(#${gradId})"/>
        <rect x="52" y="48" width="536" height="304" rx="18" fill="#ffffff" stroke="${palette.accent}" stroke-opacity="0.16"/>
        <rect x="80" y="84" width="180" height="14" rx="7" fill="${palette.ink}" fill-opacity="0.72"/>
        <rect x="80" y="136" width="480" height="10" rx="5" fill="${palette.ink}" fill-opacity="0.1"/>
        <rect x="80" y="162" width="380" height="10" rx="5" fill="${palette.ink}" fill-opacity="0.08"/>
        <rect x="80" y="188" width="420" height="10" rx="5" fill="${palette.accent}" fill-opacity="0.45"/>
      </svg>`;
  }

  function getProjectVisual(project, idx) {
    const imgPath = String(project.image || "").trim();
    if (imgPath) {
      return `<img src="${escapeHtml(imgPath)}" alt="${escapeHtml(project.title)} preview" loading="lazy" />`;
    }
    return getProjectArtwork(project, idx);
  }

  /* ------------------------------------------------------------------------
     Rendering Functions
     ------------------------------------------------------------------------ */
  function renderProfile() {
    const p = state.profile;
    const initials = p.initials?.trim() || computeInitials(p.name);

    document.title = `${p.name} — ${p.role}`;
    setText("brand-mark", initials);
    setText("brand-name", p.name);
    setText("hero-availability", p.availability);
    setText("hero-name", p.name);
    setText("hero-role", p.role);
    setText("hero-summary", p.summary);
    setText("hero-location", p.location);
    setText("hero-focus", p.focus);
    setText("hero-years", p.years);

    const chipsEl = document.getElementById("hero-focus-chips");
    if (chipsEl) {
      const chips = Array.isArray(p.focusChips) ? p.focusChips.filter(Boolean) : [];
      chipsEl.innerHTML = chips
        .map((chip) => `<span class="focus-chip"><span class="focus-chip-dot" aria-hidden="true"></span>${escapeHtml(chip)}</span>`)
        .join("");
    }

    const emailLink = document.getElementById("contact-email-link");
    if (emailLink) {
      emailLink.textContent = p.email;
      emailLink.href = `mailto:${encodeURIComponent(p.email).replaceAll("%40", "@")}`;
    }

    const photoImg = document.getElementById("hero-photo-img");
    const brandMark = document.getElementById("brand-mark");
    const brandAvatar = document.getElementById("brand-avatar");
    const photoSrc = String(p.photo || "").trim();
    if (photoImg) {
      if (photoSrc) {
        photoImg.src = photoSrc;
        photoImg.alt = `${p.name || "Profile"} photograph`;
        photoImg.hidden = false;
      } else {
        photoImg.removeAttribute("src");
        photoImg.hidden = true;
      }
    }
    if (brandMark && brandAvatar) {
      if (photoSrc) {
        brandAvatar.src = photoSrc;
        brandAvatar.hidden = false;
        brandMark.hidden = true;
      } else {
        brandAvatar.removeAttribute("src");
        brandAvatar.hidden = true;
        brandMark.hidden = false;
      }
    }

    const socialsEl = document.getElementById("social-links");
    if (socialsEl) {
      const socials = Array.isArray(p.socials) ? p.socials : [];
      socialsEl.innerHTML = socials
        .filter((s) => s.label && s.url)
        .map(
          (s) => `
          <a class="social-link" href="${escapeHtml(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">
            <span>${escapeHtml(s.label)}</span>
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
          </a>`
        )
        .join("");
    }

    setText("footer-copy", `© ${new Date().getFullYear()} ${p.name}.`);
    applyAppearance();
  }

  function getFilteredProjects() {
    const q = projectSearchQuery.trim().toLowerCase();
    return state.projects.filter((p) => {
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [p.title, p.category, p.summary, p.role, p.outcome, ...(p.tags || [])].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderProjectFilters() {
    const filtersEl = document.getElementById("project-filters");
    if (!filtersEl) return;

    const categories = ["All", ...new Set(state.projects.map((p) => p.category).filter(Boolean))];
    if (!categories.includes(activeCategory)) activeCategory = "All";

    filtersEl.innerHTML = categories
      .map((cat) => {
        const count = cat === "All" ? state.projects.length : state.projects.filter((p) => p.category === cat).length;
        return `
        <button
          type="button"
          class="filter-tab"
          role="tab"
          aria-selected="${cat === activeCategory ? "true" : "false"}"
          data-category="${escapeHtml(cat)}"
        >${escapeHtml(cat)} <span style="opacity:0.7;">(${count})</span></button>`;
      })
      .join("");

    filtersEl.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category;
        renderProjectFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    const list = getFilteredProjects();
    setText("projects-count-label", `${list.length} of ${state.projects.length} shown`);

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">No projects match your search/filter. Try clearing the search box.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((project, visualIdx) => {
        const globalIdx = state.projects.findIndex((p) => p.id === project.id);
        const tags = (project.tags || []).slice(0, 4);
        return `
          <button
            type="button"
            class="project-card"
            data-project-id="${escapeHtml(project.id)}"
            style="animation-delay:${Math.min(visualIdx * 55, 280)}ms"
            aria-label="Open case study for ${escapeHtml(project.title)}"
          >
            <div class="project-preview">${getProjectVisual(project, globalIdx >= 0 ? globalIdx : 0)}</div>
            <div class="project-body">
              <div class="project-meta-row">
                <span class="badge">${escapeHtml(project.category || "Project")}</span>
                <span class="mono-label">${escapeHtml(project.year || "")}</span>
              </div>
              <div class="project-title-row">
                <h3 class="project-title">${escapeHtml(project.title)}</h3>
                <svg class="icon project-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
              </div>
              <p class="project-summary">${escapeHtml(project.summary)}</p>
              <div class="tag-list">
                ${tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
              </div>
            </div>
          </button>`;
      })
      .join("");

    grid.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("click", () => openProjectModal(card.dataset.projectId, card));
      card.addEventListener("pointermove", (e) => {
        if (state.appearance?.ambientEffects === false) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
      });
    });
  }

  function renderExperience() {
    const listEl = document.getElementById("experience-list");
    if (!listEl) return;

    listEl.innerHTML = state.experience
      .map(
        (item) => `
        <article class="timeline-item">
          <div class="timeline-period">${escapeHtml(item.period)}</div>
          <div>
            <h3 class="timeline-role">${escapeHtml(item.role)}</h3>
            <p class="timeline-org">${escapeHtml(item.organization)}${item.location ? ` &middot; ${escapeHtml(item.location)}` : ""}</p>
            ${
              Array.isArray(item.points) && item.points.length
                ? `<ul class="timeline-points">${item.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}</ul>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
  }

  function renderCapabilities() {
    const gridEl = document.getElementById("capabilities-grid");
    if (!gridEl) return;

    gridEl.innerHTML = state.capabilities
      .map(
        (group, idx) => `
        <article class="capability-card">
          <span class="capability-index">${escapeHtml(group.index || String(idx + 1).padStart(2, "0"))}</span>
          <h3 class="capability-title">${escapeHtml(group.title)}</h3>
          <ul class="capability-items">
            ${(group.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("");
  }

  function renderCertifications() {
    const gridEl = document.getElementById("certifications-grid");
    const panelEl = document.getElementById("certifications-section");
    if (!gridEl || !panelEl) return;

    const certs = Array.isArray(state.certifications) ? state.certifications : [];
    panelEl.hidden = state.appearance?.showCertifications === false || certs.length === 0;
    gridEl.innerHTML = certs
      .map(
        (cert) => `
        <article class="cert-card">
          <span class="cert-date">${escapeHtml(cert.date || "")}</span>
          <h4 class="cert-name">${escapeHtml(cert.title || "")}</h4>
          <p class="cert-issuer">${escapeHtml(cert.issuer || "")}</p>
        </article>`
      )
      .join("");
  }

  function renderAll() {
    renderProfile();
    renderProjectFilters();
    renderProjects();
    renderExperience();
    renderCapabilities();
    renderCertifications();
  }

  /* ------------------------------------------------------------------------
     Project Case Study Modal (with Prev / Next Navigation)
     ------------------------------------------------------------------------ */
  function openProjectModal(projectId, triggerEl) {
    const idx = state.projects.findIndex((p) => p.id === projectId);
    if (idx === -1) return;
    const project = state.projects[idx];
    const modal = document.getElementById("project-modal");
    if (!modal) return;

    if (modal.hidden) lastFocusedElement = triggerEl || document.activeElement;
    currentModalProjectId = projectId;

    setText("modal-category", project.category || "Project");
    setText("modal-year", project.year || "");
    setText("modal-title", project.title);
    setText("modal-subtitle", project.summary);

    const preview = document.getElementById("modal-preview");
    if (preview) preview.innerHTML = getProjectVisual(project, idx);

    const facts = document.getElementById("modal-facts");
    if (facts) {
      facts.innerHTML = `
        <div><dt>Role</dt><dd>${escapeHtml(project.role || "Contributor")}</dd></div>
        <div><dt>Year / Ref</dt><dd>${escapeHtml(project.year || "—")}</dd></div>
        <div><dt>Outcome</dt><dd>${escapeHtml(project.outcome || "Shipped")}</dd></div>`;
    }

    const narrative = document.getElementById("modal-narrative");
    if (narrative) {
      const blocks = [
        { label: "Challenge", text: project.problem },
        { label: "Approach", text: project.approach },
        { label: "Outcome", text: project.result }
      ].filter((b) => b.text);
      narrative.innerHTML = blocks
        .map(
          (b) => `
          <div class="narrative-block">
            <h3>${escapeHtml(b.label)}</h3>
            <p>${escapeHtml(b.text)}</p>
          </div>`
        )
        .join("");
    }

    const tagsEl = document.getElementById("modal-tags");
    if (tagsEl) tagsEl.innerHTML = (project.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");

    const linksEl = document.getElementById("modal-links");
    if (linksEl) {
      const buttons = [];
      if (project.sourceUrl) {
        buttons.push(`<a class="btn btn-secondary btn-sm" href="${escapeHtml(safeUrl(project.sourceUrl))}" target="_blank" rel="noopener noreferrer">Source code</a>`);
      }
      if (project.liveUrl) {
        buttons.push(`<a class="btn btn-primary btn-sm" href="${escapeHtml(safeUrl(project.liveUrl))}" target="_blank" rel="noopener noreferrer">Visit project</a>`);
      }
      linksEl.innerHTML = buttons.join("");
      linksEl.hidden = buttons.length === 0;
    }

    const prevBtn = document.getElementById("modal-prev-btn");
    const nextBtn = document.getElementById("modal-next-btn");
    const multi = state.projects.length > 1;
    if (prevBtn) prevBtn.disabled = !multi;
    if (nextBtn) nextBtn.disabled = !multi;

    if (modal.hidden) {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      document.getElementById("modal-close-btn")?.focus();
    }
  }

  function stepModalProject(delta) {
    if (!currentModalProjectId || state.projects.length < 2) return;
    const idx = state.projects.findIndex((p) => p.id === currentModalProjectId);
    if (idx === -1) return;
    const nextIdx = (idx + delta + state.projects.length) % state.projects.length;
    openProjectModal(state.projects[nextIdx].id);
  }

  function closeProjectModal() {
    const modal = document.getElementById("project-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    currentModalProjectId = null;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
  }

  /* ------------------------------------------------------------------------
     Read-Only Command Palette (Ctrl+K / Cmd+K)
     ------------------------------------------------------------------------ */
  function buildCmdActions() {
    const actions = [
      { label: "Jump to Projects & Research", sub: "SECTION", run: () => (location.hash = "#work") },
      { label: "Jump to Experience & Education", sub: "SECTION", run: () => (location.hash = "#experience") },
      { label: "Jump to Capabilities & Certifications", sub: "SECTION", run: () => (location.hash = "#capabilities") },
      { label: "Jump to Contact", sub: "SECTION", run: () => (location.hash = "#contact") },
      { label: `Switch to ${getCurrentTheme() === "dark" ? "Light" : "Dark"} Theme`, sub: "THEME", run: () => toggleTheme() },
      { label: "Copy Email Address", sub: state.profile.email, run: () => copyText(state.profile.email, "Email copied to clipboard") }
    ];

    state.projects.forEach((p) => {
      actions.push({
        label: `Project: ${p.title}`,
        sub: p.category || "PROJECT",
        run: () => openProjectModal(p.id)
      });
    });

    return actions;
  }

  function renderCmdResults(query) {
    const listEl = document.getElementById("cmd-results");
    if (!listEl) return;
    const q = String(query || "").trim().toLowerCase();
    currentCmdItems = buildCmdActions().filter(
      (item) => !q || item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
    );
    cmdSelectedIndex = 0;

    if (!currentCmdItems.length) {
      listEl.innerHTML = `<div class="cmd-empty">No matching actions found.</div>`;
      return;
    }

    listEl.innerHTML = currentCmdItems
      .map(
        (item, idx) => `
        <button type="button" class="cmd-item ${idx === cmdSelectedIndex ? "is-selected" : ""}" role="option" data-cmd-idx="${idx}">
          <span>${escapeHtml(item.label)}</span>
          <span class="cmd-item-sub">${escapeHtml(item.sub)}</span>
        </button>`
      )
      .join("");

    listEl.querySelectorAll(".cmd-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = currentCmdItems[Number(btn.dataset.cmdIdx)];
        closeCmdPalette();
        if (action) action.run();
      });
    });
  }

  function updateCmdSelection() {
    document.querySelectorAll("#cmd-results .cmd-item").forEach((el, idx) => {
      el.classList.toggle("is-selected", idx === cmdSelectedIndex);
      if (idx === cmdSelectedIndex) el.scrollIntoView({ block: "nearest" });
    });
  }

  function openCmdPalette(triggerEl) {
    const palette = document.getElementById("cmd-palette");
    const input = document.getElementById("cmd-input");
    if (!palette || !input) return;
    closeMobileMenu();
    lastFocusedElement = triggerEl || document.activeElement;
    input.value = "";
    renderCmdResults("");
    palette.hidden = false;
    document.body.style.overflow = "hidden";
    input.focus();
  }

  function closeCmdPalette() {
    const palette = document.getElementById("cmd-palette");
    if (!palette || palette.hidden) return;
    palette.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
  }

  /* ------------------------------------------------------------------------
     Theme, Ambient Spotlight & Scroll Observers
     ------------------------------------------------------------------------ */
  function toggleTheme() {
    const next = getCurrentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    applyAppearance();
    showToast(`Switched to ${next} theme`);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      showToast(text);
    }
  }

  function closeMobileMenu() {
    const btn = document.getElementById("mobile-menu-btn");
    const panel = document.getElementById("mobile-nav");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (panel) panel.hidden = true;
  }

  function setupInteractiveEffects() {
    const hero = document.getElementById("top");
    const spotlight = document.getElementById("hero-spotlight");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (hero && spotlight && !reducedMotion) {
      hero.addEventListener("pointermove", (e) => {
        if (state.appearance?.ambientEffects === false) return;
        const rect = hero.getBoundingClientRect();
        spotlight.style.setProperty("--spot-x", `${((e.clientX - rect.left) / rect.width) * 100}%`);
        spotlight.style.setProperty("--spot-y", `${((e.clientY - rect.top) / rect.height) * 100}%`);
      });
    }
  }

  function setupObservers() {
    const header = document.getElementById("site-header");
    const progressBar = document.getElementById("scroll-progress");
    const sections = ["work", "experience", "capabilities", "contact"].map((id) => document.getElementById(id)).filter(Boolean);
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    let ticking = false;
    function updateScrollUI() {
      ticking = false;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / maxScroll))})`;
      if (header) header.classList.toggle("is-scrolled", y > 12);

      const readingLine = y + Math.max(140, window.innerHeight * 0.3);
      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 24;
      let activeId = "";
      if (nearBottom && sections.length) activeId = sections[sections.length - 1].id;
      else {
        for (const section of sections) {
          if (section.offsetTop <= readingLine) activeId = section.id;
        }
      }
      navLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.nav === activeId));
    }

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    }, { passive: true });
    window.addEventListener("resize", updateScrollUI, { passive: true });
    updateScrollUI();

    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ------------------------------------------------------------------------
     Init & Event Wiring
     ------------------------------------------------------------------------ */
  function init() {
    renderAll();
    setupObservers();
    setupInteractiveEffects();

    document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);

    document.getElementById("mobile-menu-btn")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const panel = document.getElementById("mobile-nav");
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });

    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
      if (link.id !== "mobile-open-cmd-btn") {
        link.addEventListener("click", closeMobileMenu);
      }
    });

    document.getElementById("copy-email-btn")?.addEventListener("click", () => copyText(state.profile.email, "Email copied to clipboard"));

    // Search & Layout toggles
    document.getElementById("project-search")?.addEventListener("input", (e) => {
      projectSearchQuery = e.target.value;
      renderProjects();
    });
    document.getElementById("layout-grid-btn")?.addEventListener("click", () => {
      state.appearance.projectLayout = "grid";
      applyAppearance();
    });
    document.getElementById("layout-list-btn")?.addEventListener("click", () => {
      state.appearance.projectLayout = "list";
      applyAppearance();
    });

    // Command palette triggers
    document.getElementById("open-cmd-btn")?.addEventListener("click", (e) => openCmdPalette(e.currentTarget));
    document.getElementById("mobile-open-cmd-btn")?.addEventListener("click", (e) => openCmdPalette(e.currentTarget));
    document.getElementById("footer-cmd-btn")?.addEventListener("click", (e) => openCmdPalette(e.currentTarget));
    document.getElementById("cmd-palette")?.addEventListener("click", (e) => {
      if (e.target.id === "cmd-palette") closeCmdPalette();
    });
    document.getElementById("cmd-input")?.addEventListener("input", (e) => renderCmdResults(e.target.value));
    document.getElementById("cmd-input")?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (currentCmdItems.length) {
          cmdSelectedIndex = (cmdSelectedIndex + 1) % currentCmdItems.length;
          updateCmdSelection();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (currentCmdItems.length) {
          cmdSelectedIndex = (cmdSelectedIndex - 1 + currentCmdItems.length) % currentCmdItems.length;
          updateCmdSelection();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const action = currentCmdItems[cmdSelectedIndex];
        closeCmdPalette();
        if (action) action.run();
      }
    });

    // Modal controls
    document.getElementById("modal-prev-btn")?.addEventListener("click", () => stepModalProject(-1));
    document.getElementById("modal-next-btn")?.addEventListener("click", () => stepModalProject(1));
    document.getElementById("modal-close-btn")?.addEventListener("click", closeProjectModal);
    document.getElementById("project-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "project-modal") closeProjectModal();
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const palette = document.getElementById("cmd-palette");
        if (palette && !palette.hidden) closeCmdPalette();
        else openCmdPalette();
        return;
      }
      if (e.key === "Escape") {
        closeCmdPalette();
        closeProjectModal();
        closeMobileMenu();
        return;
      }
      if (currentModalProjectId && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        stepModalProject(e.key === "ArrowRight" ? 1 : -1);
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
