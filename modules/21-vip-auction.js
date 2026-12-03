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
 * الوحدة 21: نظام مزاد الألقاب والشارات النادرة (VIP Auction)
 * متوافق مع Firebase Realtime Database ومحفظة الذهب والروبي لشات النخبة VIP
 */
(function () {
  let activeAuction = null;
  let timerInterval = null;

  function injectAuctionStyles() {
    if (document.getElementById("cc-auction-styles")) return;
    const style = document.createElement("style");
    style.id = "cc-auction-styles";
    style.textContent = `
      #cc-auction-overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.68);
        backdrop-filter: blur(5px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10050;
        padding: 16px;
        direction: rtl;
      }
      .cc-auction-card {
        background: var(--cc-panel-bg, #ffffff);
        color: #0f172a;
        width: 100%;
        max-width: 460px;
        border-radius: 18px;
        padding: 20px;
        box-shadow: 0 24px 50px rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(245, 130, 32, 0.35);
      }
      body.dark-theme .cc-auction-card {
        background: #1e293b;
        color: #f8fafc;
      }
      .cc-auction-hero {
        background: linear-gradient(135deg, rgba(245, 130, 32, 0.14), rgba(59, 153, 216, 0.14));
        border: 1px solid rgba(245, 130, 32, 0.3);
        border-radius: 14px;
        padding: 16px;
        text-align: center;
        margin-bottom: 14px;
      }
      .cc-auction-timer {
        display: inline-block;
        background: #0f172a;
        color: #fbbf24;
        font-family: monospace;
        font-size: 16px;
        font-weight: 800;
        padding: 4px 12px;
        border-radius: 8px;
        margin-top: 8px;
      }
      .cc-auction-btn {
        border: none;
        border-radius: 10px;
        padding: 9px 14px;
        font-weight: 800;
        font-size: 13px;
        cursor: pointer;
        transition: transform 0.15s ease, opacity 0.15s ease;
      }
      .cc-auction-btn:hover { transform: translateY(-1px); opacity: 0.92; }
    `;
    document.head.appendChild(style);
  }

  function getCurrentUserUid() {
    if (window.currentUserProfile && window.currentUserProfile.uid) return window.currentUserProfile.uid;
    if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
      return firebase.auth().currentUser.uid;
    }
    return null;
  }

  function getActiveRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function canManageAuction() {
    const profile = window.currentUserProfile || {};
    const rank = String(profile.rank || "").toLowerCase();
    const allowed = ["vip_royal", "vip_diamond", "mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"];
    return allowed.includes(rank) || !rank;
  }

  function formatRemaining(endTime) {
    const diff = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
    const m = String(Math.floor(diff / 60)).padStart(2, "0");
    const s = String(diff % 60).padStart(2, "0");
    return diff > 0 ? `${m}:${s}` : "انتهى المزاد";
  }

  function ensureDockButton() {
    const dock = document.getElementById("cc-bottom-dock");
    if (!dock || document.getElementById("cc-dock-auction-btn")) return;

    const btn = document.createElement("button");
    btn.id = "cc-dock-auction-btn";
    btn.type = "button";
    btn.className = dock.querySelector("button")?.className || "";
    btn.style.cssText = "display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;background:transparent;border:none;color:inherit;font-size:11px;font-weight:700;padding:4px 8px;";
    btn.innerHTML = `<i class="fas fa-gavel" style="font-size:14px;color:#fbbf24;"></i><span>المزاد</span>`;
    btn.addEventListener("click", openAuctionModal);

    const storeBtn = Array.from(dock.querySelectorAll("button")).find((b) => b.textContent.includes("المتجر") || b.textContent.includes("الألعاب"));
    if (storeBtn && storeBtn.parentNode === dock) {
      dock.insertBefore(btn, storeBtn.nextSibling);
    } else {
      dock.appendChild(btn);
    }
  }

  function placeBid(bidAmount) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const uid = getCurrentUserUid();
    if (!uid) return alert("يرجى تسجيل الدخول للمشاركة في المزاد.");
    if (!activeAuction || !activeAuction.active || Date.now() >= activeAuction.endTime) {
      return alert("لا يوجد مزاد نشط حالياً.");
    }

    const amount = Number(bidAmount);
    const minNext = Number(activeAuction.currentBid || 0) + 50;
    if (isNaN(amount) || amount < minNext) {
      return alert(`الحد الأدنى للمزايدة الحالية هو ${minNext} ذهب.`);
    }

    const db = firebase.database();
    const profileRef = window.__ccRef(`profiles/${uid}`);

    profileRef.once("value").then((snap) => {
      const profile = snap.val() || {};
      const myCoins = Number(profile.coins || 0);
      if (myCoins < amount) {
        return alert(`رصيدك الحالي (${myCoins} ذهب) لا يكفي لهذه المزايدة.`);
      }

      // خصم المبلغ من المزايد الجديد
      profileRef.update({ coins: myCoins - amount });

      // إرجاع الذهب للمزايد السابق إن وجد
      if (activeAuction.leaderUid && activeAuction.leaderUid !== uid && activeAuction.currentBid > 0) {
        const prevRef = window.__ccRef(`profiles/${activeAuction.leaderUid}/coins`);
        prevRef.once("value").then((pSnap) => {
          prevRef.set(Number(pSnap.val() || 0) + Number(activeAuction.currentBid || 0));
        });
      }

      const bidderName = profile.name || window.currentUserProfile?.name || "عضو النخبة";
      window.__ccRef("auctions/active").update({
        currentBid: amount,
        leaderUid: uid,
        leaderName: bidderName,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
      });

      const roomId = getActiveRoomId();
      window.__ccRef(`rooms/${roomId}/messages`).push({
        uid: "system_auction",
        name: "🔨 مزاد النخبة",
        text: `زايد ${bidderName} بمبلغ ${amount} 🪙 على «${activeAuction.itemTitle}»!`,
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      });
    });
  }

  function startNewAuction(itemTitle, startPrice, durationMinutes) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    if (!canManageAuction()) return alert("بدء مزاد جديد متاح للمشرفين ورتب VIP العليا.");

    const db = firebase.database();
    const durationMs = Math.max(1, Number(durationMinutes || 5)) * 60 * 1000;
    const price = Math.max(50, Number(startPrice || 100));
    const title = itemTitle.trim() || "👑 لقب إمبراطور النخبة (7 أيام)";

    window.__ccRef("auctions/active").set({
      active: true,
      itemTitle: title,
      currentBid: price,
      leaderUid: "",
      leaderName: "لا يوجد مزايد بعد",
      endTime: Date.now() + durationMs,
      createdAt: firebase.database.ServerValue.TIMESTAMP
    });

    const roomId = getActiveRoomId();
    window.__ccRef(`rooms/${roomId}/messages`).push({
      uid: "system_auction",
      name: "🔨 مزاد النخبة",
      text: `بدأ الآن مزاد نادر على «${title}» بسعر افتتاحي ${price} 🪙! افتح المزاد من الشريط السفلي للمنافسة.`,
      isSystem: true,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
  }

  function renderAuctionModalContent() {
    const body = document.getElementById("cc-auction-modal-body");
    if (!body) return;

    const isRunning = activeAuction && activeAuction.active && Date.now() < activeAuction.endTime;
    const nextMin = isRunning ? Number(activeAuction.currentBid || 0) + 50 : 100;

    body.innerHTML = `
      ${isRunning ? `
        <div class="cc-auction-hero">
          <div style="font-size:12px;font-weight:700;color:#f58220;">🔥 المعروض حالياً في المزاد</div>
          <div style="font-size:18px;font-weight:900;margin:6px 0;">${activeAuction.itemTitle}</div>
          <div style="font-size:14px;">أعلى مزايدة: <strong style="color:#16a34a;">${activeAuction.currentBid} 🪙</strong></div>
          <div style="font-size:12px;opacity:0.85;margin-top:3px;">المتصدر الحالي: <strong>${activeAuction.leaderName}</strong></div>
          <div class="cc-auction-timer" id="cc-auction-countdown">${formatRemaining(activeAuction.endTime)}</div>
        </div>

        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <input type="number" id="cc-bid-input" min="${nextMin}" step="50" value="${nextMin}" style="flex:1;padding:9px 12px;border-radius:10px;border:1.5px solid #93c5fd;font-weight:800;font-size:14px;background:#fff;color:#0f172a;">
          <button type="button" id="cc-place-bid-btn" class="cc-auction-btn" style="background:#22c55e;color:#fff;">
            <i class="fas fa-gavel"></i> زايد الآن
          </button>
        </div>
      ` : `
        <div class="cc-auction-hero">
          <div style="font-size:15px;font-weight:800;">لا يوجد مزاد مفتوح في هذه اللحظة</div>
          ${activeAuction && activeAuction.leaderName && activeAuction.leaderUid ? `
            <div style="font-size:13px;margin-top:6px;color:#16a34a;">
              🏆 آخر فائز: <strong>${activeAuction.leaderName}</strong> بمبلغ ${activeAuction.currentBid} 🪙 على «${activeAuction.itemTitle}»
            </div>
          ` : `<div style="font-size:12px;opacity:0.75;margin-top:4px;">ترقب انطلاق المزاد القادم على الألقاب والشارات الحصرية!</div>`}
        </div>
      `}

      ${canManageAuction() ? `
        <div style="border-top:1px solid rgba(148,163,184,0.25);padding-top:12px;margin-top:8px;">
          <div style="font-size:12px;font-weight:800;margin-bottom:8px;color:#3b99d8;">
            <i class="fas fa-plus-circle"></i> طرح عنصر جديد في المزاد (للمشرفين والـ VIP)
          </div>
          <input type="text" id="cc-new-auction-title" placeholder="اسم اللقب أو الشارة (مثال: 💎 إطار الماس الملكي)" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.4);margin-bottom:8px;background:transparent;color:inherit;font-size:13px;">
          <div style="display:flex;gap:8px;margin-bottom:10px;">
            <input type="number" id="cc-new-auction-price" placeholder="سعر البداية (ذهب)" value="200" style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.4);background:transparent;color:inherit;font-size:13px;">
            <input type="number" id="cc-new-auction-mins" placeholder="المدة (دقائق)" value="5" style="width:110px;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.4);background:transparent;color:inherit;font-size:13px;">
          </div>
          <button type="button" id="cc-create-auction-btn" class="cc-auction-btn" style="width:100%;background:#f58220;color:#fff;">
            <i class="fas fa-rocket"></i> إطلاق المزاد للجميع
          </button>
        </div>
      ` : ""}
    `;

    const bidBtn = document.getElementById("cc-place-bid-btn");
    if (bidBtn) {
      bidBtn.addEventListener("click", () => {
        const val = document.getElementById("cc-bid-input").value;
        placeBid(val);
      });
    }

    const createBtn = document.getElementById("cc-create-auction-btn");
    if (createBtn) {
      createBtn.addEventListener("click", () => {
        const t = document.getElementById("cc-new-auction-title").value;
        const p = document.getElementById("cc-new-auction-price").value;
        const m = document.getElementById("cc-new-auction-mins").value;
        startNewAuction(t, p, m);
      });
    }
  }

  function openAuctionModal() {
    const existing = document.getElementById("cc-auction-overlay");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "cc-auction-overlay";
    overlay.innerHTML = `
      <div class="cc-auction-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:16px;font-weight:900;display:flex;align-items:center;gap:8px;">
            <i class="fas fa-gavel" style="color:#f58220;"></i>
            <span>مزاد النخبة للألقاب والشارات النادرة</span>
          </h3>
          <button type="button" id="cc-auction-close" style="background:none;border:none;font-size:20px;cursor:pointer;color:inherit;">&times;</button>
        </div>
        <div id="cc-auction-modal-body"></div>
      </div>
    `;

    document.body.appendChild(overlay);
    renderAuctionModalContent();

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        clearInterval(timerInterval);
        overlay.remove();
      }
    });
    document.getElementById("cc-auction-close").addEventListener("click", () => {
      clearInterval(timerInterval);
      overlay.remove();
    });

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      const cd = document.getElementById("cc-auction-countdown");
      if (cd && activeAuction) {
        cd.textContent = formatRemaining(activeAuction.endTime);
        if (Date.now() >= activeAuction.endTime) {
          renderAuctionModalContent();
        }
      }
    }, 1000);
  }

  function listenAuctionState() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    firebase.database().ref("auctions/active").on("value", (snap) => {
      activeAuction = snap.val() || null;
      if (document.getElementById("cc-auction-overlay")) {
        renderAuctionModalContent();
      }
    });
  }

  function initVipAuction() {
    injectAuctionStyles();
    ensureDockButton();
    listenAuctionState();
    setInterval(ensureDockButton, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVipAuction);
  } else {
    initVipAuction();
  }

  window.VipAuctionModule = { openAuctionModal, placeBid, startNewAuction };
})();
