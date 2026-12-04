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
/**
 * الوحدة 23: تأثيرات الدخول الملكية المتقدمة (VIP Entrance FX)
 * متوافقة مع Firebase Realtime Database والهوية البصرية لشات النخبة VIP
 */
(function () {
  const RANK_STYLES = {
    founder: { label: "👑 مؤسس المنصة", gradient: "linear-gradient(135deg, #b45309, #f59e0b, #fbbf24)", glow: "rgba(251, 191, 36, 0.55)", icon: "fa-crown" },
    honor_owner: { label: "💎 أونر شرفي", gradient: "linear-gradient(135deg, #6d28d9, #a855f7, #ec4899)", glow: "rgba(168, 85, 247, 0.5)", icon: "fa-gem" },
    owner: { label: "🔱 مالك المنصة", gradient: "linear-gradient(135deg, #991b1b, #ef4444, #f59e0b)", glow: "rgba(239, 68, 68, 0.5)", icon: "fa-shield-halved" },
    co_owner: { label: "⚡ شريك الإدارة", gradient: "linear-gradient(135deg, #0f766e, #14b8a6, #38bdf8)", glow: "rgba(20, 184, 166, 0.45)", icon: "fa-bolt" },
    super_admin: { label: "🛡️ سوبر أدمن", gradient: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)", glow: "rgba(59, 130, 246, 0.45)", icon: "fa-star" },
    admin: { label: "🔰 إداري النخبة", gradient: "linear-gradient(135deg, #0369a1, #0ea5e9, #38bdf8)", glow: "rgba(14, 165, 233, 0.4)", icon: "fa-award" },
    vip_diamond: { label: "💠 VIP ماسي", gradient: "linear-gradient(135deg, #0284c7, #38bdf8, #e0f2fe)", glow: "rgba(56, 189, 248, 0.55)", icon: "fa-gem" },
    vip_royal: { label: "👑 VIP ملكي", gradient: "linear-gradient(135deg, #7e22ce, #c084fc, #f472b6)", glow: "rgba(192, 132, 252, 0.5)", icon: "fa-crown" },
    vip_gold: { label: "✨ VIP ذهبي", gradient: "linear-gradient(135deg, #b45309, #eab308, #fde047)", glow: "rgba(234, 179, 8, 0.45)", icon: "fa-star" },
    vip_silver: { label: "🥈 VIP فضي", gradient: "linear-gradient(135deg, #475569, #94a3b8, #e2e8f0)", glow: "rgba(148, 163, 184, 0.4)", icon: "fa-medal" }
  };

  let attachedRoom = null;
  let lastEntranceId = null;
  let hasAnnouncedSelf = false;
  const fxQueue = [];
  let isShowingFx = false;

  function injectEntranceStyles() {
    if (document.getElementById("cc-vip-entrance-styles")) return;
    const style = document.createElement("style");
    style.id = "cc-vip-entrance-styles";
    style.textContent = `
      #cc-vip-entrance-stage {
        position: fixed;
        top: 64px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9998;
        pointer-events: none;
        width: min(92vw, 480px);
        direction: rtl;
      }
      .cc-vip-banner {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 18px;
        border-radius: 16px;
        color: #ffffff;
        backdrop-filter: blur(10px);
        border: 1.5px solid rgba(255, 255, 255, 0.45);
        animation: ccVipSlideIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards,
                   ccVipFadeOut 0.5s ease 4s forwards;
        overflow: hidden;
        position: relative;
      }
      .cc-vip-banner::after {
        content: "";
        position: absolute;
        top: 0;
        left: -100%;
        width: 60%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
        animation: ccVipShine 1.8s ease-in-out 0.4s infinite;
      }
      .cc-vip-avatar {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        object-fit: cover;
        border: 2.5px solid #ffffff;
        flex-shrink: 0;
        background: rgba(15, 23, 42, 0.4);
      }
      @keyframes ccVipSlideIn {
        0% { opacity: 0; transform: translateY(-28px) scale(0.92); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes ccVipFadeOut {
        0% { opacity: 1; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(-18px) scale(0.95); }
      }
      @keyframes ccVipShine {
        0% { left: -100%; }
        100% { left: 160%; }
      }
    `;
    document.head.appendChild(style);
  }

  function playRoyalChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.09);
        gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.09 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.09);
        osc.stop(ctx.currentTime + i * 0.09 + 0.46);
      });
    } catch (_) {}
  }

  function processQueue() {
    if (isShowingFx || fxQueue.length === 0) return;
    isShowingFx = true;

    const item = fxQueue.shift();
    let stage = document.getElementById("cc-vip-entrance-stage");
    if (!stage) {
      stage = document.createElement("div");
      stage.id = "cc-vip-entrance-stage";
      document.body.appendChild(stage);
    }

    const styleCfg = RANK_STYLES[item.rank] || RANK_STYLES.vip_gold;
    const avatar = item.avatarUrl || "https://ui-avatars.com/api/?name=" + encodeURIComponent(item.name || "VIP") + "&background=0f172a&color=fbbf24";

    stage.innerHTML = `
      <div class="cc-vip-banner" style="background:${styleCfg.gradient};box-shadow:0 14px 35px ${styleCfg.glow};">
        <img src="${avatar}" class="cc-vip-avatar" alt="VIP">
        <div style="flex:1;min-width:0;">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.3px;opacity:0.95;">
            <i class="fas ${styleCfg.icon}"></i> ${styleCfg.label} — حضور ملكي
          </div>
          <div style="font-size:15px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">
            تشرفت الغرفة بدخول ${item.name}
          </div>
        </div>
      </div>
    `;

    playRoyalChime();

    setTimeout(() => {
      if (stage) stage.innerHTML = "";
      isShowingFx = false;
      processQueue();
    }, 4550);
  }

  function getActiveRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function triggerEntranceBroadcast(profileOverride) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const p = profileOverride || window.currentUserProfile;
    if (!p || !p.uid) return;

    const rankKey = String(p.rank || "").toLowerCase();
    if (!RANK_STYLES[rankKey]) return;

    const roomId = getActiveRoomId();
    const db = firebase.database();
    const eventId = `${p.uid}_${Date.now()}`;

    const entRef = window.CCDB ? window.CCDB.ref(`rooms/${roomId}/vip_entrance`) : window.__ccRef(`rooms/${targetRoomId}/vip_entrance`);
    if (entRef) entRef.set({
      id: eventId,
      uid: p.uid,
      name: p.name || "عضو النخبة",
      rank: rankKey,
      avatarUrl: p.avatarUrl || "",
      timestamp: Date.now()
    });

    const styleCfg = RANK_STYLES[rankKey];
    const msgRef = window.CCDB ? window.CCDB.ref(`rooms/${roomId}/messages`) : window.__ccRef(`rooms/${roomId}/messages`);
    if (msgRef) msgRef.push({
      uid: "system_entrance",
      name: "✨ استقبال النخبة",
      text: `${styleCfg.label} | رحّبوا جميعاً بانضمام «${p.name || "عضو النخبة"}» إلى الغرفة!`,
      isSystem: true,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
  }

  function attachEntranceListener() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const roomId = getActiveRoomId();
    if (attachedRoom === roomId) return;

    const db = firebase.database();
    const subKey = "vip_entrance:room_listener";
    if (attachedRoom) {
      if (window.CCDB && typeof window.CCDB.off === "function") {
        window.CCDB.off(subKey, `rooms/${attachedRoom}/vip_entrance`);
      } else {
        window.__ccRef(`rooms/${attachedRoom}/vip_entrance`).off();
      }
    }
    attachedRoom = roomId;

    const handleEntrance = (snap) => {
      const data = snap.val();
      if (!data || !data.id || data.id === lastEntranceId) return;
      // تجاهل الأحداث القديمة الأقدم من 15 ثانية
      if (Date.now() - Number(data.timestamp || 0) > 15000) {
        lastEntranceId = data.id;
        return;
      }
      lastEntranceId = data.id;
      fxQueue.push(data);
      processQueue();
    };
    const targetRoomId = (typeof currentRoom !== "undefined" && currentRoom) || window.currentRoom || window.currentRoomId || roomId || "general";
    if (window.CCDB && typeof window.CCDB.on === "function") {
      window.CCDB.on(`vip_entrance_${targetRoomId}`, `rooms/${targetRoomId}/vip_entrance`, "value", handleEntrance);
    } else if (!window.__ccVipEntranceBound_${targetRoomId}) {
      window.__ccRef(`rooms/${targetRoomId}/vip_entrance`).on("value", handleEntrance);
    }
  }

  function watchOwnProfileForEntrance() {
    if (hasAnnouncedSelf) return;
    const p = window.currentUserProfile;
    if (p && p.uid && p.rank) {
      hasAnnouncedSelf = true;
      setTimeout(() => triggerEntranceBroadcast(p), 1200);
    }
  }

  function bindTestCommand() {
    const roomId = (typeof currentRoom !== "undefined" && currentRoom) || window.currentRoom || window.currentRoomId || "general";
    const input = document.getElementById("chat-msg-input");
    if (!input || input.dataset.ccEntranceCmdBound) return;
    input.dataset.ccEntranceCmdBound = "1";

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim() === "!دخول") {
        setTimeout(() => {
          triggerEntranceBroadcast(window.currentUserProfile);
        }, 50);
      }
    });
    const targetRoomId = (typeof currentRoom !== "undefined" && currentRoom) || window.currentRoom || window.currentRoomId || roomId || "general";
    if (window.CCDB && typeof window.CCDB.on === "function") {
      window.CCDB.on(`vip_entrance_${targetRoomId}`, `rooms/${targetRoomId}/vip_entrance`, "value", handleEntrance);
    } else if (!window.__ccVipEntranceBound_${targetRoomId}) {
      window.__ccRef(`rooms/${targetRoomId}/vip_entrance`).on("value", handleEntrance);
    }
  }

  function initVipEntranceFx() {
    injectEntranceStyles();
    attachEntranceListener();
    watchOwnProfileForEntrance();
    bindTestCommand();
    setInterval(() => { attachEntranceListener(); }, 20000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVipEntranceFx);
  } else {
    initVipEntranceFx();
  }

  window.VipEntranceModule = {
    trigger: () => triggerEntranceBroadcast(window.currentUserProfile)
  };
})();
