;(function __ccWelcomeBotsGuard() {
  if (window.WelcomeBotsGuard && window.WelcomeBotsGuard.version === "1.0.0") return;

  const STORAGE_KEY = "__cc_welcome_bots_enabled_v1";

  const state = {
    enabled: true,
    welcomedRecently: new Map(),
    templates: [
      "أهلاً بك {user} في شات النخبة VIP 🌸 نورت الغرفة وحضورك يسعدنا.",
      "يا أهلاً يا {user} ✨ نورت المكان، نتمنى لك وقتاً ممتعاً وحواراً جميلاً.",
      "مرحباً بك {user} 💎 يسعدنا انضمامك إلينا في الغرفة."
    ]
  };

  function loadEnabledState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return true;
      return raw === "1" || raw === "true";
    } catch (_) {
      return true;
    }
  }

  function setEnabled(val) {
    state.enabled = Boolean(val);
    try {
      localStorage.setItem(STORAGE_KEY, state.enabled ? "1" : "0");
    } catch (_) {}
    return state.enabled;
  }

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function shouldWelcomeUser(userKey, cooldownMs = 300000) {
    if (!state.enabled || !userKey) return false;
    const now = Date.now();
    const last = state.welcomedRecently.get(userKey) || 0;
    if (now - last < cooldownMs) return false;
    state.welcomedRecently.set(userKey, now);
    return true;
  }

  function buildWelcomeMessage(userName) {
    const clean = plainName(userName || "صديقنا") || "صديقنا";
    const tpl = state.templates[Math.floor(Math.random() * state.templates.length)];
    return tpl.replace(/\{user\}/g, clean);
  }

  function init() {
    state.enabled = loadEnabledState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.WelcomeBotsGuard = {
    version: "1.0.0",
    isEnabled: () => state.enabled,
    setEnabled,
    shouldWelcomeUser,
    buildWelcomeMessage
  };
})();
