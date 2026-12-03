if (typeof window.__ccRef !== "function") {
  window.__ccRef = (path) => {
    if (window.CCDB && typeof window.CCDB.ref === "function") {
      const r = window.CCDB.ref(path);
      if (r) return r;
    }
    const baseDb = (typeof db !== "undefined" && db) ? db : ((typeof firebase !== "undefined" && firebase.database) ? firebase.database() : null);
    return baseDb ? (path ? baseDb.ref(path) : baseDb.ref()) : null;
  };
}
const __ccRef = (path) => {
  if (window.CCDB && typeof window.CCDB.ref === "function") {
    const r = window.CCDB.ref(path);
    if (r) return r;
  }
  const baseDb = (typeof db !== "undefined" && db) ? db : ((typeof firebase !== "undefined" && firebase.database) ? firebase.database() : null);
  return baseDb ? (path ? baseDb.ref(path) : baseDb.ref()) : null;
};
/**
 * الوحدة 25: بنر النظام العلوي التنازلي + تنظيم الإشعارات اللحظية + تفاعلات الحائط
 * متوافقة مع Firebase Realtime Database وبروفايل النخبة الموسّع
 */
(function () {
  let boundUid = null;
  let initialSarahahLoaded = false;
  let initialDuelsLoaded = false;
  let initialGlobalAlertsLoaded = false;
  let reactionsCache = {};
  let notificationsFeed = [];
  let bannerTimerId = null;
  let activeBannerState = null;

  function escapeText(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectToastAndWallStyles() {
    if (document.getElementById("cc-toast-wall-styles")) return;
    const style = document.createElement("style");
    style.id = "cc-toast-wall-styles";
    style.textContent = `
      #cc-top-system-banner {
        position: fixed;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10095;
        width: min(94vw, 680px);
        background: rgba(15, 23, 42, 0.96);
        color: #f8fafc;
        border: 1px solid rgba(56, 189, 248, 0.55);
        border-radius: 16px;
        padding: 10px 14px;
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(10px);
        direction: rtl;
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        transition: border-color 0.25s ease, background 0.25s ease, transform 0.25s ease;
      }
      #cc-top-system-banner.cc-banner-visible {
        display: flex;
      }
      #cc-top-system-banner.cc-banner-urgent {
        border-color: #ef4444;
        background: rgba(69, 10, 10, 0.96);
        animation: ccBannerPulse 0.85s ease-in-out infinite;
      }
      @keyframes ccBannerPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.45); }
        50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0.08); }
      }
      .cc-banner-main {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        flex: 1;
      }
      .cc-banner-badge {
        background: rgba(56, 189, 248, 0.16);
        color: #7dd3fc;
        border: 1px solid rgba(56, 189, 248, 0.35);
        border-radius: 10px;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 800;
        white-space: nowrap;
      }
      .cc-banner-urgent .cc-banner-badge {
        background: rgba(239, 68, 68, 0.25);
        color: #fca5a5;
        border-color: rgba(248, 113, 113, 0.6);
      }
      .cc-banner-msg {
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.45;
        color: #f8fafc;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .cc-banner-countdown {
        font-family: monospace, sans-serif;
        font-size: 12px;
        font-weight: 900;
        background: rgba(251, 191, 36, 0.16);
        color: #fde047;
        border: 1px solid rgba(251, 191, 36, 0.4);
        border-radius: 999px;
        padding: 4px 10px;
        white-space: nowrap;
      }
      .cc-banner-urgent .cc-banner-countdown {
        background: #dc2626;
        color: #ffffff;
        border-color: #fca5a5;
      }
      .cc-banner-close {
        background: rgba(148, 163, 184, 0.14);
        border: none;
        color: #cbd5e1;
        width: 26px;
        height: 26px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 15px;
        line-height: 1;
        flex-shrink: 0;
      }
      .cc-banner-close:hover {
        background: rgba(239, 68, 68, 0.28);
        color: #fff;
      }
      #cc-live-toast-container {
        position: fixed;
        top: 66px;
        left: 16px;
        z-index: 10080;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 340px;
        direction: rtl;
      }
      .cc-live-toast {
        background: rgba(15, 23, 42, 0.94);
        color: #f8fafc;
        border: 1px solid rgba(59, 153, 216, 0.45);
        border-right: 4px solid #f58220;
        border-radius: 14px;
        padding: 12px 14px;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.28);
        backdrop-filter: blur(8px);
        animation: ccToastIn 0.35s ease forwards;
        font-size: 13px;
      }
      @keyframes ccToastIn {
        from { opacity: 0; transform: translateX(-20px); }
        to { opacity: 1; transform: translateX(0); }
      }
      #cc-notifications-drawer {
        position: fixed;
        top: 60px;
        left: 16px;
        width: min(92vw, 370px);
        max-height: 72vh;
        z-index: 10090;
        background: #0f172a;
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 18px;
        box-shadow: 0 22px 50px rgba(0, 0, 0, 0.55);
        direction: rtl;
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      #cc-notifications-drawer.open {
        display: flex;
      }
      .cc-wall-react-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 8px;
        padding-top: 6px;
        border-top: 1px dashed rgba(148, 163, 184, 0.28);
      }
      .cc-wall-react-btn {
        border: 1px solid rgba(59, 153, 216, 0.25);
        background: rgba(59, 153, 216, 0.08);
        color: inherit;
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: transform 0.15s ease, background 0.15s ease;
      }
      .cc-wall-react-btn:hover {
        transform: scale(1.06);
        background: rgba(59, 153, 216, 0.2);
      }
    `;
    document.head.appendChild(style);
  }

  function formatCountdown(remainingSec) {
    const sec = Math.max(0, Math.floor(remainingSec));
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function ensureTopBannerElement() {
    let banner = document.getElementById("cc-top-system-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "cc-top-system-banner";
      banner.setAttribute("role", "status");
      banner.setAttribute("aria-live", "polite");
      banner.innerHTML = `
        <div class="cc-banner-main">
          <span id="cc-banner-badge" class="cc-banner-badge">تنبيه النظام</span>
          <div id="cc-banner-msg" class="cc-banner-msg"></div>
        </div>
        <span id="cc-banner-countdown" class="cc-banner-countdown" style="display:none;"></span>
        <button type="button" id="cc-banner-close" class="cc-banner-close" title="إخفاء البنر">&times;</button>
      `;
      document.body.appendChild(banner);
      banner.querySelector("#cc-banner-close").addEventListener("click", () => {
        clearSystemBanner();
      });
    }
    return banner;
  }

  function clearSystemBanner() {
    if (bannerTimerId) {
      clearInterval(bannerTimerId);
      bannerTimerId = null;
    }
    activeBannerState = null;
    const banner = document.getElementById("cc-top-system-banner");
    if (banner) {
      banner.classList.remove("cc-banner-visible", "cc-banner-urgent");
    }
  }

  function renderBannerTick() {
    if (!activeBannerState) return;
    const banner = ensureTopBannerElement();
    const badgeEl = banner.querySelector("#cc-banner-badge");
    const msgEl = banner.querySelector("#cc-banner-msg");
    const cdEl = banner.querySelector("#cc-banner-countdown");

    badgeEl.textContent = activeBannerState.badge || "تنبيه النظام";
    msgEl.textContent = activeBannerState.message || "";
    banner.classList.add("cc-banner-visible");

    if (typeof activeBannerState.targetTimestamp === "number" && activeBannerState.targetTimestamp > 0) {
      const remainingSec = Math.ceil((activeBannerState.targetTimestamp - Date.now()) / 1000);
      if (remainingSec <= 0) {
        const onComplete = activeBannerState.onComplete;
        clearSystemBanner();
        if (typeof onComplete === "function") onComplete();
        return;
      }
      cdEl.style.display = "inline-block";
      cdEl.textContent = remainingSec <= 10
        ? `⚠️ متبقي ${remainingSec} ث`
        : `⏱️ ${formatCountdown(remainingSec)}`;
      banner.classList.toggle("cc-banner-urgent", remainingSec <= 10);
    } else {
      cdEl.style.display = "none";
      banner.classList.remove("cc-banner-urgent");
    }
  }

  /**
   * عرض بنر النظام العلوي بالمنتصف مع دعم العد التنازلي والتحذير في آخر 10 ثوانٍ
   * @param {Object} opts { badge, message, countdownSeconds, targetTimestamp, durationSeconds, onComplete }
   */
  function showSystemBanner(opts = {}) {
    const message = String(opts.message || "").trim();
    if (!message) {
      clearSystemBanner();
      return;
    }

    if (bannerTimerId) {
      clearInterval(bannerTimerId);
      bannerTimerId = null;
    }

    let targetTimestamp = null;
    if (typeof opts.targetTimestamp === "number" && opts.targetTimestamp > Date.now()) {
      targetTimestamp = opts.targetTimestamp;
    } else if (typeof opts.countdownSeconds === "number" && opts.countdownSeconds > 0) {
      targetTimestamp = Date.now() + opts.countdownSeconds * 1000;
    } else if (typeof opts.durationSeconds === "number" && opts.durationSeconds > 0) {
      targetTimestamp = Date.now() + opts.durationSeconds * 1000;
    }

    activeBannerState = {
      badge: opts.badge || "تحديث النظام",
      message,
      targetTimestamp,
      onComplete: opts.onComplete || null
    };

    renderBannerTick();
    if (targetTimestamp) {
      bannerTimerId = setInterval(renderBannerTick, 1000);
    }
  }

  function ensureNotificationsDrawer() {
    let drawer = document.getElementById("cc-notifications-drawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "cc-notifications-drawer";
      drawer.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #1e293b;background:#111827;">
          <div style="display:flex;align-items:center;gap:8px;font-weight:900;font-size:13px;color:#38bdf8;">
            <span>🔔 سجل الإشعارات</span>
            <span id="cc-notif-unread-pill" style="background:#e11d48;color:#fff;font-size:10px;padding:1px 7px;border-radius:999px;display:none;">0</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" id="cc-notif-mark-all" style="background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;">تحديد الكل كمقروء</button>
            <button type="button" id="cc-notif-close" style="background:none;border:none;color:#94a3b8;font-size:17px;cursor:pointer;">&times;</button>
          </div>
        </div>
        <div id="cc-notifications-list" style="padding:10px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;max-height:56vh;"></div>
      `;
      document.body.appendChild(drawer);

      drawer.querySelector("#cc-notif-close").addEventListener("click", () => {
        drawer.classList.remove("open");
      });
      drawer.querySelector("#cc-notif-mark-all").addEventListener("click", () => {
        markAllNotificationsRead();
      });
    }
    return drawer;
  }

  function renderNotificationsDrawer() {
    const drawer = ensureNotificationsDrawer();
    const listEl = drawer.querySelector("#cc-notifications-list");
    const pillEl = drawer.querySelector("#cc-notif-unread-pill");
    const unreadCount = notificationsFeed.filter((n) => !n.read).length;

    if (pillEl) {
      pillEl.textContent = String(unreadCount);
      pillEl.style.display = unreadCount > 0 ? "inline-block" : "none";
    }

    const headerBadge = document.getElementById("notif-unread-badge") || document.getElementById("notifications-badge");
    if (headerBadge) {
      headerBadge.textContent = String(unreadCount);
      headerBadge.classList.toggle("hidden", unreadCount === 0);
    }

    if (!notificationsFeed.length) {
      listEl.innerHTML = `<div style="text-align:center;color:#64748b;font-size:12px;padding:24px 8px;">لا توجد إشعارات جديدة حالياً.</div>`;
      return;
    }

    listEl.innerHTML = notificationsFeed.slice(0, 40).map((item) => `
      <div data-notif-id="${escapeText(item.id)}" style="padding:10px 12px;border-radius:12px;background:${item.read ? "#0b1220" : "#172554"};border:1px solid ${item.read ? "#1e293b" : "#3b82f6"};font-size:12px;cursor:pointer;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
          <strong style="color:#fbbf24;">${escapeText(item.title)}</strong>
          <span style="font-size:10px;color:#94a3b8;">${item.read ? "مقروء" : "جديد"}</span>
        </div>
        <div style="color:#e2e8f0;line-height:1.45;">${escapeText(item.body)}</div>
      </div>
    `).join("");

    listEl.querySelectorAll("[data-notif-id]").forEach((row) => {
      row.addEventListener("click", () => {
        const id = row.getAttribute("data-notif-id");
        const target = notificationsFeed.find((x) => x.id === id);
        if (target) {
          target.read = true;
          renderNotificationsDrawer();
          if (typeof target.onAction === "function") target.onAction();
        }
      });
    });
  }

  function pushNotification(title, body, onAction) {
    const entry = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: String(title || "إشعار"),
      body: String(body || ""),
      read: false,
      createdAt: Date.now(),
      onAction: typeof onAction === "function" ? onAction : null
    };
    notificationsFeed.unshift(entry);
    renderNotificationsDrawer();
  }

  function markAllNotificationsRead() {
    notificationsFeed.forEach((n) => { n.read = true; });
    renderNotificationsDrawer();
  }

  function toggleNotificationsDrawer() {
    const drawer = ensureNotificationsDrawer();
    drawer.classList.toggle("open");
    if (drawer.classList.contains("open")) {
      renderNotificationsDrawer();
    }
  }

  function showLiveToast(title, bodyText, actionLabel, onAction) {
    injectToastAndWallStyles();
    pushNotification(title, bodyText, onAction);

    let container = document.getElementById("cc-live-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "cc-live-toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "cc-live-toast";
    toast.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <strong style="color:#fbbf24;font-size:13px;">${escapeText(title)}</strong>
        <button type="button" class="cc-toast-x" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">&times;</button>
      </div>
      <div style="font-size:12px;line-height:1.5;opacity:0.92;margin-bottom:8px;">${escapeText(bodyText)}</div>
      ${actionLabel ? `<button type="button" class="cc-toast-act" style="background:#3b99d8;color:#fff;border:none;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:800;cursor:pointer;">${escapeText(actionLabel)}</button>` : ""}
    `;

    container.appendChild(toast);

    toast.querySelector(".cc-toast-x").addEventListener("click", () => toast.remove());
    const actBtn = toast.querySelector(".cc-toast-act");
    if (actBtn && typeof onAction === "function") {
      actBtn.addEventListener("click", () => {
        onAction();
        toast.remove();
      });
    }

    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 7500);
  }

  function getMyUid() {
    if (window.currentUserProfile && window.currentUserProfile.uid) return window.currentUserProfile.uid;
    if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
      return firebase.auth().currentUser.uid;
    }
    return null;
  }

  function attachSystemBannerListeners() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const db = firebase.database();

    // مراقبة إعدادات التحديث/الريستارت والرسائل العامة من system_settings
    window.__ccRef("system_settings").on("value", (snap) => {
      const s = snap.val() || {};
      const msg = s.systemBannerText || s.updateNotice || s.announcementText || "";
      const countdownSec = Number(s.restartCountdownSec || s.updateCountdownSec || 0);
      const targetTs = Number(s.restartAt || s.updateAt || s.bannerExpiresAt || 0);

      if (msg && (countdownSec > 0 || targetTs > Date.now() || s.showSystemBanner)) {
        showSystemBanner({
          badge: s.bannerBadge || (countdownSec > 0 || targetTs > 0 ? "تنبيه تحديث / ريستارت" : "رسالة النظام"),
          message: msg,
          countdownSeconds: countdownSec > 0 ? countdownSec : undefined,
          targetTimestamp: targetTs > Date.now() ? targetTs : undefined
        });
      } else if (!msg && activeBannerState && activeBannerState.fromFirebase) {
        clearSystemBanner();
      }
      if (activeBannerState && (msg || countdownSec > 0 || targetTs > 0)) {
        activeBannerState.fromFirebase = true;
      }
    });

    // مراقبة التنبيهات العامة الجديدة في global_alerts
    const alertsRef = window.__ccRef("global_alerts").limitToLast(1);
    alertsRef.once("value").then(() => { initialGlobalAlertsLoaded = true; });
    alertsRef.on("child_added", (snap) => {
      if (!initialGlobalAlertsLoaded) return;
      const alertData = snap.val();
      if (!alertData || !alertData.message) return;
      const sec = Number(alertData.countdownSeconds || alertData.durationSeconds || 0);
      if (alertData.showInTopBanner || sec > 0) {
        showSystemBanner({
          badge: alertData.title || "إعلان النظام",
          message: alertData.message,
          countdownSeconds: sec > 0 ? sec : 15
        });
      }
      pushNotification(alertData.title || "تنبيه عام", alertData.message);
    });
  }

  function attachPersonalAlerts() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const uid = getMyUid();
    if (!uid || boundUid === uid) return;
    boundUid = uid;

    const db = firebase.database();

    // 1. مراقبة رسائل الصراحة السرية الجديدة
    const sarahahRef = window.__ccRef(`sarahah/${uid}`).limitToLast(1);
    sarahahRef.once("value").then(() => { initialSarahahLoaded = true; });
    sarahahRef.on("child_added", (snap) => {
      if (!initialSarahahLoaded) return;
      const msg = snap.val();
      if (!msg) return;
      showLiveToast(
        "💌 رسالة صراحة سرية جديدة!",
        `«${String(msg.text || "").slice(0, 70)}...»`,
        "عرض في بروفايلي",
        () => {
          if (typeof window.openExtendedProfile === "function") {
            window.openExtendedProfile(uid, "sarahah");
          }
        }
      );
    });

    // 2. مراقبة تحديات الرهان بالذهب (Duels)
    const duelsRef = window.__ccRef(`duels/${uid}`).limitToLast(1);
    duelsRef.once("value").then(() => { initialDuelsLoaded = true; });
    duelsRef.on("child_added", (snap) => {
      if (!initialDuelsLoaded) return;
      const duel = snap.val();
      if (!duel) return;
      showLiveToast(
        "⚔️ تحدي رهان جديد بالذهب!",
        `يتحداك «${duel.fromName || "عضو النخبة"}» على مبلغ ${duel.amount || 0} 🪙!`,
        "فتح التحديات",
        () => {
          if (typeof window.openExtendedProfile === "function") {
            window.openExtendedProfile(uid, "duel");
          }
        }
      );
    });
  }

  function reactToWallPost(postId, type) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const ref = firebase.database().ref(`wall_reactions/${postId}/${type}`);
    ref.transaction((curr) => Number(curr || 0) + 1);
  }

  function enhanceWallPosts() {
    const wallContainer = document.getElementById("center-wall") || document.querySelector(".wall-posts-list");
    if (!wallContainer) return;

    const posts = wallContainer.querySelectorAll("[data-post-id], .wall-post-card, .story-card");
    posts.forEach((card, index) => {
      if (card.querySelector(".cc-wall-react-bar")) return;
      const postId = card.getAttribute("data-post-id") || `post_${index}`;
      const counts = reactionsCache[postId] || {};

      const bar = document.createElement("div");
      bar.className = "cc-wall-react-bar";
      bar.innerHTML = `
        <button type="button" class="cc-wall-react-btn" data-type="love">❤️ <span>${counts.love || 0}</span></button>
        <button type="button" class="cc-wall-react-btn" data-type="fire">🔥 <span>${counts.fire || 0}</span></button>
        <button type="button" class="cc-wall-react-btn" data-type="clap">👏 <span>${counts.clap || 0}</span></button>
      `;

      bar.querySelectorAll(".cc-wall-react-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const t = btn.getAttribute("data-type");
          const span = btn.querySelector("span");
          span.textContent = Number(span.textContent || 0) + 1;
          reactToWallPost(postId, t);
        });
      });

      card.appendChild(bar);
    });
  }

  function listenWallReactions() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    firebase.database().ref("wall_reactions").on("value", (snap) => {
      reactionsCache = snap.val() || {};
    });
  }

  function initModule25() {
    injectToastAndWallStyles();
    ensureTopBannerElement();
    ensureNotificationsDrawer();
    renderNotificationsDrawer();
    attachSystemBannerListeners();
    attachPersonalAlerts();
    listenWallReactions();
    enhanceWallPosts();
    setInterval(() => {
      attachPersonalAlerts();
      enhanceWallPosts();
    }, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initModule25);
  } else {
    initModule25();
  }

  window.LiveAlertsAndWall = {
    showLiveToast,
    showSystemBanner,
    clearSystemBanner,
    pushNotification,
    toggleNotificationsDrawer,
    markAllNotificationsRead,
    reactToWallPost
  };
})();
