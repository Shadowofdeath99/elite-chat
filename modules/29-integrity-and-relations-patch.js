/**
 * الوحدة 29: إصلاح الأزرار الميتة + إكمال العلاقات الناقصة في Firebase + تعقيم المدخلات
 */
(function () {
    const safeEsc = (str) => {
        if (typeof window.ccSafeEscapeHtml === "function") return window.ccSafeEscapeHtml(str);
        return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
    };

    // 1. إحياء الأزرار الميتة في index.html
    window.switchMainTab = window.switchMainTab || function (tabName) {
        const chat = document.getElementById("center-chat");
        const wall = document.getElementById("center-wall");
        const shop = document.getElementById("center-shop");
        [chat, wall, shop].forEach(el => { if (el) el.style.display = "none"; });
        if (tabName === "wall" && wall) { wall.style.display = "block"; if (window.LiveNotificationsWall?.openWallModal) window.LiveNotificationsWall.openWallModal(); }
        else if (tabName === "shop" && shop) { shop.style.display = "block"; if (window.CodyModalsSuite?.openFullStore) window.CodyModalsSuite.openFullStore(); }
        else if (chat) { chat.style.display = "flex"; }
    };

    window.toggleAsidePanel = window.toggleAsidePanel || function (forceState) {
        const col = document.getElementById("cc-right-users-col") || document.querySelector("aside");
        if (!col) return;
        const isHidden = col.style.display === "none" || col.classList.contains("hidden");
        const show = typeof forceState === "boolean" ? forceState : isHidden;
        col.style.display = show ? "flex" : "none";
        col.classList.toggle("hidden", !show);
    };

    window.toggleTopRichDropdown = window.toggleTopRichDropdown || function () {
        if (window.CodyModalsSuite?.toggleProfileDropdown) {
            window.CodyModalsSuite.toggleProfileDropdown();
        } else {
            const bar = document.getElementById("cc-top-circles-bar");
            if (bar) bar.classList.toggle("hidden");
        }
    };

    // 2. إحياء دوال البلاغات وتقييم البروفايل والألبوم
    window.WhisperReportsModule = window.WhisperReportsModule || {};
    if (typeof window.WhisperReportsModule.submitReport !== "function") {
        window.WhisperReportsModule.submitReport = function (targetUid, reasonText) {
            const uid = window.currentUser?.uid;
            if (!uid) return;
            const reason = reasonText || document.getElementById("report-reason-input")?.value?.trim() || "مخالفة قوانين الغرفة";
            __ccRef("admin_reports").push({
                fromUid: uid,
                fromName: window.currentUser.name || "عضو",
                targetUid: targetUid || "unknown",
                reason: safeEsc(reason),
                roomId: window.currentRoom || "general",
                timestamp: Date.now()
            }).then(() => {
                if (typeof window.showToast === "function") window.showToast("✅ تم إرسال البلاغ للإدارة بنجاح");
                document.getElementById("report-modal")?.remove();
            });
        };
    }

    window.ProfileSystemModule = window.ProfileSystemModule || {};
    if (typeof window.ProfileSystemModule.rateUserProfile !== "function") {
        window.ProfileSystemModule.rateUserProfile = function (targetUid, stars = 5) {
            const uid = window.currentUser?.uid;
            if (!uid || !targetUid || uid === targetUid) return;
            __ccRef(`profiles/${targetUid}/ratings/${uid}`).set({
                stars: Math.min(5, Math.max(1, Number(stars) || 5)),
                by: window.currentUser.name || "عضو",
                timestamp: Date.now()
            }).then(() => {
                if (typeof window.showToast === "function") window.showToast("⭐ تم تسجيل تقييمك للبروفايل");
            });
        };
    }

    if (typeof window.ProfileSystemModule.likeAlbumPhoto !== "function") {
        window.ProfileSystemModule.likeAlbumPhoto = function (targetUid, photoId) {
            const uid = window.currentUser?.uid;
            if (!uid || !targetUid || !photoId) return;
            __ccRef(`profiles/${targetUid}/album/${photoId}/likes/${uid}`).set(true).then(() => {
                if (typeof window.showToast === "function") window.showToast("❤️ تم الإعجاب بالصورة");
            });
        };
    }

    // 3. إكمال العلاقات الناقصة في Firebase (duels, warnings, global_alerts, stories)
    window.publishNewStory = function (text, bgGradient) {
        const u = window.currentUser;
        if (!u || !u.uid) return;
        const clean = safeEsc((text || "").trim());
        if (!clean) return;
        __ccRef("stories").push({
            uid: u.uid,
            name: u.name || "عضو",
            avatarUrl: u.avatarUrl || "",
            text: clean,
            bg: bgGradient || "linear-gradient(135deg, #1e293b, #0f172a)",
            timestamp: Date.now(),
            expiresAt: Date.now() + 24 * 60 * 60 * 1000
        }).then(() => {
            if (typeof window.showToast === "function") window.showToast("✨ تم نشر قصتك لمدة 24 ساعة");
        });
    };

    function bindMissingRealtimeRelations(uid) {
        if (!uid || typeof __ccRef !== "function") return;

        // أ) استقبال تحديات الرهان بالذهب (duels)
        __ccRef(`duels/${uid}`).limitToLast(5).on("child_added", (snap) => {
            const d = snap.val();
            if (!d || d.status || (Date.now() - (d.timestamp || 0)) > 120000) return;
            const amount = Number(d.amount) || 50;
            const accept = confirm(`⚔️ تحدي رهان جديد من (${d.fromName || "عضو"}) بقيمة ${amount} ذهب! هل تقبل التحدي؟`);
            if (!accept) {
                snap.ref.update({ status: "rejected" });
                return;
            }
            __ccRef(`profiles/${uid}/coins`).once("value", (cSnap) => {
                const myCoins = Number(cSnap.val()) || 0;
                if (myCoins < amount) {
                    alert("رصيدك من الذهب لا يكفي لقبول هذا التحدي!");
                    snap.ref.update({ status: "insufficient" });
                    return;
                }
                const iWin = Math.random() >= 0.5;
                const winnerUid = iWin ? uid : d.fromUid;
                const loserUid = iWin ? d.fromUid : uid;
                const winnerName = iWin ? (window.currentUser?.name || "عضو") : d.fromName;

                __ccRef(`profiles/${winnerUid}/coins`).transaction(v => (Number(v) || 0) + amount);
                __ccRef(`profiles/${loserUid}/coins`).transaction(v => Math.max(0, (Number(v) || 0) - amount));
                snap.ref.update({ status: "completed", winnerUid });

                __ccRef(`rooms/${window.currentRoom || "general"}/messages`).push({
                    uid: "system",
                    name: "⚔️ حلبة التحديات",
                    text: `فاز ${safeEsc(winnerName)} في تحدي الرهان وحصل على ${amount} ذهب!`,
                    isSystem: true,
                    timestamp: Date.now()
                });
            });
        });

        // ب) استقبال التحذيرات الإدارية الحية (warnings)
        __ccRef(`warnings/${uid}`).limitToLast(3).on("child_added", (snap) => {
            const w = snap.val();
            if (!w || w.seen) return;
            snap.ref.update({ seen: true });
            alert(`⚠️ تنبيه إداري رسمي:\n${w.reason || "يرجى الالتزام بقوانين الدردشة"}`);
        });

        // ج) استقبال التنبيهات العامة من الإدارة (global_alerts)
        __ccRef("global_alerts").limitToLast(1).on("child_added", (snap) => {
            const a = snap.val();
            if (!a || (Date.now() - (a.timestamp || 0)) > 60000) return;
            if (typeof window.showToast === "function") {
                window.showToast(`📢 إعلان إداري: ${safeEsc(a.text || a.message || "")}`);
            }
        });
    }
        // د) مستمع حي لآخر مزاد نشط (auctions)
        __ccRef("auctions").limitToLast(1).on("child_added", (snap) => {
            const auc = snap.val();
            if (!auc || !auc.title || (Date.now() - (auc.timestamp || 0)) > 120000) return;
            if (typeof window.showToast === "function") {
                window.showToast(`🔨 مزاد VIP جديد: ${safeEsc(auc.title)} (الافتتاح: ${Number(auc.startPrice) || 100} ذهب)`);
            }
        });

    // 4. إكمال علاقتي admin_config و user_behavior
    window.trackUserBehavior = function (actionName, meta = {}) {
        const uid = window.currentUser?.uid;
        if (!uid || typeof __ccRef !== "function" || !actionName) return;
        __ccRef(`user_behavior/${uid}`).push({
            action: safeEsc(String(actionName)),
            roomId: window.currentRoom || "general",
            meta: typeof meta === "object" && meta !== null ? meta : {},
            timestamp: Date.now()
        }).catch(() => {});
    };

    function bindAdminAndBehavior(uid) {
        if (!uid || typeof __ccRef !== "function") return;
        __ccRef("admin_config").limitToLast(50).on("value", (snap) => {
            const cfg = snap.val();
            if (!cfg || typeof cfg !== "object") return;
            window.ELITE_ADMIN_CONFIG = cfg;
            if (cfg.maintenanceMode && typeof window.showToast === "function") {
                window.showToast("⚠️ وضع الصيانة الإدارية مفعّل حالياً");
            }
        });
        window.trackUserBehavior("session_active", { name: window.currentUser?.name || "" });
    }
    if (window.currentUser?.uid) bindAdminAndBehavior(window.currentUser.uid);
    if (window.auth && typeof window.auth.onAuthStateChanged === "function") {
        window.auth.onAuthStateChanged((authUser) => {
            if ((typeof (window.currentUser || null) !== "undefined" ? (window.currentUser || null) : (window.currentUser || null))) { bindMissingRealtimeRelations(user.uid); bindAdminAndBehavior(user.uid); }
        });
    }
})();

