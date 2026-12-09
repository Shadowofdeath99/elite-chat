;(function __ccOnlinePresenceGuard() {
  if (window.OnlinePresenceGuard && window.OnlinePresenceGuard.version === "1.0.0") return;

  const state = {
    lastActivityAt: Date.now(),
    currentPresenceStatus: "online",
    onlineUsers: []
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function syncOnlineRegistry() {
    const map = new Map();
    const rawList = Array.isArray(window.allOnlineUsers)
      ? window.allOnlineUsers
      : (Array.isArray(window.__ccOnlineUsers) ? window.__ccOnlineUsers : []);

    rawList.forEach((item) => {
      if (!item) return;
      const clean = plainName(item.name || item.displayName || "");
      if (!clean || clean.length > 40) return;
      if (!map.has(clean)) {
        map.set(clean, {
          uid: item.uid || "",
          name: clean,
          rank: item.rank || "member",
          status: item.status || "online"
        });
      }
    });

    if (window.currentUser) {
      const myClean = plainName(window.currentUser.name || window.currentUser.displayName || "");
      if (myClean && !map.has(myClean)) {
        map.set(myClean, {
          uid: window.currentUser.uid || "",
          name: myClean,
          rank: window.currentUser.rank || "member",
          status: state.currentPresenceStatus
        });
      }
    }

    state.onlineUsers = Array.from(map.values());
    window.__ccOnlineUsers = state.onlineUsers.slice();
    return state.onlineUsers;
  }

  function markActivity() {
    state.lastActivityAt = Date.now();
    if (state.currentPresenceStatus !== "online") {
      state.currentPresenceStatus = "online";
      if (window.currentUser) window.currentUser.status = "online";
      syncOnlineRegistry();
    }
  }

  function evaluateIdleStatus() {
    const idleMs = Date.now() - state.lastActivityAt;
    const nextStatus = idleMs >= 180000 ? "away" : "online";
    if (nextStatus !== state.currentPresenceStatus) {
      state.currentPresenceStatus = nextStatus;
      if (window.currentUser) window.currentUser.status = nextStatus;
      syncOnlineRegistry();
    }
  }

  function init() {
    ["pointerdown", "keydown", "scroll", "input"].forEach((ev) => {
      document.addEventListener(ev, markActivity, { passive: true });
    });

    syncOnlineRegistry();
    setInterval(() => {
      evaluateIdleStatus();
      syncOnlineRegistry();
    }, 3000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.OnlinePresenceGuard = {
    version: "1.0.0",
    getOnlineUsers: () => syncOnlineRegistry(),
    getStatus: () => state.currentPresenceStatus,
    markActivity
  };
})();
