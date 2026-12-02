/**
 * الوحدة 25: الإشعارات اللحظية للصراحة والتحديات + تفاعلات الحائط والقصص
 * متوافقة مع Firebase Realtime Database وبروفايل النخبة الموسّع
 */
(function () {
  let boundUid = null;
  let initialSarahahLoaded = false;
  let initialDuelsLoaded = false;
  let reactionsCache = {};

  function injectToastAndWallStyles() {
    if (document.getElementById("cc-toast-wall-styles")) return;
    const style = document.createElement("style");
    style.id = "cc-toast-wall-styles";
    style.textContent = `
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

  function showLiveToast(title, bodyText, actionLabel, onAction) {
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
        <strong style="color:#fbbf24;font-size:13px;">${title}</strong>
        <button type="button" class="cc-toast-x" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">&times;</button>
      </div>
      <div style="font-size:12px;line-height:1.5;opacity:0.92;margin-bottom:8px;">${bodyText}</div>
      ${actionLabel ? `<button type="button" class="cc-toast-act" style="background:#3b99d8;color:#fff;border:none;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:800;cursor:pointer;">${actionLabel}</button>` : ""}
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

  function attachPersonalAlerts() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const uid = getMyUid();
    if (!uid || boundUid === uid) return;
    boundUid = uid;

    const db = firebase.database();

    // 1. مراقبة رسائل الصراحة السرية الجديدة
    const sarahahRef = db.ref(`sarahah/${uid}`).limitToLast(1);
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
    const duelsRef = db.ref(`duels/${uid}`).limitToLast(1);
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

  window.LiveAlertsAndWall = { showLiveToast, reactToWallPost };
})();
