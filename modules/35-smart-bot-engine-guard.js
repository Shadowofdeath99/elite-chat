;(function __ccSmartBotEngineGuard() {
  if (window.SmartBotEngineGuard && window.SmartBotEngineGuard.version === "1.0.0") return;

  const EXPECTED_FEMALE_BOTS = [
    "نور 🌸",
    "سارة ✨",
    "ليلى 💎",
    "ريم 🦋",
    "ملك 👑",
    "يارا 🌷",
    "مريم 🌙",
    "دينا 🎀",
    "جنى 🍃",
    "لارا ⭐"
  ];

  function getRosterSummary() {
    const raw = localStorage.getItem("__cc_smart_bots_config_v23");
    let cfg = null;
    try {
      cfg = raw ? JSON.parse(raw) : null;
    } catch (_) {
      cfg = null;
    }

    const list = EXPECTED_FEMALE_BOTS.map((name) => {
      const entry = cfg && cfg[name] ? cfg[name] : null;
      return {
        name,
        gender: "female",
        enabled: entry ? entry.enabled !== false : true,
        repliesCount: entry && Array.isArray(entry.replies) ? entry.replies.length : 3
      };
    });

    return {
      total: list.length,
      activeCount: list.filter((b) => b.enabled).length,
      bots: list
    };
  }

  function ensurePanelAlias() {
    if (typeof window.openSmartBotsPanel !== "function" && window.SmartMentionsBotEngine && typeof window.SmartMentionsBotEngine.openBotsAdminPanel === "function") {
      window.openSmartBotsPanel = window.SmartMentionsBotEngine.openBotsAdminPanel;
    }
  }

  function init() {
    ensurePanelAlias();
    setInterval(ensurePanelAlias, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SmartBotEngineGuard = {
    version: "1.0.0",
    EXPECTED_FEMALE_BOTS,
    getRosterSummary,
    openPanel: () => typeof window.openSmartBotsPanel === "function" && window.openSmartBotsPanel()
  };
})();
