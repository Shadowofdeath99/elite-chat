
function __ccIsStrictDeveloperOnly() {
  try {
    if (typeof hasActiveDevBypass === "function" && hasActiveDevBypass()) return true;
    const candidates = [
      window.currentUser,
      window.ccCurrentUser,
      window.activeUser,
      window.AuthModule?.currentUser,
      window.ChatCore?.currentUser,
      window.ProfileSystemModule?.currentUser
    ];
    const devRanks = new Set(["developer", "dev", "founder"]);
    for (const c of candidates) {
      if (!c) continue;
      if (typeof isDeveloperUser === "function" && isDeveloperUser(c)) return true;
      const r = String(c.role || c.rank || c.userRole || "").toLowerCase().trim();
      if (devRanks.has(r) || c.isDeveloper === true) return true;
    }
    const savedRole = String(localStorage.getItem("cc_role") || localStorage.getItem("role") || "").toLowerCase().trim();
    if (devRanks.has(savedRole)) return true;
    const savedUid = String(localStorage.getItem("cc_uid") || localStorage.getItem("uid") || "").trim();
    if (savedUid && typeof isDeveloperUser === "function" && isDeveloperUser({ uid: savedUid })) return true;
  } catch (_) {}
  return false;
}

;(function __ccAuthProfilesRanksGuard() {
  if (window.AuthProfilesRanksGuard && window.AuthProfilesRanksGuard.version === "1.0.0") return;

  const SESSION_STORAGE_KEY = "__cc_active_session_v1";

  const RANK_LEVELS = {
    guest: 0,
    member: 1,
    vip: 2,
    mod: 5,
    moderator: 5,
    admin: 8,
    super_admin: 9,
    smart_admin: 9,
    owner: 10
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function resolveRankLevel(rankInput) {
    if (typeof rankInput === "number") return rankInput;
    if (rankInput && typeof rankInput === "object" && typeof rankInput.level === "number") {
      return rankInput.level;
    }
    const key = String(rankInput || "member").trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(RANK_LEVELS, key) ? RANK_LEVELS[key] : 1;
  }

  function hasRequiredLevel(minLevel) {
    const user = window.currentUser;
    if (!user) return false;
    const lvl = typeof window.getRankObj === "function"
      ? resolveRankLevel(window.getRankObj(user.rank))
      : resolveRankLevel(user.rank);
    return lvl >= Number(minLevel || 0);
  }

  function ensureSessionId() {
    const uid = (window.currentUser && (window.currentUser.uid || window.currentUser.id)) || "";
    if (!uid) return null;

    let sessionId = null;
    try {
      const existing = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "null");
      if (existing && existing.uid === uid && existing.sessionId) {
        sessionId = existing.sessionId;
      }
    } catch (_) {}

    if (!sessionId) {
      sessionId = "sess_" + uid + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
    }

    const payload = {
      uid,
      sessionId,
      name: plainName((window.currentUser && (window.currentUser.name || window.currentUser.displayName)) || ""),
      updatedAt: Date.now()
    };

    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}

    if (typeof window.__ccRef === "function") {
      const authUid = window.auth?.currentUser?.uid || null;
      const ref = (authUid && authUid === uid) ? window.__ccRef("sessions/" + uid + "/active") : null;
      if (ref && typeof ref.set === "function") {
        ref.set({
          sessionId,
          updatedAt: Date.now()
        }).catch(() => {});
      }
    }

    return payload;
  }

  function sanitizeUserIdentity() {
    const u = window.currentUser;
    if (!u || typeof u !== "object") return;

    const rawName = String(u.name || u.displayName || "").trim();
    const clean = plainName(rawName);
    if (clean) {
      u.name = clean;
    }

    if (typeof u.bio === "string") {
      u.bio = u.bio.replace(/<[^>]*>/g, "").slice(0, 180).trim();
    }

    if (!u.status || typeof u.status !== "string") {
      u.status = "online";
    }
  }

  function guardPrivilegedActions() {
    if (window.AcpArchiveModule && typeof window.AcpArchiveModule.clearRoomMessages === "function" && !window.AcpArchiveModule.__ccRankGuarded) {
      const origClear = window.AcpArchiveModule.clearRoomMessages.bind(window.AcpArchiveModule);
      window.AcpArchiveModule.clearRoomMessages = async function guardedClearRoomMessages(roomId, ...rest) {
        if (!__ccIsStrictDeveloperOnly()) {
    if (typeof window.showToast === "function") window.showToast("⛔ مسح محتوى الغرف مسموح للمطور فقط");
    return;
  }
        return origClear(roomId, ...rest);
      };
      window.AcpArchiveModule.__ccRankGuarded = true;
    }
  }

  function init() {
    sanitizeUserIdentity();
    ensureSessionId();
    guardPrivilegedActions();

    setInterval(() => {
      sanitizeUserIdentity();
      ensureSessionId();
      guardPrivilegedActions();
    }, 15000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.AuthProfilesRanksGuard = {
    version: "1.0.0",
    RANK_LEVELS,
    resolveRankLevel,
    hasRequiredLevel,
    ensureSessionId,
    sanitizeUserIdentity
  };
})();
