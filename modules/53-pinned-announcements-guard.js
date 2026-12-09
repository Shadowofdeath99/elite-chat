;(function __ccPinnedAnnouncementsGuard() {
  if (window.PinnedAnnouncementsGuard && window.PinnedAnnouncementsGuard.version === "1.0.0") return;

  const state = {
    pinned: null,
    bannerEl: null
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function sanitizeText(val, maxLen = 220) {
    return String(val || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, maxLen)
      .trim();
  }

  function findRoomAnchor() {
    return (
      document.getElementById("messages-container") ||
      document.getElementById("room-messages") ||
      document.querySelector("[id*='messages']")
    );
  }

  function ensureBanner() {
    if (state.bannerEl) return state.bannerEl;
    const anchor = findRoomAnchor();
    if (!anchor || !anchor.parentElement) return null;

    const bar = document.createElement("div");
    bar.id = "cc-pinned-announcement-bar";
    bar.style.cssText = [
      "display:none",
      "align-items:center",
      "justify-content:space-between",
      "gap:10px",
      "padding:8px 12px",
      "margin:6px 8px",
      "border-radius:10px",
      "background:rgba(15,23,42,0.95)",
      "border:1px solid rgba(245,158,11,0.45)",
      "color:#fef3c7",
      "font-size:12px",
      "direction:rtl"
    ].join(";");

    const textWrap = document.createElement("div");
    textWrap.style.cssText = "flex:1;line-height:1.45;word-break:break-word;";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.textContent = "إزالة";
    clearBtn.style.cssText =
      "background:rgba(30,41,59,0.9);color:#fde68a;border:1px solid rgba(245,158,11,0.35);border-radius:7px;padding:3px 8px;font-size:11px;cursor:pointer;flex-shrink:0;";
    clearBtn.addEventListener("click", () => clearAnnouncement());

    bar.appendChild(textWrap);
    bar.appendChild(clearBtn);
    anchor.parentElement.insertBefore(bar, anchor);

    state.bannerEl = { bar, textWrap };
    return state.bannerEl;
  }

  function syncBanner() {
    const refs = ensureBanner();
    if (!refs) return;
    if (!state.pinned || !state.pinned.text) {
      refs.bar.style.display = "none";
      refs.textWrap.textContent = "";
      return;
    }
    refs.textWrap.textContent = `📌 إعلان الغرفة: ${state.pinned.text} (بواسطة ${state.pinned.author})`;
    refs.bar.style.display = "flex";
  }

  function pinAnnouncement(text, authorName) {
    const clean = sanitizeText(text, 220);
    if (!clean) return { ok: false, reason: "empty_text" };

    const author =
      plainName(
        authorName ||
          (window.currentUser && (window.currentUser.name || window.currentUser.displayName)) ||
          "إدارة الغرفة"
      ) || "إدارة الغرفة";

    state.pinned = {
      text: clean,
      author,
      pinnedAt: Date.now()
    };

    syncBanner();

    if (window.AdminAcpLogsGuard && typeof window.AdminAcpLogsGuard.recordAdminLog === "function") {
      window.AdminAcpLogsGuard.recordAdminLog("pin_room_announcement", clean);
    }

    if (typeof window.ccNotify === "function") {
      window.ccNotify("تم تثبيت إعلان الغرفة");
    }

    return { ok: true, pinned: Object.assign({}, state.pinned) };
  }

  function clearAnnouncement() {
    if (!state.pinned) return { ok: false, reason: "none_pinned" };
    const prevText = state.pinned.text;
    state.pinned = null;
    syncBanner();

    if (window.AdminAcpLogsGuard && typeof window.AdminAcpLogsGuard.recordAdminLog === "function") {
      window.AdminAcpLogsGuard.recordAdminLog("clear_room_announcement", prevText);
    }

    return { ok: true };
  }

  function getPinned() {
    return state.pinned ? Object.assign({}, state.pinned) : null;
  }

  function init() {
    syncBanner();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.PinnedAnnouncementsGuard = {
    version: "1.0.0",
    pinAnnouncement,
    clearAnnouncement,
    getPinned,
    syncBanner
  };
})();
