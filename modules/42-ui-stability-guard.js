;(function __ccUiStabilityGuard() {
  if (window.UiStabilityGuard && window.UiStabilityGuard.version === "1.0.0") return;

  const state = {
    recentErrors: []
  };

  function pushError(source, message) {
    const entry = {
      source: String(source || "runtime"),
      message: String(message || "").slice(0, 240),
      at: Date.now()
    };
    state.recentErrors.unshift(entry);
    if (state.recentErrors.length > 50) {
      state.recentErrors.length = 50;
    }
  }

  function installErrorGuards() {
    window.addEventListener("error", (ev) => {
      pushError("window.error", (ev && ev.message) || "Unknown error");
    });

    window.addEventListener("unhandledrejection", (ev) => {
      const reason = ev && ev.reason;
      const msg = reason && reason.message ? reason.message : String(reason || "Unhandled rejection");
      pushError("unhandledrejection", msg);
    });
  }

  function getDiagnostics() {
    return {
      onlineNetwork: typeof navigator !== "undefined" ? Boolean(navigator.onLine) : true,
      onlineUsersCount: Array.isArray(window.__ccOnlineUsers) ? window.__ccOnlineUsers.length : 0,
      botsSummary:
        window.SmartBotEngineGuard && typeof window.SmartBotEngineGuard.getRosterSummary === "function"
          ? window.SmartBotEngineGuard.getRosterSummary()
          : null,
      recentAdminLogsCount:
        window.AdminAcpLogsGuard && typeof window.AdminAcpLogsGuard.getRecentLogs === "function"
          ? window.AdminAcpLogsGuard.getRecentLogs(20).length
          : 0,
      recentErrors: state.recentErrors.slice(0, 15)
    };
  }

  function init() {
    installErrorGuards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.UiStabilityGuard = {
    version: "1.0.0",
    getDiagnostics,
    getRecentErrors: () => state.recentErrors.slice(0, 20)
  };
})();
