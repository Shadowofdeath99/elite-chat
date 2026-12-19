(function () {
  const STORAGE_KEY = "elite_chat_theme_v1";
  const VALID_THEMES = ["soft-glass", "sleek-dark", "warm-gold"];

  const LABELS = {
    "soft-glass": "زجاجي",
    "sleek-dark": "داكن",
    "warm-gold": "ذهبي"
  };

  function normalizeTheme(name) {
    if (VALID_THEMES.includes(name)) return name;
    if (name === "dark" || document.body?.classList.contains("dark-theme")) return "sleek-dark";
    if (name === "gold" || name === "light" || name === "warm") return "warm-gold";
    return "soft-glass";
  }

  function syncThemeAttributes(theme) {
    const html = document.documentElement;
    const body = document.body;
    if (html) html.setAttribute("data-theme", theme);
    if (!body) return;
    body.setAttribute("data-theme", theme);
    body.classList.remove("light-mode");
    body.classList.toggle("dark-theme", theme === "sleek-dark");
    body.classList.toggle("light-theme", theme === "warm-gold");
  }

  function updateSwitcherButtons(theme) {
    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      const choice = btn.getAttribute("data-theme-choice");
      const active = choice === theme;
      btn.classList.toggle("is-active", active);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function applyTheme(themeName, persist = true) {
    const theme = normalizeTheme(themeName);
    syncThemeAttributes(theme);
    updateSwitcherButtons(theme);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (_) {}
    }
    window.dispatchEvent(new CustomEvent("elite-theme-changed", { detail: { theme } }));
    return theme;
  }

  function renderSwitcher(container) {
    if (!container) return;
    if (container.dataset.ecThemeBound === "1" && container.children.length === VALID_THEMES.length) {
      updateSwitcherButtons(window.EliteThemeSwitcher.getCurrent());
      return;
    }
    container.dataset.ecThemeBound = "1";
    container.innerHTML = "";
    container.classList.add("ec-theme-switcher");
    container.setAttribute("role", "group");
    container.setAttribute("aria-label", "اختيار الثيم");

    const dotMap = {
      "soft-glass": "ec-theme-dot--glass",
      "sleek-dark": "ec-theme-dot--dark",
      "warm-gold": "ec-theme-dot--gold"
    };

    VALID_THEMES.forEach((key) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ec-theme-btn";
      btn.setAttribute("data-theme-choice", key);
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `<span class="ec-theme-dot ${dotMap[key]}"></span><span>${LABELS[key]}</span>`;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        applyTheme(key, true);
      });
      container.appendChild(btn);
    });
    updateSwitcherButtons(window.EliteThemeSwitcher.getCurrent());
  }

  function mountDefaultSwitcher() {
    let host = document.getElementById("ec-theme-switcher");
    if (!host) {
      const header = document.getElementById("top-header") || document.querySelector("header");
      if (!header) return;
      host = document.createElement("div");
      host.id = "ec-theme-switcher";
      header.appendChild(host);
    }
    renderSwitcher(host);
  }

  function init() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (_) {}
    mountDefaultSwitcher();
    applyTheme(saved || "soft-glass", false);
  }

  window.EliteThemeSwitcher = {
    themes: VALID_THEMES,
    apply: applyTheme,
    getCurrent: () => normalizeTheme(document.body?.getAttribute("data-theme") || document.documentElement?.getAttribute("data-theme")),
    render: renderSwitcher
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
