(function () {
  const STORAGE_KEY = "elite_chat_theme_v1";
  const VALID_THEMES = ["soft-glass", "sleek-dark", "warm-gold"];

  const LABELS = {
    "soft-glass": "زجاجي ناعم",
    "sleek-dark": "داكن عصري",
    "warm-gold": "ذهبي دافئ"
  };

  function normalizeTheme(name) {
    if (VALID_THEMES.includes(name)) return name;
    if (name === "dark" || document.body.classList.contains("dark-theme")) return "sleek-dark";
    if (name === "gold" || name === "light") return "warm-gold";
    return "soft-glass";
  }

  function syncLegacyBodyClasses(theme) {
    document.body.setAttribute("data-theme", theme);
    document.body.classList.toggle("dark-theme", theme === "sleek-dark");
    document.body.classList.toggle("light-theme", theme === "warm-gold");
  }

  function updateSwitcherButtons(theme) {
    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      const choice = btn.getAttribute("data-theme-choice");
      btn.classList.toggle("is-active", choice === theme);
      btn.setAttribute("aria-pressed", String(choice === theme));
    });
  }

  function applyTheme(themeName, persist = true) {
    const theme = normalizeTheme(themeName);
    syncLegacyBodyClasses(theme);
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
    if (!container || container.dataset.ecThemeBound === "1") return;
    container.dataset.ecThemeBound = "1";
    container.classList.add("ec-theme-switcher");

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
      btn.addEventListener("click", () => applyTheme(key, true));
      container.appendChild(btn);
    });
  }

  function mountDefaultSwitcher() {
    let host = document.getElementById("ec-theme-switcher");
    if (!host) {
      const header = document.getElementById("top-header");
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
    getCurrent: () => normalizeTheme(document.body.getAttribute("data-theme")),
    render: renderSwitcher
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