// أداة مساعدة لتحديد عدد السجلات المجلوبة وحماية الأداء
window.ccSafeLimitedRef = function (dbPath, limit = 60) {
    if (typeof __ccRef !== "function") return null;
    return __ccRef(dbPath).limitToLast(limit);
};

;(function __ccEnsureOpenRoomsBrowser() {
  try {
    window.CodyModalsSuite = window.CodyModalsSuite || {};
    if (typeof window.CodyModalsSuite.openRoomsBrowser !== "function") {
      window.CodyModalsSuite.openRoomsBrowser = function () {
        try {
          if (typeof window.switchMainTab === "function") window.switchMainTab("chat");
          const el = document.getElementById("rooms-list") || document.querySelector("[data-rooms-browser]");
          if (el && typeof el.scrollIntoView === "function") {
            el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
          if (typeof window.showToast === "function") window.showToast("🏠 قائمة الغرف جاهزة");
        } catch (err) {
          console.warn("[openRoomsBrowser]", err?.message || err);
        }
      };
    }
  } catch (err) {
    console.warn("[__ccEnsureOpenRoomsBrowser]", err?.message || err);
  }
})();

;(function __ccPlainNameHelper() {
  function extractPlainName(raw) {
    if (raw == null) return "";
    const str = String(raw);
    if (!str.includes("<")) return str.trim();
    try {
      const tmp = document.createElement("div");
      tmp.innerHTML = str;
      return (tmp.textContent || tmp.innerText || "").replace(/s+/g, " ").trim();
    } catch (_) {
      return str.replace(/<[^>]*>/g, " ").replace(/s+/g, " ").trim();
    }
  }
  window.ccPlainDisplayName = extractPlainName;
})();
