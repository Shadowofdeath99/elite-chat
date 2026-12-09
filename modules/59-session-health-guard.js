;(function __ccSessionHealthGuard() {
  if (window.SessionHealthGuard && window.SessionHealthGuard.version === "1.0.0") return;

  const state = {
    startedAt: Date.now(),
    isOnline: typeof navigator !== "undefined" ? Boolean(navigator.onLine) : true,
    syncCount: 0,
    lastSyncAt: 0,
    disconnectCount: 0
  };

  function getNetworkStatus() {
    state.isOnline = typeof navigator !== "undefined" ? Boolean(navigator.onLine) : true;
    return {
      online: state.isOnline,
      disconnectCount: state.disconnectCount,
      syncCount: state.syncCount,
      lastSyncAt: state.lastSyncAt
    };
  }

  function triggerSoftSync(reason = "manual") {
    state.syncCount += 1;
    state.lastSyncAt = Date.now();

    try {
      if (window.UiStabilityGuard && typeof window.UiStabilityGuard.runHealthChecks === "function") {
        window.UiStabilityGuard.runHealthChecks();
      }
    } catch (_) {}

    try {
      if (window.PinnedAnnouncementsGuard && typeof window.PinnedAnnouncementsGuard.syncBanner === "function") {
        window.PinnedAnnouncementsGuard.syncBanner();
      }
    } catch (_) {}

    try {
      if (window.IgnorePrivacyGuard && typeof window.IgnorePrivacyGuard.applyIgnoreFilter === "function") {
        window.IgnorePrivacyGuard.applyIgnoreFilter();
      }
    } catch (_) {}

    if (window.ActivityFeedGuard && typeof window.ActivityFeedGuard.recordEvent === "function") {
      window.ActivityFeedGuard.recordEvent("session_sync", `تمت مزامنة الجلسة (${reason})`);
    }

    return getNetworkStatus();
  }

  function handleOnline() {
    state.isOnline = true;
    if (typeof window.ccNotify === "function") {
      window.ccNotify("🟢 عاد الاتصال بالشبكة — جاري مزامنة الجلسة");
    }
    triggerSoftSync("network_restored");
  }

  function handleOffline() {
    state.isOnline = false;
    state.disconnectCount += 1;
    if (typeof window.ccNotify === "function") {
      window.ccNotify("⚠️ انقطع الاتصال بالشبكة مؤقتاً");
    }
  }

  function getSessionReport() {
    const now = Date.now();
    return {
      startedAt: state.startedAt,
      uptimeSec: Math.max(0, Math.floor((now - state.startedAt) / 1000)),
      online: state.isOnline,
      disconnectCount: state.disconnectCount,
      syncCount: state.syncCount,
      lastSyncAt: state.lastSyncAt
    };
  }

  function init() {
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SessionHealthGuard = {
    version: "1.0.0",
    getNetworkStatus,
    triggerSoftSync,
    getSessionReport
  };
})();
