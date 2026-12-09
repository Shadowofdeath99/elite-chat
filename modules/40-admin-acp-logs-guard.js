;(function __ccAdminAcpLogsGuard() {
  if (window.AdminAcpLogsGuard && window.AdminAcpLogsGuard.version === "1.0.0") return;

  const state = {
    logs: []
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function recordAdminLog(action, details = "") {
    const cleanAction = String(action || "").replace(/<[^>]*>/g, "").trim();
    if (!cleanAction) return null;

    const actor =
      plainName(
        (window.currentUser && (window.currentUser.name || window.currentUser.displayName)) || ""
      ) || "System";

    const entry = {
      id: "log_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      actor,
      action: cleanAction,
      details: String(details || "").replace(/<[^>]*>/g, "").slice(0, 240).trim(),
      timestamp: Date.now()
    };

    state.logs.unshift(entry);
    if (state.logs.length > 200) {
      state.logs.length = 200;
    }

    if (typeof window.__ccRef === "function") {
      const ref = window.__ccRef("admin_logs/" + entry.id);
      if (ref && typeof ref.set === "function") {
        ref.set(entry).catch(() => {});
      }
    }

    return entry;
  }

  function getRecentLogs(limit = 50) {
    const n = Math.max(1, Math.min(200, Number(limit) || 50));
    return state.logs.slice(0, n);
  }

  function hookAdminActions() {
    if (typeof window.openSmartBotsPanel === "function" && !window.openSmartBotsPanel.__ccAdminLogged) {
      const origOpenBots = window.openSmartBotsPanel;
      const wrappedOpenBots = function guardedOpenBotsPanel(...args) {
        recordAdminLog("open_smart_bots_panel", "Opened Smart AI Bot Engine control panel");
        return origOpenBots.apply(this, args);
      };
      wrappedOpenBots.__ccAdminLogged = true;
      window.openSmartBotsPanel = wrappedOpenBots;
    }
  }

  function init() {
    hookAdminActions();
    setInterval(hookAdminActions, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.AdminAcpLogsGuard = {
    version: "1.0.0",
    recordAdminLog,
    getRecentLogs
  };
})();
