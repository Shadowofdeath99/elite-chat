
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
 * الوحدة 27 (الإصدار الاحترافي المتكامل): مركز القيادة والتحكم المطلق (ACP Pro Command Center)
 * - تخطيط Dashboard احترافي (قائمة جانبية يمين + منطقة عمل عريضة يسار + إحصائيات لحظية)
 * - تحكم كامل في: النظام والصيانة، الأعضاء والترقيات، العقوبات الزمنية، البلاغات، الغرف، البوتات، البث العاجل، والسجلات
 * - معزول بالكامل بـ CSS خاص وخالٍ من حلقات setInterval الثقيلة
 */
(function () {
  const SPECIAL_RANKS = [
    { value: "guest", label: "👻 زائر (Guest)" },
    { value: "member", label: "👤 عضو مسجل (Member)" },
    { value: "vip_silver", label: "🥈 VIP فضي (VIP Silver)" },
    { value: "vip_gold", label: "✨ VIP ذهبي (VIP Gold)" },
    { value: "vip_royal", label: "👑 VIP ملكي (VIP Royal)" },
    { value: "vip_diamond", label: "💠 VIP ماسي (VIP Diamond)" },
    { value: "mod", label: "🛡️ مشرف (Moderator)" },
    { value: "smart_admin", label: "⚡ مشرف ذكي (Smart Admin)" },
    { value: "admin", label: "🔰 إداري (Admin)" },
    { value: "super_admin", label: "🌟 سوبر أدمن (Super Admin)" },
    { value: "co_owner", label: "🔱 شريك الإدارة (Co-Owner)" },
    { value: "owner", label: "👑 مالك (Owner)" },
    { value: "honor_owner", label: "💎 أونر شرفي (Honor Owner)" },
    { value: "founder", label: "👑 مؤسس المنصة (Founder)" }
  ];

  const DURATION_OPTIONS = [
    { ms: 5 * 60 * 1000, label: "5 دقائق" },
    { ms: 15 * 60 * 1000, label: "15 دقيقة" },
    { ms: 60 * 60 * 1000, label: "1 ساعة" },
    { ms: 6 * 60 * 60 * 1000, label: "6 ساعات" },
    { ms: 24 * 60 * 60 * 1000, label: "24 ساعة (يوم)" },
    { ms: 3 * 24 * 60 * 60 * 1000, label: "3 أيام" },
    { ms: 7 * 24 * 60 * 60 * 1000, label: "7 أيام (أسبوع)" },
    { ms: 30 * 24 * 60 * 60 * 1000, label: "30 يوماً (شهر)" },
    { ms: 0, label: "دائم (بدون انتهاء)" }
  ];

  let guardStarted = false;

  function injectProAcpStyles() {
    const old = document.getElementById("cc-stable-acp-css");
    if (old) old.remove();
    if (document.getElementById("cc-pro-acp-css")) return;

    const style = document.createElement("style");
    style.id = "cc-pro-acp-css";
    style.textContent = `
      #cc-full-acp-overlay, #cc-direct-member-admin-overlay {
        position: fixed !important;
        inset: 0 !important;
        background: rgba(9, 13, 22, 0.84) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        z-index: 99999 !important;
        padding: 12px !important;
        direction: rtl !important;
        box-sizing: border-box !important;
      }
      .cc-acp-shell {
        background: #f8fafc !important;
        color: #0f172a !important;
        width: 1060px !important;
        max-width: 97vw !important;
        height: 86vh !important;
        max-height: 760px !important;
        display: flex !important;
        flex-direction: column !important;
        border-radius: 18px !important;
        box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6) !important;
        border: 1px solid #cbd5e1 !important;
        overflow: hidden !important;
        font-family: 'Cairo', sans-serif !important;
      }
      body.dark-theme .cc-acp-shell {
        background: #0f172a !important;
        color: #f1f5f9 !important;
        border-color: #1e293b !important;
      }
      .cc-acp-topbar {
        display: flex !important;
        justify-content: space-between !important;
        align-items: center !important;
        padding: 12px 20px !important;
        background: linear-gradient(135deg, #090d16 0%, #172554 55%, #1e3a8a 100%) !important;
        color: #ffffff !important;
        border-bottom: 1px solid rgba(251, 191, 36, 0.3) !important;
        flex-shrink: 0 !important;
      }
      .cc-acp-kpis {
        display: grid !important;
        grid-template-columns: repeat(4, 1fr) !important;
        gap: 10px !important;
        padding: 10px 16px !important;
        background: #ffffff !important;
        border-bottom: 1px solid #e2e8f0 !important;
        flex-shrink: 0 !important;
      }
      body.dark-theme .cc-acp-kpis {
        background: #131c31 !important;
        border-bottom-color: #1e293b !important;
      }
      .cc-kpi-card {
        padding: 8px 12px !important;
        border-radius: 10px !important;
        background: #f1f5f9 !important;
        border: 1px solid #e2e8f0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
      }
      body.dark-theme .cc-kpi-card {
        background: #1e293b !important;
        border-color: #334155 !important;
      }
      .cc-acp-workspace {
        display: flex !important;
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow: hidden !important;
      }
      .cc-acp-sidebar {
        width: 215px !important;
        flex-shrink: 0 !important;
        background: #ffffff !important;
        border-left: 1px solid #e2e8f0 !important;
        padding: 10px 8px !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 4px !important;
        overflow-y: auto !important;
      }
      body.dark-theme .cc-acp-sidebar {
        background: #111827 !important;
        border-left-color: #1e293b !important;
      }
      .cc-acp-nav-item {
        width: 100% !important;
        text-align: right !important;
        padding: 9px 12px !important;
        border-radius: 10px !important;
        border: none !important;
        background: transparent !important;
        color: inherit !important;
        font-weight: 700 !important;
        font-size: 12px !important;
        cursor: pointer !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        transition: background 0.15s !important;
      }
      .cc-acp-nav-item:hover {
        background: rgba(37, 99, 235, 0.08) !important;
      }
      .cc-acp-nav-item.active {
        background: linear-gradient(135deg, #2563eb, #1d4ed8) !important;
        color: #ffffff !important;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3) !important;
      }
      .cc-acp-main {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        padding: 16px !important;
        overflow-y: auto !important;
      }
      .cc-acp-card {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        border-radius: 12px !important;
        padding: 14px !important;
        margin-bottom: 12px !important;
      }
      body.dark-theme .cc-acp-card {
        background: #1e293b !important;
        border-color: #334155 !important;
      }
      .cc-acp-row {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        padding: 10px 12px !important;
        border-radius: 10px !important;
        background: rgba(59, 130, 246, 0.06) !important;
        border: 1px solid rgba(59, 130, 246, 0.18) !important;
        margin-bottom: 8px !important;
      }
      .cc-acp-input, .cc-acp-select {
        padding: 8px 10px !important;
        border-radius: 8px !important;
        border: 1px solid #94a3b8 !important;
        background: #ffffff !important;
        color: #0f172a !important;
        font-size: 12px !important;
        font-family: inherit !important;
        box-sizing: border-box !important;
      }
      .cc-acp-btn {
        padding: 6px 11px !important;
        border-radius: 7px !important;
        border: none !important;
        font-weight: 800 !important;
        font-size: 11px !important;
        cursor: pointer !important;
        color: #ffffff !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
      }
      .cc-acp-btn:hover { opacity: 0.9 !important; }
      @media (max-width: 720px) {
        .cc-acp-kpis { grid-template-columns: repeat(2, 1fr) !important; }
        .cc-acp-workspace { flex-direction: column !important; }
        .cc-acp-sidebar {
          width: 100% !important;
          flex-direction: row !important;
          border-left: none !important;
          border-bottom: 1px solid #cbd5e1 !important;
          padding: 6px !important;
        }
        .cc-acp-nav-item { width: auto !important; white-space: nowrap !important; }
      }
    `;
    document.head.appendChild(style);
  }

  
  function ccEscapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getDb() {
    return typeof firebase !== "undefined" && firebase.database ? firebase.database() : null;
  }

  function getMe() {
    const p = window.currentUserProfile || {};
    const uid = p.uid || (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
    return { uid, name: p.name || "إدارة النخبة", rank: String(p.rank || "").toLowerCase() };
  }

  function getRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function notify(title, text) {
    if (window.LiveAlertsAndWall && typeof window.LiveAlertsAndWall.showLiveToast === "function") {
      window.LiveAlertsAndWall.showLiveToast(title, text);
    } else {
      alert(`${title}\n${text}`);
    }
  }

  function formatDurationRemaining(expiresAt) {
    if (!expiresAt || Number(expiresAt) === 0) return "دائم";
    const diff = Number(expiresAt) - Date.now();
    if (diff <= 0) return "منتهي";
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    if (days > 0) return `${days} يوم و ${hrs % 24} ساعة`;
    if (hrs > 0) return `${hrs} ساعة و ${mins % 60} دقيقة`;
    return `${Math.max(1, mins)} دقيقة`;
  }

  function closeLegacyAcpModals() {
    ["acp-archive-modal", "acpModal", "adminControlModal"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.setProperty("display", "none", "important");
    });
  }

  function logAndAnnounce(actionText, publicAnnouncement) {
    const db = getDb();
    const me = getMe();
    if (!db) return;

    window.__ccRef("admin_logs").push({
      action: actionText,
      by: me.name,
      byUid: me.uid || "",
      timestamp: Date.now()
    });

    if (publicAnnouncement) {
      window.__ccRef(`rooms/${getRoomId()}/messages`).push({
        uid: "system_moderation",
        name: "🛡️ الرقابة الإدارية",
        text: publicAnnouncement,
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      });
    }
  }

  // =========================================================
  // 1. محرك العقوبات الزمنية والترقيات
  // =========================================================
  function executePunishment(targetUid, type, durationMs, customReason) {
    const db = getDb();
    const me = getMe();
    if (!db || !targetUid) return notify("⚠️ تنبيه", "لم يتم تحديد العضو المستهدف.");
    if (targetUid === me.uid && (type === "ban" || type === "kick")) {
      return notify("⚠️ تنبيه", "لا يمكنك تطبيق الطرد أو الباند على حسابك الشخصي.");
    }

    const reason = (customReason || "").trim() || "مخالفة قوانين شات النخبة VIP";
    const durObj = DURATION_OPTIONS.find(d => Number(d.ms) === Number(durationMs));
    const durLabel = durObj ? durObj.label : (Number(durationMs) > 0 ? formatDurationRemaining(Date.now() + Number(durationMs)) : "دائم");
    const expiresAt = Number(durationMs) > 0 ? Date.now() + Number(durationMs) : 0;

    window.__ccRef(`profiles/${targetUid}`).once("value").then((snap) => {
      const target = snap.val() || {};
      const targetName = target.name || "عضو النخبة";

      if (type === "warn") {
        window.__ccRef(`warnings/${targetUid}`).push({ byUid: me.uid, byName: me.name, reason, timestamp: Date.now() });
        logAndAnnounce(`تحذير إداري لـ ${targetName} بواسطة ${me.name}: ${reason}`, `⚠️ تم توجيه تحذير إداري رسمي إلى «${targetName}» بواسطة ${me.name} — السبب: ${reason}`);
        notify("⚠️ تم إرسال التحذير", `تم تسجيل تحذير رسمي ضد «${targetName}».`);
      } else if (type === "mute") {
        window.__ccRef(`muted_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
        logAndAnnounce(`كتم مؤقت لـ ${targetName} (${durLabel}) بواسطة ${me.name}: ${reason}`, `🔇 تم كتم «${targetName}» عن الكتابة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
        notify("🔇 تم تنفيذ الكتم", `تم كتم «${targetName}» لمدة ${durLabel}.`);
      } else if (type === "kick") {
        window.__ccRef(`kicked_users/${targetUid}`).set({ uid: targetUid, name: targetName, roomId: getRoomId(), reason, byName: me.name, timestamp: Date.now() });
        logAndAnnounce(`طرد فوري لـ ${targetName} بواسطة ${me.name}: ${reason}`, `👢 تم طرد «${targetName}» من الغرفة بواسطة ${me.name} — السبب: ${reason}`);
        notify("👢 تم الطرد الفوري", `تم طرد «${targetName}» من الغرفة بنجاح.`);
      } else if (type === "ban") {
        window.__ccRef(`banned_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
        window.__ccRef(`profiles/${targetUid}`).update({ isBanned: true, banExpiresAt: expiresAt });
        logAndAnnounce(`باند (${durLabel}) لـ ${targetName} بواسطة ${me.name}: ${reason}`, `⛔ تم حظر «${targetName}» من المنصة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
        notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
      } else if (type === "unban") {
        window.__ccRef(`banned_users/${targetUid}`).remove();
        window.__ccRef(`muted_users/${targetUid}`).remove();
        window.__ccRef(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
        logAndAnnounce(`فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`, `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`);
        notify("✅ تم فك الحظر والكتم", `أصبح بإمكان «${targetName}» الدخول والكتابة الآن.`);
      }
    });
  }

  function applySpecialUpgrade(targetUid, rankValue, specialTitle, bonusCoins, bonusRubies, resetStats) {
    const db = getDb();
    const me = getMe();
    if (!db || !targetUid) return notify("⚠️ تنبيه", "يرجى تحديد العضو أولاً.");

    const ref = window.__ccRef(`profiles/${targetUid}`);
    ref.once("value").then((snap) => {
      const target = snap.val() || {};
      const targetName = target.name || "عضو النخبة";
      const updates = {};
      const changes = [];

      if (rankValue) {
        updates.rank = rankValue;
        const rObj = SPECIAL_RANKS.find(r => r.value === rankValue);
        changes.push(`الرتبة: ${rObj ? rObj.label : rankValue}`);
      }
      if (specialTitle !== undefined) {
        updates.specialTitle = specialTitle.trim();
        if (specialTitle.trim()) changes.push(`الوسام: «${specialTitle.trim()}»`);
      }
      if (bonusCoins && Number(bonusCoins) !== 0) {
        updates.coins = Math.max(0, Number(target.coins || 0) + Number(bonusCoins));
        changes.push(`الذهب: ${Number(bonusCoins) > 0 ? "+" : ""}${Number(bonusCoins)} 🪙`);
      }
      if (bonusRubies && Number(bonusRubies) !== 0) {
        updates.rubies = Math.max(0, Number(target.rubies || 0) + Number(bonusRubies));
        changes.push(`الروبي: ${Number(bonusRubies) > 0 ? "+" : ""}${Number(bonusRubies)} 💎`);
      }
      if (resetStats) {
        updates.xp = 0;
        updates.level = 1;
        changes.push("تصفير المستوى والخبرة");
      }

      if (Object.keys(updates).length === 0) {
        return notify("⚠️ تنبيه", "اختر تعديلاً واحداً على الأقل قبل الحفظ.");
      }

      ref.update(updates).then(() => {
        logAndAnnounce(
          `تعديل حساب ${targetName} (${changes.join(" | ")}) بواسطة ${me.name}`,
          changes.length ? `👑 قرار إداري: تم تحديث حساب «${targetName}» (${changes.join(" • ")}) بواسطة ${me.name}!` : ""
        );
        notify("👑 تم الحفظ بنجاح", `تم تحديث بيانات «${targetName}» فوراً.`);
      });
    });
  }

  // =========================================================
  // 2. نافذة الإدارة التفصيلية للعضو الواحد
  // =========================================================
  function openDirectMemberAdminModal(targetUid, fallbackName) {
    injectProAcpStyles();
    closeLegacyAcpModals();
    const db = getDb();
    if (!db || !targetUid) return notify("⚠️ تنبيه", "معرف العضو غير متوفر.");

    document.getElementById("cc-full-acp-overlay")?.remove();
    document.getElementById("cc-direct-member-admin-overlay")?.remove();

    window.__ccRef(`profiles/${targetUid}`).once("value").then((snap) => {
      const target = snap.val() || {};
      const memberName = target.name || fallbackName || "عضو النخبة";
      const memberRank = target.rank || "member";
      const memberCoins = Number(target.coins || 0);
      const memberRubies = Number(target.rubies || 0);
      const memberTitle = target.specialTitle || "";
      const memberXp = Number(target.xp || 0);

      const overlay = document.createElement("div");
      overlay.id = "cc-direct-member-admin-overlay";

      overlay.innerHTML = `
        <div class="cc-acp-shell" style="width:860px !important;height:auto !important;max-height:88vh !important;">
          <div class="cc-acp-topbar">
            <div>
              <div style="font-size:15px;font-weight:900;">⚙️ ملف الإدارة والتحكم الكامل: ${ccEscapeHtml(memberName)}</div>
              <div style="font-size:11px;color:#cbd5e1;">UID: ${targetUid} • الرتبة: <strong style="color:#38bdf8;">${ccEscapeHtml(memberRank)}</strong> • 🪙 ${memberCoins} • 💎 ${memberRubies} • ⭐ ${memberXp} XP</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" id="cc-dma-back-acp" class="cc-acp-btn" style="background:#334155;">↩️ رجوع للوحة ACP</button>
              <button type="button" id="cc-dma-close" class="cc-acp-btn" style="background:#ef4444;font-size:15px;padding:4px 10px !important;">&times;</button>
            </div>
          </div>

          <div class="cc-acp-main" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;align-items:start;">
            <div class="cc-acp-card" style="border-color:rgba(239,68,68,0.35) !important;">
              <div style="font-weight:900;font-size:13px;color:#dc2626;margin-bottom:10px;">🛡️ الرقابة والعقوبات الزمنية</div>
              <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;">المدة الزمنية للعقوبة:</label>
              <select id="cc-dma-duration" class="cc-acp-select" style="width:100%;margin-bottom:8px;">
                ${DURATION_OPTIONS.map(d => `<option value="${d.ms}">${d.label}</option>`).join("")}
              </select>
              <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;">سبب الإجراء الإداري:</label>
              <input type="text" id="cc-dma-reason" class="cc-acp-input" placeholder="اكتب السبب (يظهر للعضو وفي السجل)..." style="width:100%;margin-bottom:10px;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                <button type="button" data-dma-punish="warn" class="cc-acp-btn" style="background:#eab308;color:#0f172a !important;justify-content:center;padding:8px !important;">⚠️ تحذير رسمي</button>
                <button type="button" data-dma-punish="mute" class="cc-acp-btn" style="background:#f97316;justify-content:center;padding:8px !important;">🔇 كتم بالمدة</button>
                <button type="button" data-dma-punish="kick" class="cc-acp-btn" style="background:#e11d48;justify-content:center;padding:8px !important;">👢 طرد فوري</button>
                <button type="button" data-dma-punish="ban" class="cc-acp-btn" style="background:#991b1b;justify-content:center;padding:8px !important;">⛔ باند بالمدة</button>
                <button type="button" data-dma-punish="unban" class="cc-acp-btn" style="grid-column:span 2;background:#16a34a;justify-content:center;padding:8px !important;">✅ فك الباند والكتم فوراً</button>
              </div>
            </div>

            <div class="cc-acp-card" style="border-color:rgba(37,99,235,0.35) !important;">
              <div style="font-weight:900;font-size:13px;color:#2563eb;margin-bottom:10px;">👑 الترقيات الخاصة والأوسمة والأرصدة</div>
              <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;">تعيين الرتبة:</label>
              <select id="cc-dma-rank" class="cc-acp-select" style="width:100%;margin-bottom:8px;">
                <option value="">-- الإبقاء على الحالية (${ccEscapeHtml(memberRank)}) --</option>
                ${SPECIAL_RANKS.map(r => `<option value="${r.value}" ${r.value === memberRank ? "selected" : ""}>${r.label}</option>`).join("")}
              </select>
              <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;">الوسام أو اللقب الخاص:</label>
              <input type="text" id="cc-dma-title" class="cc-acp-input" value="${ccEscapeHtml(memberTitle)}" placeholder="مثال: سفير النخبة 🎖️" style="width:100%;margin-bottom:8px;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
                <div>
                  <label style="display:block;font-size:10px;font-weight:700;margin-bottom:3px;">تعديل الذهب (+/-):</label>
                  <input type="number" id="cc-dma-coins" class="cc-acp-input" placeholder="+500 أو -200" style="width:100%;">
                </div>
                <div>
                  <label style="display:block;font-size:10px;font-weight:700;margin-bottom:3px;">تعديل الروبي (+/-):</label>
                  <input type="number" id="cc-dma-rubies" class="cc-acp-input" placeholder="+50 أو -10" style="width:100%;">
                </div>
              </div>
              <label style="display:flex;align-items:center;gap:6px;font-size:11px;margin-bottom:10px;cursor:pointer;">
                <input type="checkbox" id="cc-dma-reset-xp"> تصفير المستوى ونقاط الخبرة (XP) للعضو
              </label>
              <button type="button" id="cc-dma-apply-up" class="cc-acp-btn" style="width:100%;background:#2563eb;justify-content:center;padding:9px !important;">✅ حفظ جميع التعديلات فوراً</button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);
      overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
      document.getElementById("cc-dma-close").addEventListener("click", () => overlay.remove());
      document.getElementById("cc-dma-back-acp").addEventListener("click", () => {
        overlay.remove();
        openFullAdminControlPanel();
      });

      overlay.querySelectorAll("[data-dma-punish]").forEach(btn => {
        btn.addEventListener("click", () => {
          executePunishment(
            targetUid,
            btn.dataset.dmaPunish,
            document.getElementById("cc-dma-duration").value,
            document.getElementById("cc-dma-reason").value
          );
        });
      });

      document.getElementById("cc-dma-apply-up").addEventListener("click", () => {
        applySpecialUpgrade(
          targetUid,
          document.getElementById("cc-dma-rank").value,
          document.getElementById("cc-dma-title").value,
          document.getElementById("cc-dma-coins").value,
          document.getElementById("cc-dma-rubies").value,
          document.getElementById("cc-dma-reset-xp").checked
        );
      });
    });
  }

  // =========================================================
  // 3. مركز القيادة والتحكم المطلق (ACP Pro Command Center)
  // =========================================================
  
  function ccIsSiteDeveloper(userObj) {
    if (typeof isDeveloperUser === "function") {
      try {
        if (isDeveloperUser(userObj)) return true;
      } catch (_) {}
    }
    const authUser = (typeof firebase !== "undefined" && typeof firebase.auth === "function" && firebase.auth().currentUser)
      ? firebase.auth().currentUser
      : null;
    const cand = userObj || window.currentUserProfile || window.currentUser || {};
    const rank = String(cand.rank || "").toLowerCase();
    const uid = String(cand.uid || (authUser && authUser.uid) || "");
    const founderUid = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.FOUNDER_UID)
      ? String(APP_CONFIG.FOUNDER_UID)
      : "gveONO4LahXiInaCgPio48GFenX2";
    return rank === "founder" || Boolean(cand.isDeveloper) || (uid !== "" && uid === founderUid);
  }

  function ccDenyNonDeveloper(actionLabel) {
    const msg = `⛔ هذا الإجراء (${actionLabel || "لوحة الإدارة المتكاملة"}) متاح لمطور الموقع فقط.`;
    if (typeof window.showToast === "function") {
      window.showToast(msg);
    } else if (typeof window.notify === "function") {
      window.notify(msg);
    }
    return false;
  }

  function openFullAdminControlPanel() {
    if (!ccIsSiteDeveloper()) {
      ccDenyNonDeveloper("لوحة الإدارة المتكاملة ACP");
      document.getElementById("cc-full-acp-overlay")?.remove();
      document.getElementById("acp-modal")?.classList.add("hidden");
      return;
    }
    injectProAcpStyles();
    closeLegacyAcpModals();
    document.getElementById("cc-direct-member-admin-overlay")?.remove();
    document.getElementById("cc-full-acp-overlay")?.remove();

    const overlay = document.createElement("div");
    overlay.id = "cc-full-acp-overlay";

    overlay.innerHTML = `
      <div class="cc-acp-shell">
        <!-- الشريط العلوي -->
        <div class="cc-acp-topbar">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:38px;height:38px;border-radius:10px;background:rgba(251,191,36,0.18);border:1px solid rgba(251,191,36,0.4);display:flex;align-items:center;justify-content:center;font-size:18px;">👑</div>
            <div>
              <div style="font-size:16px;font-weight:900;">مركز القيادة والتحكم المطلق (ACP Pro)</div>
              <div style="font-size:11px;color:#cbd5e1;">إدارة شاملة لمنصة شات النخبة VIP — تحكم كامل في النظام، الأعضاء، العقوبات، البلاغات، والغرف</div>
            </div>
          </div>
          <button type="button" id="cc-acp-close-x" class="cc-acp-btn" style="background:#ef4444;font-size:16px;padding:5px 12px !important;">&times;</button>
        </div>

        <!-- شريط الإحصائيات اللحظية -->
        <div class="cc-acp-kpis">
          <div class="cc-kpi-card">
            <div><div style="font-size:10px;opacity:0.75;">إجمالي الأعضاء</div><div id="kpi-total-users" style="font-size:16px;font-weight:900;color:#2563eb;">...</div></div>
            <span style="font-size:18px;">👥</span>
          </div>
          <div class="cc-kpi-card">
            <div><div style="font-size:10px;opacity:0.75;">المتواجدون الآن</div><div id="kpi-online-users" style="font-size:16px;font-weight:900;color:#16a34a;">...</div></div>
            <span style="font-size:18px;">🟢</span>
          </div>
          <div class="cc-kpi-card">
            <div><div style="font-size:10px;opacity:0.75;">محظورون ومكتومون</div><div id="kpi-banned-users" style="font-size:16px;font-weight:900;color:#dc2626;">...</div></div>
            <span style="font-size:18px;">⛔</span>
          </div>
          <div class="cc-kpi-card">
            <div><div style="font-size:10px;opacity:0.75;">بلاغات معلقة</div><div id="kpi-reports-count" style="font-size:16px;font-weight:900;color:#d97706;">...</div></div>
            <span style="font-size:18px;">🚨</span>
          </div>
        </div>

        <!-- مساحة العمل: قائمة جانبية + محتوى -->
        <div class="cc-acp-workspace">
          <aside class="cc-acp-sidebar">
            <button type="button" class="cc-acp-nav-item active" data-tab="members"><span>👥 إدارة الأعضاء</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="system"><span>⚙️ إعدادات النظام والصيانة</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="permissions"><span>🛡️ الصلاحيات والرتب</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="banned"><span>⛔ المحظورون والمكتومون</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="reports"><span>🚨 البلاغات الواردة</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="rooms"><span>🏠 هندسة الغرف</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="bots"><span>🤖 البوتات</span><span>›</span></button>
              <button type="button" class="cc-acp-nav-item" data-tab="quiz"><span>🎯 المسابقات</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="broadcast"><span>📢 البث والإعلانات</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="logs"><span>📜 السجل والنسخ الاحتياطي</span><span>›</span></button>
            <button type="button" class="cc-acp-nav-item" data-tab="blueprint"><span>🧬 البروفايل الهندسي والبرومبت</span><span>›</span></button>
          </aside>

          <main id="cc-acp-content-area" class="cc-acp-main"></main>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
    document.getElementById("cc-acp-close-x").addEventListener("click", () => overlay.remove());

    const navItems = overlay.querySelectorAll(".cc-acp-nav-item");
    navItems.forEach(btn => {
      btn.addEventListener("click", () => {
        navItems.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderAcpTab(btn.dataset.tab);
      });
    });

    loadLiveKpis();
    renderAcpTab("members");
  }

  function loadLiveKpis() {
    const db = getDb();
    if (!db) return;
    window.__ccRef("profiles").once("value").then(s => {
      const el = document.getElementById("kpi-total-users");
      if (el) el.textContent = s.exists() ? Object.keys(s.val()).length : 0;
    });
    window.__ccRef(`rooms/${getRoomId()}/online`).once("value").then(s => {
      const el = document.getElementById("kpi-online-users");
      if (el) el.textContent = s.exists() ? Object.keys(s.val()).length : 1;
    });
    Promise.all([window.__ccRef("banned_users").once("value"), window.__ccRef("muted_users").once("value")]).then(([b, m]) => {
      const el = document.getElementById("kpi-banned-users");
      if (el) el.textContent = (b.exists() ? Object.keys(b.val()).length : 0) + (m.exists() ? Object.keys(m.val()).length : 0);
    });
    window.__ccRef("admin_reports").once("value").then(s => {
      const el = document.getElementById("kpi-reports-count");
      if (el) el.textContent = s.exists() ? Object.keys(s.val()).length : 0;
    });
  }

  function renderAcpTab(tabName) {
    const area = document.getElementById("cc-acp-content-area");
    const db = getDb();
    if (!area || !db) return;

    // 1. إدارة الأعضاء
    if (tabName === "members") {
      area.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <input type="text" id="cc-acp-search-member" class="cc-acp-input" placeholder="🔍 ابحث بالاسم أو المعرف..." style="flex:2;">
          <select id="cc-acp-filter-rank" class="cc-acp-select" style="flex:1;">
            <option value="all">جميع الرتب</option>
            <option value="admin">الإدارة فقط</option>
            <option value="vip">VIP فقط</option>
            <option value="member">الأعضاء والزوار</option>
          </select>
        </div>
        <div id="cc-acp-members-list">جاري تحميل الأعضاء...</div>
      `;

      window.__ccRef("profiles").limitToLast(100).once("value").then((snap) => {
        const profiles = snap.val() || {};
        const listEl = document.getElementById("cc-acp-members-list");
        if (!listEl) return;
        const allUsers = Object.entries(profiles).map(([key, val]) => Object.assign({ uid: key }, val || {}));

        function drawList() {
          const q = (document.getElementById("cc-acp-search-member")?.value || "").toLowerCase();
          const roleFilter = document.getElementById("cc-acp-filter-rank")?.value || "all";

          const filtered = allUsers.filter(u => {
            const matchText = !q || String(u.name || "").toLowerCase().includes(q) || String(u.uid || "").toLowerCase().includes(q);
            const r = String(u.rank || "member").toLowerCase();
            if (roleFilter === "admin") return matchText && ["founder", "honor_owner", "owner", "co_owner", "super_admin", "admin", "smart_admin", "mod"].includes(r);
            if (roleFilter === "vip") return matchText && r.startsWith("vip_");
            if (roleFilter === "member") return matchText && (r === "member" || r === "guest");
            return matchText;
          });

          if (!filtered.length) {
            listEl.innerHTML = `<div style="text-align:center;opacity:0.7;padding:24px;">لا يوجد أعضاء مطابقون للبحث.</div>`;
            return;
          }

          listEl.innerHTML = filtered.map(u => `
            <div class="cc-acp-row">
              <div>
                <div style="font-weight:800;font-size:13px;">${ccEscapeHtml(u.name || "عضو")} <span style="font-size:11px;color:#2563eb;">[${ccEscapeHtml(u.rank || "member")}]</span></div>
                <div style="font-size:11px;opacity:0.8;">🪙 ${u.coins || 0} ذهب • 💎 ${u.rubies || 0} روبي ${u.specialTitle ? `• 🎖️ ${ccEscapeHtml(u.specialTitle)}` : ""}</div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                <button type="button" class="cc-acp-btn cc-m-act" data-act="manage" data-uid="${u.uid}" data-name="${ccEscapeHtml(u.name || "عضو")}" style="background:#2563eb;">⚙️ إدارة كاملة</button>
                <button type="button" class="cc-acp-btn cc-m-act" data-act="mute1h" data-uid="${u.uid}" style="background:#f59e0b;">🔇 كتم 1س</button>
                <button type="button" class="cc-acp-btn cc-m-act" data-act="kick" data-uid="${u.uid}" style="background:#ea580c;">👢 طرد</button>
                <button type="button" class="cc-acp-btn cc-m-act" data-act="ban24h" data-uid="${u.uid}" style="background:#dc2626;">⛔ باند 24س</button>
              </div>
            </div>
          `).join("");

          listEl.querySelectorAll(".cc-m-act").forEach(btn => {
            btn.addEventListener("click", () => {
              const uid = btn.dataset.uid;
              const act = btn.dataset.act;
              if (act === "manage") openDirectMemberAdminModal(uid, btn.dataset.name);
              else if (act === "mute1h") executePunishment(uid, "mute", 60 * 60 * 1000, "كتم إداري سريع من لوحة التحكم");
              else if (act === "kick") executePunishment(uid, "kick", 0, "طرد إداري من لوحة التحكم");
              else if (act === "ban24h") executePunishment(uid, "ban", 24 * 60 * 60 * 1000, "حظر إداري لمدة 24 ساعة");
            });
          });
        }

        drawList();
        document.getElementById("cc-acp-search-member")?.addEventListener("input", drawList);
        document.getElementById("cc-acp-filter-rank")?.addEventListener("change", drawList);
      });
    }

    // 1.5 مصفوفة الصلاحيات والرتب
    if (tabName === "permissions") {
      area.innerHTML = `
        <div class="cc-acp-card">
          <strong style="display:block;margin-bottom:8px;">🛡️ مصفوفة صلاحيات الرتب والرقابة</strong>
          <div style="font-size:12px;opacity:0.85;margin-bottom:10px;">مرجع واضح للصلاحيات الإدارية والرقابية المفعلة في نظام الشات:</div>
          <div style="display:grid;gap:8px;font-size:12px;">
            <div class="cc-acp-row" style="display:block !important;"><strong>👑 المؤسس / المطور (Founder):</strong> صلاحيات كاملة على النظام، الغرف، الرتب، الحظر المتسلسل، السجلات، والنسخ الاحتياطي.</div>
            <div class="cc-acp-row" style="display:block !important;"><strong>🛡️ الإدارة (Admin):</strong> إدارة الأعضاء، العقوبات (حظر/كتم/طرد)، مراقبة البلاغات، وإدارة الغرف والرسائل.</div>
            <div class="cc-acp-row" style="display:block !important;"><strong>⚖️ المشرف (Moderator):</strong> كتم/طرد المخالفين، متابعة البلاغات، وتهدئة الغرف.</div>
            <div class="cc-acp-row" style="display:block !important;"><strong>💎 VIP / عضو مميز:</strong> مزايا تجميلية موسّعة، أولوية في التفاعل، ومساحة/تخصيصات إضافية.</div>
          </div>
        </div>
      `;
      return;
    }

    // 2. إعدادات النظام والصيانة وقوانين الغرفة
    else if (tabName === "system") {
      window.__ccRef("system_settings").once("value").then(snap => {
        const s = snap.val() || {};
        area.innerHTML = `
          <div class="cc-acp-card">
            <div style="font-weight:900;font-size:14px;margin-bottom:10px;color:#2563eb;">⚙️ التحكم المركزي في نظام شات النخبة VIP</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:12px;">
              <label style="display:flex;align-items:center;gap:8px;padding:10px;border-radius:10px;background:rgba(239,68,68,0.08);cursor:pointer;">
                <input type="checkbox" id="sys-maintenance" ${s.maintenanceMode ? "checked" : ""}>
                <div><strong style="font-size:12px;">🚧 تفعيل وضع الصيانة الشامل</strong><div style="font-size:10px;opacity:0.75;">يحجب الجميع ويسمح للمطور فقط عبر زر الدخول</div></div>
              </label>
              <label style="display:flex;align-items:center;gap:8px;padding:10px;border-radius:10px;background:rgba(59,130,246,0.08);cursor:pointer;">
                <input type="checkbox" id="sys-allow-guests" ${s.allowGuests !== false ? "checked" : ""}>
                <div><strong style="font-size:12px;">👻 السماح بدخول الزوار</strong><div style="font-size:10px;opacity:0.75;">تفعيل أو إيقاف زر الدخول كزائر</div></div>
              </label>
              <label style="display:flex;align-items:center;gap:8px;padding:10px;border-radius:10px;background:rgba(245,158,11,0.08);cursor:pointer;">
                <input type="checkbox" id="sys-block-links" ${s.blockLinks ? "checked" : ""}>
                <div><strong style="font-size:12px;">🔗 منع إرسال الروابط الخارجية</strong><div style="font-size:10px;opacity:0.75;">حماية الغرف من الإعلانات العشوائية</div></div>
              </label>
              <label style="display:flex;align-items:center;gap:8px;padding:10px;border-radius:10px;background:rgba(16,185,129,0.08);cursor:pointer;">
                <input type="checkbox" id="sys-slow-mode" ${s.slowMode ? "checked" : ""}>
                <div><strong style="font-size:12px;">🐢 تفعيل الوضع البطيء (5 ثوانٍ)</strong><div style="font-size:10px;opacity:0.75;">منع التكرار السريع (Flood)</div></div>
              </label>
            </div>
            <input type="text" id="sys-maint-msg" class="cc-acp-input" value="${s.maintenanceMessage || "المنصة في وضع الصيانة والتطوير حالياً، سنعود خلال دقائق!"}" placeholder="رسالة وضع الصيانة..." style="width:100%;margin-bottom:10px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="cc-save-sys-btn" class="cc-acp-btn" style="background:#2563eb;padding:9px 16px !important;">💾 حفظ إعدادات النظام</button>
              <button type="button" id="cc-purge-room-btn" class="cc-acp-btn" style="background:#dc2626;padding:9px 16px !important;">🧹 تفريغ رسائل الغرفة الحالية</button>
            </div>
          </div>
        `;

        document.getElementById("cc-save-sys-btn")?.addEventListener("click", () => {
          const payload = {
            maintenanceMode: document.getElementById("sys-maintenance").checked,
            allowGuests: document.getElementById("sys-allow-guests").checked,
            blockLinks: document.getElementById("sys-block-links").checked,
            slowMode: document.getElementById("sys-slow-mode").checked,
            maintenanceMessage: document.getElementById("sys-maint-msg").value.trim(),
            updatedAt: Date.now()
          };
          window.__ccRef("system_settings").set(payload).then(() => {
            logAndAnnounce("تحديث إعدادات النظام والصيانة من لوحة ACP", "");
            notify("✅ تم الحفظ", "تم تطبيق إعدادات النظام على المنصة فوراً.");
          });
        });

        document.getElementById("cc-purge-room-btn")?.addEventListener("click", () => {
          if (!confirm("هل أنت متأكد من مسح جميع رسائل الغرفة الحالية؟")) return;
          const rId = getRoomId();
          window.__ccRef(`rooms/${rId}/messages`).remove().then(() => {
            logAndAnnounce(`تفريغ رسائل الغرفة (${rId})`, `🧹 تم تنظيف وتفريغ سجل المحادثة في الغرفة بواسطة ${getMe().name}.`);
            notify("🧹 تم التنظيف", "تم مسح رسائل الغرفة الحالية بنجاح.");
          });
        });
      });
    }

    // 3. المحظورون والمكتومون
    else if (tabName === "banned") {
      area.innerHTML = `<div id="cc-acp-banned-list">جاري تحميل قائمة المحظورين والمكتومين...</div>`;
      Promise.all([window.__ccRef("banned_users").once("value"), window.__ccRef("muted_users").once("value")]).then(([bSnap, mSnap]) => {
        const banned = Object.values(bSnap.val() || {});
        const muted = Object.values(mSnap.val() || {});
        const listEl = document.getElementById("cc-acp-banned-list");
        if (!listEl) return;

        if (!banned.length && !muted.length) {
          listEl.innerHTML = `<div class="cc-acp-card" style="text-align:center;padding:24px;opacity:0.8;">✅ سجل الرقابة نظيف — لا يوجد أي أعضاء محظورين أو مكتومين حالياً.</div>`;
          return;
        }

        listEl.innerHTML = `
          ${banned.map(b => `
            <div class="cc-acp-row" style="background:rgba(239,68,68,0.1) !important;border-color:rgba(239,68,68,0.3) !important;">
              <div>
                <strong style="color:#dc2626;">⛔ باند: ${ccEscapeHtml(b.name || b.uid)}</strong>
                <div style="font-size:11px;">السبب: ${ccEscapeHtml(b.reason)} • المتبقي: <strong>${formatDurationRemaining(b.expiresAt)}</strong> • بواسطة: ${b.byName}</div>
              </div>
              <button type="button" class="cc-acp-btn cc-unban-btn" data-uid="${b.uid}" style="background:#16a34a;">✅ فك الباند</button>
            </div>
          `).join("")}
          ${muted.map(m => `
            <div class="cc-acp-row" style="background:rgba(245,158,11,0.1) !important;border-color:rgba(245,158,11,0.3) !important;">
              <div>
                <strong style="color:#d97706;">🔇 كتم: ${ccEscapeHtml(m.name || m.uid)}</strong>
                <div style="font-size:11px;">السبب: ${ccEscapeHtml(m.reason)} • المتبقي: <strong>${formatDurationRemaining(m.expiresAt)}</strong> • بواسطة: ${m.byName}</div>
              </div>
              <button type="button" class="cc-acp-btn cc-unban-btn" data-uid="${m.uid}" style="background:#16a34a;">✅ فك الكتم</button>
            </div>
          `).join("")}
        `;

        listEl.querySelectorAll(".cc-unban-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            executePunishment(btn.dataset.uid, "unban", 0, "");
            setTimeout(() => { loadLiveKpis(); renderAcpTab("banned"); }, 400);
          });
        });
      });
    }

    // 4. البلاغات الواردة
    else if (tabName === "reports") {
      area.innerHTML = `<div id="cc-acp-reports-list">جاري تحميل البلاغات الواردة...</div>`;
      window.__ccRef("admin_reports").limitToLast(40).once("value").then(snap => {
        const reports = snap.val() || {};
        const entries = Object.entries(reports).reverse();
        const el = document.getElementById("cc-acp-reports-list");
        if (!el) return;

        if (!entries.length) {
          el.innerHTML = `<div class="cc-acp-card" style="text-align:center;padding:24px;opacity:0.8;">✅ لا توجد بلاغات معلقة حالياً.</div>`;
          return;
        }

        el.innerHTML = entries.map(([id, r]) => `
          <div class="cc-acp-row">
            <div>
              <div style="font-weight:800;font-size:13px;color:#dc2626;">🚨 بلاغ ضد: ${ccEscapeHtml(r.targetName || r.targetUid)}</div>
              <div style="font-size:12px;margin:3px 0;"><strong>السبب:</strong> ${ccEscapeHtml(r.reason)}</div>
              <div style="font-size:10px;opacity:0.75;">المبلّغ: ${ccEscapeHtml(r.reporterName || "عضو")} • ${r.timestamp ? new Date(r.timestamp).toLocaleString("ar-EG") : ""}</div>
            </div>
            <div style="display:flex;gap:5px;">
              <button type="button" class="cc-acp-btn cc-rep-act" data-act="manage" data-uid="${r.targetUid}" data-name="${r.targetName || "عضو"}" style="background:#2563eb;">⚙️ معاقبة العضو</button>
              <button type="button" class="cc-acp-btn cc-rep-act" data-act="dismiss" data-id="${id}" style="background:#475569;">🗑️ إغلاق البلاغ</button>
            </div>
          </div>
        `).join("");

        el.querySelectorAll(".cc-rep-act").forEach(btn => {
          btn.addEventListener("click", () => {
            if (btn.dataset.act === "manage") {
              openDirectMemberAdminModal(btn.dataset.uid, btn.dataset.name);
            } else {
              window.__ccRef(`admin_reports/${btn.dataset.id}`).remove().then(() => {
                loadLiveKpis();
                renderAcpTab("reports");
              });
            }
          });
        });
      });
    }

    // 5. هندسة الغرف
    else if (tabName === "rooms") {
      area.innerHTML = `
        <div class="cc-acp-card">
          <div style="font-weight:900;font-size:13px;margin-bottom:8px;">➕ إنشاء غرفة دردشة جديدة</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <input type="text" id="acp-room-name" class="cc-acp-input" placeholder="اسم الغرفة (مثال: ديوانية VIP)" style="flex:1.2;">
            <input type="text" id="acp-room-desc" class="cc-acp-input" placeholder="وصف مختصر للغرفة..." style="flex:1.5;">
            <button type="button" id="cc-acp-add-room-btn" class="cc-acp-btn" style="background:#16a34a;padding:8px 16px !important;">إنشاء الغرفة</button>
          </div>
        </div>
        <div id="cc-acp-rooms-list">جاري تحميل الغرف...</div>
      `;
      document.getElementById("cc-acp-add-room-btn")?.addEventListener("click", () => {
        window.AcpArchiveModule?.createDynamicRoom();
        setTimeout(() => renderAcpTab("rooms"), 400);
      });

      window.__ccRef("rooms_meta").once("value").then((snap) => {
        const rooms = snap.val() || {};
        const el = document.getElementById("cc-acp-rooms-list");
        if (!el) return;
        const entries = Object.entries(rooms);
        el.innerHTML = entries.length ? entries.map(([id, r]) => `
          <div class="cc-acp-row">
            <div><strong>🏠 ${r.name}</strong> <span style="font-size:11px;opacity:0.75;">(${r.desc || "غرفة عامة"})</span></div>
            <button type="button" class="cc-acp-btn cc-del-room" data-id="${id}" style="background:#ef4444;">🗑️ حذف الغرفة</button>
          </div>
        `).join("") : `<div style="opacity:0.75;text-align:center;padding:16px;">لا توجد غرف مخصصة إضافية حالياً.</div>`;

        el.querySelectorAll(".cc-del-room").forEach(btn => {
          btn.addEventListener("click", () => window.__ccRef(`rooms_meta/${btn.dataset.id}`).remove().then(() => renderAcpTab("rooms")));
        });
      });
    }

    // 6. تبويب البوتات (10 بنات مصريات 18-35 سنة + 15 مفتاح API مع 5 احتياطية بقفل منع تعارض)
    else if (tabName === "bots") {
      const fallbackGirls = [
        { uid: "bot_nour", name: "نور 🌸", age: 24, governorate: "الإسكندرية", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_nour&gender=female" },
        { uid: "bot_sara", name: "سارة ✨", age: 21, governorate: "القاهرة", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_sara&gender=female" },
        { uid: "bot_layla", name: "ليلى 💎", age: 29, governorate: "الغردقة", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_layla&gender=female" },
        { uid: "bot_reem", name: "ريم 🦋", age: 19, governorate: "الجيزة", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_reem&gender=female" },
        { uid: "bot_malak", name: "ملك 👑", age: 33, governorate: "الإسكندرية", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_malak&gender=female" },
        { uid: "bot_salma", name: "سلمى 🌷", age: 26, governorate: "القاهرة", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_salma&gender=female" },
        { uid: "bot_jana", name: "جنى 🌙", age: 18, governorate: "الغردقة", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_jana&gender=female" },
        { uid: "bot_farida", name: "فريدة 🦢", age: 31, governorate: "الجيزة", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_farida&gender=female" },
        { uid: "bot_mariam", name: "مريم 🕊️", age: 27, governorate: "الإسكندرية", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_mariam&gender=female" },
        { uid: "bot_habiba", name: "حبيبة ☀️", age: 22, governorate: "القاهرة", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_habiba&gender=female" }
      ];
      const modBots = (window.WelcomeBotsModule && Array.isArray(window.WelcomeBotsModule.bots) && window.WelcomeBotsModule.bots.length)
        ? window.WelcomeBotsModule.bots.slice(0, 10)
        : [];
      const botsList = fallbackGirls.map((fg, i) => ({ ...fg, ...(modBots[i] || {}) }));

      const mgr = window.BotApiKeyManager;
      if (mgr && typeof mgr.loadFromStorage === "function") mgr.loadFromStorage();
      const pool = (mgr && Array.isArray(mgr.keysPool)) ? mgr.keysPool : [];
      const aiCfg = (window.WelcomeBotsModule && window.WelcomeBotsModule.aiConfig) || {};

      const cardsHtml = botsList.map((b, idx) => {
        const slotNum = idx + 1;
        const slotCfg = pool[idx] || { id: `key_${String(slotNum).padStart(2, "0")}`, apiKey: "", model: "", endpoint: "", lockedBy: null };
        const lockStatus = slotCfg.lockedBy && slotCfg.lockedBy !== b.uid
          ? `<span style="color:#f59e0b;font-size:11px;">🔒 مستعار حالياً بواسطة: ${ccEscapeHtml(slotCfg.lockedBy)}</span>`
          : `<span style="color:#10b981;font-size:11px;">🟢 المفتاح الأساسي #${slotNum} (${ccEscapeHtml(slotCfg.id)})</span>`;

        return `
          <div class="cc-acp-card" style="margin-bottom:10px;border-color:rgba(56,189,248,0.28) !important;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:8px;">
                <img src="${ccEscapeHtml(b.avatar || "")}" style="width:34px;height:34px;border-radius:999px;object-fit:cover;background:#0f172a;">
                <div>
                  <div style="font-weight:800;">${ccEscapeHtml(b.name)} — <span style="color:#38bdf8;">${b.age || ""} سنة</span> • <span style="color:#fbbf24;">${ccEscapeHtml(b.governorate || "مصر")}</span></div>
                  <div style="font-size:11px;opacity:0.8;">${lockStatus}</div>
                </div>
              </div>
              <button type="button" class="cc-acp-btn cc-save-bot-slot" data-slot="${slotNum}" data-uid="${ccEscapeHtml(b.uid)}" style="background:#0284c7;padding:6px 12px !important;">💾 حفظ مفتاح #${slotNum}</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;">
              <input type="text" class="cc-acp-input cc-slot-key" data-slot="${slotNum}" value="${String(slotCfg.apiKey || "").replace(/"/g, "&quot;")}" placeholder="API Key أساسي #${slotNum}...">
              <input type="text" class="cc-acp-input cc-slot-mod" data-slot="${slotNum}" value="${String(slotCfg.model || "").replace(/"/g, "&quot;")}" placeholder="Model (اختياري)...">
              <input type="text" class="cc-acp-input cc-slot-ep" data-slot="${slotNum}" value="${String(slotCfg.endpoint || "").replace(/"/g, "&quot;")}" placeholder="Endpoint (اختياري)...">
            </div>
          </div>`;
      }).join("");

      const reserveHtml = [11, 12, 13, 14, 15].map((rSlot) => {
        const rCfg = pool[rSlot - 1] || { id: `key_${rSlot}`, apiKey: "", model: "", endpoint: "", lockedBy: null };
        const holderText = rCfg.lockedBy
          ? `<span style="color:#f59e0b;font-weight:700;">🔒 مستعار حالياً بواسطة: ${ccEscapeHtml(rCfg.lockedBy)}</span>`
          : `<span style="color:#34d399;font-weight:700;">🟢 متاح رهن الاستعداد (غير مستخدم)</span>`;
        return `
          <div style="padding:10px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);margin-bottom:8px;background:rgba(15,23,42,0.35);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
              <div style="font-weight:800;font-size:12px;">⚡ المفتاح الاحتياطي #${rSlot} (${ccEscapeHtml(rCfg.id)})</div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:11px;">${holderText}</span>
                <button type="button" class="cc-acp-btn cc-save-reserve-slot" data-slot="${rSlot}" style="background:#d97706;padding:4px 10px !important;font-size:11px;">💾 حفظ احتياطي #${rSlot}</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;">
              <input type="text" class="cc-acp-input cc-slot-key" data-slot="${rSlot}" value="${String(rCfg.apiKey || "").replace(/"/g, "&quot;")}" placeholder="API Key احتياطي #${rSlot}...">
              <input type="text" class="cc-acp-input cc-slot-mod" data-slot="${rSlot}" value="${String(rCfg.model || "").replace(/"/g, "&quot;")}" placeholder="Model (اختياري)...">
              <input type="text" class="cc-acp-input cc-slot-ep" data-slot="${rSlot}" value="${String(rCfg.endpoint || "").replace(/"/g, "&quot;")}" placeholder="Endpoint (اختياري)...">
            </div>
          </div>`;
      }).join("");

      area.innerHTML = `
        <div class="cc-acp-card" style="border-color:rgba(16,185,129,0.35) !important;">
          <div style="font-weight:900;font-size:13px;margin-bottom:8px;">🤖 البوتات النسائية المصرية (10 بوتات • أعمار 18–35 • الإسكندرية/القاهرة/الغردقة/الجيزة)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:10px;">
            <input type="text" id="acp-bot-welcome" class="cc-acp-input" placeholder="رسالة الترحيب: أهلاً بك يا {name}...">
            <input type="text" id="cc-bot-ai-ep" class="cc-acp-input" value="${ccEscapeHtml(aiCfg.endpoint || "")}" placeholder="Endpoint عام احتياطي...">
            <input type="text" id="cc-bot-ai-mod" class="cc-acp-input" value="${ccEscapeHtml(aiCfg.model || "openai/gpt-oss-120b")}" placeholder="الموديل العام...">
            <input type="text" id="cc-bot-ai-key" class="cc-acp-input" value="${ccEscapeHtml(aiCfg.apiKey || "")}" placeholder="مفتاح عام أخير (اختياري)...">
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:10px;font-size:12px;">
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="cc-bot-b2b" ${window.WelcomeBotsModule?.botToBotEnabled !== false ? "checked" : ""}>
              <span>حوار البوتات مع بعض</span>
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="cc-bot-room-reply" ${window.WelcomeBotsModule?.roomReplyEnabled !== false ? "checked" : ""}>
              <span>رد البوتات التلقائي في الغرف</span>
            </label>
          </div>
          <button type="button" id="cc-save-all-15-keys-btn" class="cc-acp-btn" style="background:#16a34a;padding:8px 16px !important;">💾 حفظ جميع الـ 15 مفتاح وإعدادات البوتات</button>
        </div>
        <div>${cardsHtml}</div>
        <div class="cc-acp-card" style="border-color:rgba(245,158,11,0.4) !important;margin-top:12px;">
          <div style="font-weight:900;font-size:13px;margin-bottom:6px;color:#fbbf24;">🛡️ المفاتيح الاحتياطية الجاهزة للاستعارة الفورية (#11 إلى #15) — قفل منع التعارض نشط</div>
          <div style="font-size:11px;opacity:0.8;margin-bottom:10px;">إذا تعطل مفتاح أي بوت أو نفذت حصته المجانية، يستعير البوت تلقائياً أول مفتاح متاح من #11 إلى #15 ويحجزه باسمه فلا يستخدمه بوت آخر في نفس اللحظة.</div>
          ${reserveHtml}
        </div>`;

      const syncSlot = (slot) => {
        if (!window.BotApiKeyManager) return;
        const apiKey = (area.querySelector(`.cc-slot-key[data-slot="${slot}"]`)?.value || "").trim();
        const model = (area.querySelector(`.cc-slot-mod[data-slot="${slot}"]`)?.value || "").trim();
        const endpoint = (area.querySelector(`.cc-slot-ep[data-slot="${slot}"]`)?.value || "").trim();
        window.BotApiKeyManager.setSlotConfig(slot, { apiKey, model, endpoint });
      };

      const notifySaved = (msg) => {
        if (typeof window.showToast === "function") window.showToast(msg);
        else alert(msg);
      };

      area.querySelectorAll(".cc-save-bot-slot").forEach((btn) => {
        btn.addEventListener("click", () => {
          const slot = Number(btn.getAttribute("data-slot"));
          syncSlot(slot);
          notifySaved(`تم حفظ المفتاح #${slot} ✅`);
        });
      });

      area.querySelectorAll(".cc-save-reserve-slot").forEach((btn) => {
        btn.addEventListener("click", () => {
          const slot = Number(btn.getAttribute("data-slot"));
          syncSlot(slot);
          notifySaved(`تم حفظ المفتاح الاحتياطي #${slot} ✅`);
        });
      });

      document.getElementById("cc-save-all-15-keys-btn")?.addEventListener("click", () => {
        for (let s = 1; s <= 15; s++) syncSlot(s);
        if (window.WelcomeBotsModule) {
          const tpl = (document.getElementById("acp-bot-welcome")?.value || "").trim();
          if (tpl) window.WelcomeBotsModule.customWelcomeTemplate = tpl;
          window.WelcomeBotsModule.botToBotEnabled = !!document.getElementById("cc-bot-b2b")?.checked;
          window.WelcomeBotsModule.roomReplyEnabled = !!document.getElementById("cc-bot-room-reply")?.checked;
          window.WelcomeBotsModule.aiConfig = {
            endpoint: (document.getElementById("cc-bot-ai-ep")?.value || "").trim(),
            model: (document.getElementById("cc-bot-ai-mod")?.value || "openai/gpt-oss-120b").trim(),
            apiKey: (document.getElementById("cc-bot-ai-key")?.value || "").trim()
          };
        }
        if (typeof window.AcpArchiveModule?.saveBotsConfig === "function") {
          window.AcpArchiveModule.saveBotsConfig();
        }
        notifySaved("تم حفظ جميع الـ 15 مفتاح وإعدادات البوتات ✅");
      });
    }

    // 6ب. تبويب المسابقات (مستقل بالكامل عن البوتات)
    else if (tabName === "quiz") {
      area.innerHTML = `
        <div class="cc-acp-card">
          <div style="font-weight:900;font-size:13px;margin-bottom:8px;">🎯 إدارة المسابقات التفاعلية</div>
          <p style="font-size:12px;opacity:0.82;margin-bottom:12px;">إطلاق أسئلة المسابقات داخل الغرفة النشطة ومتابعة حالة المسابقة بشكل مستقل.</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" id="cc-acp-run-quiz" class="cc-acp-btn" style="flex:1;background:#16a34a;justify-content:center;padding:11px !important;">🎯 إطلاق سؤال مسابقة فوري الآن</button>
            <button type="button" id="cc-acp-check-quiz" class="cc-acp-btn" style="flex:1;background:#2563eb;justify-content:center;padding:11px !important;">🔍 فحص حالة المسابقة النشطة</button>
          </div>
          <div id="cc-acp-quiz-status-box" style="margin-top:12px;padding:10px;border-radius:10px;background:rgba(15,23,42,0.55);font-size:12px;">جاهز لإدارة المسابقات.</div>
        </div>
      `;
      document.getElementById("cc-acp-run-quiz")?.addEventListener("click", () => window.QuizBotModule?.askNow?.());
      document.getElementById("cc-acp-check-quiz")?.addEventListener("click", async () => {
        const box = document.getElementById("cc-acp-quiz-status-box");
        const roomId = window.currentRoom || window.currentRoomId || "general";
        if (!box) return;
        try {
          if (typeof window.__ccRef === "function") {
            const snap = await window.__ccRef(`rooms/${roomId}/active_quiz`).once("value");
            const q = snap.val();
            if (q && !q.solved) {
              box.innerHTML = `📌 مسابقة نشطة في الغرفة (<b>${ccEscapeHtml(roomId)}</b>): ${ccEscapeHtml(q.question || "سؤال جاري")}`;
              return;
            }
          }
          box.innerHTML = `ℹ️ لا توجد مسابقة نشطة حالياً في الغرفة (<b>${ccEscapeHtml(roomId)}</b>).`;
        } catch (err) {
          box.innerHTML = `⚠️ تعذر قراءة حالة المسابقة: ${ccEscapeHtml(err.message || "خطأ")}`;
        }
      });
    }

    // 7. البث والإعلانات العاجلة
    else if (tabName === "broadcast") {
      area.innerHTML = `
        <div class="cc-acp-card">
          <div style="font-weight:900;font-size:13px;margin-bottom:8px;color:#ea580c;">📢 بث إعلان إداري عاجل في الغرفة</div>
          <div style="display:flex;gap:8px;margin-bottom:10px;">
            <input type="text" id="acp-global-msg" class="cc-acp-input" placeholder="اكتب نص الإعلان الإداري هنا..." style="flex:1;">
            <button type="button" id="cc-acp-send-bc" class="cc-acp-btn" style="background:#f58220;padding:8px 16px !important;">إرسال في الشات</button>
          </div>
        </div>
        <div class="cc-acp-card">
          <div style="font-weight:900;font-size:13px;margin-bottom:8px;color:#2563eb;">🔔 إرسال إشعار منبثق عاجل (Live Toast) لكل المتصلين</div>
          <div style="display:flex;gap:8px;">
            <input type="text" id="cc-live-alert-input" class="cc-acp-input" placeholder="نص التنبيه المنبثق على شاشة الجميع..." style="flex:1;">
            <button type="button" id="cc-send-live-alert-btn" class="cc-acp-btn" style="background:#2563eb;padding:8px 16px !important;">بث الإشعار المنبثق</button>
          </div>
        </div>
      `;
      document.getElementById("cc-acp-send-bc")?.addEventListener("click", () => window.AcpArchiveModule?.sendGlobalBroadcast());
      document.getElementById("cc-send-live-alert-btn")?.addEventListener("click", () => {
        const txt = document.getElementById("cc-live-alert-input")?.value.trim();
        if (!txt) return notify("⚠️ تنبيه", "اكتب نص الإشعار أولاً.");
        window.__ccRef("global_alerts").push({
          title: `📢 تنبيه من ${getMe().name}`,
          text: txt,
          timestamp: Date.now()
        }).then(() => {
          document.getElementById("cc-live-alert-input").value = "";
          notify("✅ تم البث", "تم إرسال الإشعار المنبثق لجميع المتصلين.");
        });
      });
    }

    // 8. السجل الرقابي والنسخ الاحتياطي
    else if (tabName === "blueprint") {
      if (window.AiBlueprintExporter) window.AiBlueprintExporter.renderBlueprintTab(area);
    } else if (tabName === "logs") {
      area.innerHTML = `
        <div class="cc-acp-card" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <strong>📜 السجل الرقابي والتصدير الاحتياطي</strong>
          <div style="display:flex;gap:6px;">
            <button type="button" id="cc-acp-csv-btn" class="cc-acp-btn" style="background:#16a34a;">📥 تصدير السجل CSV</button>
            <button type="button" id="cc-acp-json-backup" class="cc-acp-btn" style="background:#2563eb;">💾 نسخ احتياطي للأعضاء JSON</button>
          </div>
        </div>
        <div style="margin-bottom:10px;">
          <input type="text" id="cc-acp-logs-filter" class="cc-acp-input" placeholder="🔎 فلترة السجلات بالعملية أو اسم المنفّذ...">
        </div>
        <div id="cc-acp-logs-list">جاري تحميل السجلات...</div>
      `;
      document.getElementById("cc-acp-csv-btn")?.addEventListener("click", () => window.ExportLogsModule?.exportAdminArchiveToCSV());
      document.getElementById("cc-acp-json-backup")?.addEventListener("click", () => {
        window.__ccRef("profiles").once("value").then(s => {
          const blob = new Blob([JSON.stringify(s.val() || {}, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `elite-chat-profiles-backup-${Date.now()}.json`;
          a.click();
          URL.revokeObjectURL(url);
          notify("💾 تم النسخ الاحتياطي", "تم تحميل ملف النسخة الاحتياطية لقاعدة الأعضاء بنجاح.");
        });
      });

      window.__ccRef("admin_logs").limitToLast(50).once("value").then((snap) => {
        const logs = Object.values(snap.val() || {}).reverse();
        const el = document.getElementById("cc-acp-logs-list");
        if (!el) return;
        const renderLogs = () => {
          const q = (document.getElementById("cc-acp-logs-filter")?.value || "").trim().toLowerCase();
          const filtered = q ? logs.filter(l => String(l.action || "").toLowerCase().includes(q) || String(l.by || "").toLowerCase().includes(q)) : logs;
          el.innerHTML = filtered.length ? filtered.map(l => `
          <div class="cc-acp-row" style="display:block !important;">
            <strong style="font-size:12px;">${ccEscapeHtml(l.action)}</strong>
            <div style="font-size:10px;opacity:0.75;margin-top:2px;">بواسطة: ${ccEscapeHtml(l.by || "الإدارة")} • ${l.timestamp ? new Date(l.timestamp).toLocaleString("ar-EG") : ""}</div>
          </div>
        `).join("") : `<div style="opacity:0.7;text-align:center;padding:16px;">لا توجد سجلات مطابقة.</div>`;
        };
        renderLogs();
        document.getElementById("cc-acp-logs-filter")?.addEventListener("input", renderLogs);
      });
    }
  }

  // =========================================================
  // 4. حارس التنفيذ الفعلي للعقوبات والصيانة
  // =========================================================
  
  // =========================================================
  // وضع الصيانة + بوابة دخول المطور الحصري (Developer Maintenance Bypass)
  // =========================================================
  const DEV_BYPASS_SESSION_KEY = "cc_dev_maint_bypass_v1";

  function isDeveloperUser(userObj) {
    const authUser = (typeof firebase !== "undefined" && typeof firebase.auth === "function" && firebase.auth().currentUser)
      ? firebase.auth().currentUser
      : null;
    const candidate = userObj || window.currentUserProfile || window.currentUser || {};
    const rank = String(candidate.rank || "").toLowerCase();
    const email = String(candidate.email || (authUser && authUser.email) || "").toLowerCase();
    const uid = String(candidate.uid || (authUser && authUser.uid) || "");
    const founderUid = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.FOUNDER_UID)
      ? String(APP_CONFIG.FOUNDER_UID)
      : "gveONO4LahXiInaCgPio48GFenX2";
    return rank === "founder" || Boolean(candidate.isDeveloper) || (uid !== "" && uid === founderUid);
  }

  function hasActiveDevBypass() {
    try {
      return sessionStorage.getItem(DEV_BYPASS_SESSION_KEY) === "granted";
    } catch (_) {
      return false;
    }
  }

  function renderMaintenanceScreenWithDevLogin(messageText) {
    const safeMsg = String(messageText || "المنصة في وضع الصيانة والتطوير حالياً، سنعود خلال دقائق!")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    document.body.innerHTML = `
      <div id="cc-maint-screen" dir="rtl" style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at top,#1e293b,#090d16);color:#f8fafc;padding:20px;font-family:'Cairo',sans-serif;box-sizing:border-box;">
        <div style="max-width:460px;width:100%;background:#111827;border:1px solid rgba(251,191,36,0.45);border-radius:18px;padding:26px;text-align:center;box-shadow:0 25px 60px rgba(0,0,0,0.6);">
          <div style="font-size:46px;margin-bottom:10px;">🚧</div>
          <h2 style="margin:0 0 10px 0;color:#fbbf24;font-size:20px;font-weight:900;">شات النخبة VIP في وضع الصيانة</h2>
          <p style="font-size:13px;color:#e2e8f0;line-height:1.7;margin:0 0 18px 0;">${safeMsg}</p>

          <button type="button" id="cc-open-dev-login-btn" style="width:100%;padding:10px 14px;border-radius:10px;border:1px solid rgba(56,189,248,0.45);background:linear-gradient(135deg,#1d4ed8,#0f172a);color:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit;">
            🔐 ولوج المطور فقط (Developer Login)
          </button>

          <form id="cc-dev-login-form" style="display:none;margin-top:14px;padding-top:14px;border-top:1px solid rgba(148,163,184,0.25);text-align:right;">
            <div style="font-size:12px;font-weight:800;color:#38bdf8;margin-bottom:8px;">تحقق هوية المطور لتجاوز الصيانة:</div>
            <input type="email" id="cc-dev-email" placeholder="البريد الإلكتروني لحساب المطور" required style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;margin-bottom:8px;box-sizing:border-box;font-family:inherit;">
            <input type="password" id="cc-dev-pass" placeholder="كلمة المرور" required style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;margin-bottom:10px;box-sizing:border-box;font-family:inherit;">
            <button type="submit" id="cc-dev-submit-btn" style="width:100%;padding:9px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:800;font-size:12px;cursor:pointer;font-family:inherit;">
              ✅ تأكيد الدخول كـ مطور
            </button>
            <div id="cc-dev-login-error" style="color:#f87171;font-size:11px;margin-top:8px;min-height:16px;"></div>
          </form>
        </div>
      </div>
    `;

    const openBtn = document.getElementById("cc-open-dev-login-btn");
    const form = document.getElementById("cc-dev-login-form");
    const errEl = document.getElementById("cc-dev-login-error");

    openBtn?.addEventListener("click", () => {
      if (!form) return;
      form.style.display = form.style.display === "none" ? "block" : "none";
    });

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errEl) errEl.textContent = "جاري التحقق من صلاحيات المطور...";

      const email = (document.getElementById("cc-dev-email")?.value || "").trim();
      const pass = document.getElementById("cc-dev-pass")?.value || "";
      const db = getDb();
      const auth = (typeof firebase !== "undefined" && firebase.auth) ? firebase.auth() : null;

      if (!auth || !db) {
        if (errEl) errEl.textContent = "خدمات المصادقة غير متاحة حالياً.";
        return;
      }

      try {
        const cred = await auth.signInWithEmailAndPassword(email, pass);
        const uid = cred?.user?.uid;
        if (!uid) throw new Error("تعذر تحديد هوية الحساب.");

        const profSnap = await window.__ccRef(`profiles/${uid}`).once("value");
        const prof = profSnap.val() || {};
        prof.uid = uid;
        prof.email = cred.user.email || email;

        if (!isDeveloperUser(prof)) {
          await auth.signOut();
          if (errEl) errEl.textContent = "مرفوض: هذا الحساب ليس حساب المطور المصرح له بدخول وضع الصيانة.";
          return;
        }

        sessionStorage.setItem(DEV_BYPASS_SESSION_KEY, "granted");
        if (window.AiBlueprintExporter && typeof window.AiBlueprintExporter.recordLedgerEvent === "function") {
          window.AiBlueprintExporter.recordLedgerEvent("دخول المطور أثناء وضع الصيانة", `المطور: ${prof.name || email}`);
        }
        window.location.reload();
      } catch (err) {
        if (errEl) errEl.textContent = "فشل التحقق: تأكد من البريد الإلكتروني وكلمة المرور الخاصة بالمطور.";
      }
    });
  }

  function startModerationEnforcementGuard() {
    if (guardStarted) return;
    const db = getDb();
    const me = getMe();
    if (!db || !me.uid) return;
    guardStarted = true;

    const isAdminRank = ["founder", "honor_owner", "owner", "co_owner", "super_admin", "admin", "smart_admin", "mod"].includes(me.rank);

    // مراقبة وضع الصيانة الشامل — السماح للمطور دون قفل مبكر أثناء مزامنة البروفايل
    window.__ccRef("system_settings").limitToLast(50).on("value", (snap) => {
      const s = snap.val() || {};
      if (!s.maintenanceMode) return;
      const currentProfile = window.currentUserProfile || window.currentUser || null;
      const hasAuthSession = Boolean(
        typeof firebase !== "undefined" &&
        typeof firebase.auth === "function" &&
        firebase.auth().currentUser
      );
      const allowedDev = isDeveloperUser(currentProfile) || (hasActiveDevBypass() && hasAuthSession);
      if (!allowedDev) {
        renderMaintenanceScreenWithDevLogin(s.maintenanceMessage);
      }
    });

    // مراقبة الباند
    window.__ccRef(`banned_users/${me.uid}`).limitToLast(50).on("value", (snap) => {
      const ban = snap.val();
      if (!ban) return;
      if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
        window.__ccRef(`banned_users/${me.uid}`).remove();
        window.__ccRef(`profiles/${me.uid}`).update({ isBanned: false, banExpiresAt: null });
        return;
      }
      document.body.innerHTML = `
        <div dir="rtl" style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;padding:20px;font-family:Cairo,sans-serif;">
          <div style="max-width:440px;width:100%;background:#1e293b;border:2px solid #ef4444;border-radius:18px;padding:24px;text-align:center;">
            <div style="font-size:46px;margin-bottom:10px;">⛔</div>
            <h2 style="margin:0 0 10px 0;color:#f87171;">تم حظرك من دخول شات النخبة VIP</h2>
            <p style="font-size:14px;"><strong>السبب:</strong> ${ban.reason || "مخالفة القوانين"}</p>
            <p style="font-size:14px;color:#fbbf24;"><strong>المتبقي:</strong> ${formatDurationRemaining(ban.expiresAt)}</p>
          </div>
        </div>
      `;
    });

    // مراقبة الطرد
    window.__ccRef(`kicked_users/${me.uid}`).limitToLast(50).on("value", (snap) => {
      const kick = snap.val();
      if (!kick) return;
      if (Date.now() - Number(kick.timestamp || 0) < 12000) {
        window.__ccRef(`kicked_users/${me.uid}`).remove();
        alert(`👢 تم طردك من الغرفة بواسطة ${kick.byName || "الإدارة"}\nالسبب: ${kick.reason || "مخالفة القوانين"}`);
        window.location.reload();
      }
    });

    // مراقبة الكتم
    window.__ccRef(`muted_users/${me.uid}`).limitToLast(50).on("value", (snap) => {
      const mute = snap.val();
      const inp = document.getElementById("chat-msg-input");
      if (!mute) {
        if (inp && inp.dataset.wasMuted) {
          delete inp.dataset.wasMuted;
          inp.disabled = false;
          inp.placeholder = "اكتب رسالتك أو الصق رابط يوتيوب...";
        }
        return;
      }
      if (mute.expiresAt && Number(mute.expiresAt) > 0 && Date.now() >= Number(mute.expiresAt)) {
        window.__ccRef(`muted_users/${me.uid}`).remove();
        return;
      }
      if (inp) {
        inp.dataset.wasMuted = "1";
        inp.disabled = true;
        inp.value = "";
        inp.placeholder = `🔇 أنت مكتوم (${formatDurationRemaining(mute.expiresAt)}) — السبب: ${mute.reason}`;
      }
    });
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button, a, [role='button']");
    if (!btn) return;
    const txt = btn.textContent.trim();
    if (txt === "لوحة الإدارة" || txt === "لوحة التحكم (ACP)" || txt === "لوحة التحكم") {
      e.preventDefault();
      e.stopPropagation();
      openFullAdminControlPanel();
    }
  }, true);

  
  // =========================================================
  // 5. زر اختصار الإدارة السريع (⚙️) + عرض الأوسمة الخاصة في قائمة المتواجدين
  // =========================================================
  const ADMIN_RANKS = ["founder", "honor_owner", "owner", "co_owner", "super_admin", "admin", "smart_admin", "mod"];
  const cachedSpecialTitles = {};
  let titlesLoaded = false;

  function preloadSpecialTitles() {
    if (titlesLoaded) return;
    const db = getDb();
    if (!db) return;
    titlesLoaded = true;
    window.__ccRef("profiles").limitToLast(50).on("value", (snap) => {
      const all = snap.val() || {};
      Object.entries(all).forEach(([uid, u]) => {
        if (u && u.specialTitle) cachedSpecialTitles[uid] = u.specialTitle;
        else delete cachedSpecialTitles[uid];
      });
      decorateOnlineUsersList();
    });
  }

  function canCurrentUserModerate() {
    const me = getMe();
    return ADMIN_RANKS.includes(me.rank);
  }

  function extractUidFromUserRow(row) {
    if (!row) return null;
    if (row.dataset.uid) return row.dataset.uid;
    if (row.dataset.userId) return row.dataset.userId;
    const attrUid = row.getAttribute("data-uid") || row.getAttribute("data-id");
    if (attrUid) return attrUid;

    const onclickStr = row.getAttribute("onclick") || "";
    const m = onclickStr.match(/["']([a-zA-Z0-9_-]{8,})["']/);
    if (m) return m[1];

    const childWithUid = row.querySelector("[data-uid], [onclick]");
    if (childWithUid) {
      if (childWithUid.dataset.uid) return childWithUid.dataset.uid;
      const cm = (childWithUid.getAttribute("onclick") || "").match(/["']([a-zA-Z0-9_-]{8,})["']/);
      if (cm) return cm[1];
    }
    return null;
  }

  function decorateOnlineUsersList() {
    const list = document.getElementById("online-users-list");
    if (!list) return;

    const isAdmin = canCurrentUserModerate();
    const rows = Array.from(list.children);

    rows.forEach((row) => {
      const uid = extractUidFromUserRow(row);
      if (!uid) return;
      row.dataset.ccResolvedUid = uid;

      // 1. إظهار الوسام الخاص للعضو إن وجد
      const titleText = cachedSpecialTitles[uid];
      let badgeEl = row.querySelector(".cc-special-title-pill");
      if (titleText) {
        if (!badgeEl) {
          badgeEl = document.createElement("span");
          badgeEl.className = "cc-special-title-pill";
          badgeEl.style.cssText = "display:inline-block;margin-right:5px;padding:1px 6px;border-radius:6px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;font-size:10px;font-weight:800;vertical-align:middle;";
          const nameTarget = row.querySelector("strong, b, .user-name, span") || row;
          nameTarget.appendChild(badgeEl);
        }
        badgeEl.textContent = titleText;
      } else if (badgeEl) {
        badgeEl.remove();
      }

      // 2. إضافة زر الاختصار الإداري السريع (⚙️) للإدارة فقط
      if (!isAdmin) return;
      if (row.querySelector(".cc-quick-admin-gear")) return;

      row.style.setProperty("position", "relative", "important");
      const gearBtn = document.createElement("button");
      gearBtn.type = "button";
      gearBtn.className = "cc-quick-admin-gear";
      gearBtn.title = "إدارة سريعة: طرد / كتم / باند / ترقية";
      gearBtn.innerHTML = "⚙️";
      gearBtn.style.cssText = "position:absolute;left:8px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:7px;border:1px solid rgba(37,99,235,0.35);background:rgba(37,99,235,0.12);color:#2563eb;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:5;transition:all 0.15s;";

      gearBtn.addEventListener("mouseenter", () => {
        gearBtn.style.background = "#2563eb";
        gearBtn.style.color = "#ffffff";
      });
      gearBtn.addEventListener("mouseleave", () => {
        gearBtn.style.background = "rgba(37,99,235,0.12)";
        gearBtn.style.color = "#2563eb";
      });

      gearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const rawName = (row.querySelector("strong, b, .user-name")?.textContent || row.textContent || "عضو").replace(/⚙️/g, "").trim();
        openDirectMemberAdminModal(uid, rawName);
      });

      row.appendChild(gearBtn);
    });
  }

  
  let currentOnlineFilterText = "";
  let currentOnlineRoleFilter = "all";

  function applyOnlineUsersFilter() {
    const list = document.getElementById("online-users-list");
    if (!list) return;
    const q = currentOnlineFilterText.trim().toLowerCase();
    const role = currentOnlineRoleFilter;

    Array.from(list.children).forEach((row) => {
      const txt = (row.textContent || "").toLowerCase();
      const html = (row.innerHTML || "").toLowerCase();
      const matchName = !q || txt.includes(q);

      let matchRole = true;
      if (role === "admin") {
        matchRole = /founder|owner|admin|mod|مؤسس|أونر|إدار|مشرف/.test(txt) || /founder|owner|admin|mod/.test(html);
      } else if (role === "vip") {
        matchRole = /vip|ملكي|ذهبي|ماسي|فضي/.test(txt) || /vip_/.test(html);
      }

      row.style.setProperty("display", (matchName && matchRole) ? "" : "none", "important");
    });
  }

  function ensureOnlineUsersSearchBar() {
    const list = document.getElementById("online-users-list");
    if (!list || !list.parentElement) return;
    if (document.getElementById("cc-online-search-wrapper")) return;

    const wrapper = document.createElement("div");
    wrapper.id = "cc-online-search-wrapper";
    wrapper.style.cssText = "padding:8px;border-bottom:1px solid rgba(59,153,216,0.25);background:rgba(59,153,216,0.06);direction:rtl;display:flex;flex-direction:column;gap:6px;flex-shrink:0;";

    wrapper.innerHTML = `
      <div style="position:relative;display:flex;align-items:center;">
        <input type="text" id="cc-online-search-input" placeholder="🔍 ابحث عن متصل الآن..." style="width:100%;padding:6px 10px 6px 26px;border-radius:8px;border:1px solid #93c5fd;background:#ffffff;color:#0f172a;font-size:12px;font-family:inherit;box-sizing:border-box;">
        <button type="button" id="cc-online-search-clear" title="مسح البحث" style="position:absolute;left:6px;background:none;border:none;color:#64748b;font-size:14px;cursor:pointer;display:none;">&times;</button>
      </div>
      <div style="display:flex;gap:4px;">
        <button type="button" class="cc-onl-tab active" data-role="all" style="flex:1;padding:4px 6px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">الكل</button>
        <button type="button" class="cc-onl-tab" data-role="admin" style="flex:1;padding:4px 6px;border-radius:6px;border:none;background:rgba(37,99,235,0.12);color:inherit;font-size:11px;font-weight:700;cursor:pointer;">🛡️ الإدارة</button>
        <button type="button" class="cc-onl-tab" data-role="vip" style="flex:1;padding:4px 6px;border-radius:6px;border:none;background:rgba(37,99,235,0.12);color:inherit;font-size:11px;font-weight:700;cursor:pointer;">👑 VIP</button>
      </div>
    `;

    list.parentElement.insertBefore(wrapper, list);

    const inputEl = document.getElementById("cc-online-search-input");
    const clearBtn = document.getElementById("cc-online-search-clear");

    inputEl.addEventListener("input", () => {
      currentOnlineFilterText = inputEl.value;
      clearBtn.style.display = currentOnlineFilterText ? "block" : "none";
      applyOnlineUsersFilter();
    });

    clearBtn.addEventListener("click", () => {
      inputEl.value = "";
      currentOnlineFilterText = "";
      clearBtn.style.display = "none";
      applyOnlineUsersFilter();
    });

    const tabs = wrapper.querySelectorAll(".cc-onl-tab");
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabs.forEach((b) => {
          b.style.background = "rgba(37,99,235,0.12)";
          b.style.color = "inherit";
        });
        btn.style.background = "#2563eb";
        btn.style.color = "#ffffff";
        currentOnlineRoleFilter = btn.dataset.role;
        applyOnlineUsersFilter();
      });
    });
  }

  function initOnlineUsersObserver() {
    ensureOnlineUsersSearchBar();
    preloadSpecialTitles();
    const list = document.getElementById("online-users-list");
    if (!list || list.dataset.ccAdminObserved) return;
    list.dataset.ccAdminObserved = "1";

    decorateOnlineUsersList();
    const observer = new MutationObserver(() => { decorateOnlineUsersList(); applyOnlineUsersFilter(); });
    observer.observe(list, { childList: true, subtree: false });
  }

  setTimeout(initOnlineUsersObserver, 2000);

  setTimeout(startModerationEnforcementGuard, 2500);

  window.AdminSpecialUpgrades = {
    executePunishment,
    openFullAdminControlPanel,
    openDirectMemberAdminModal,
    applySpecialUpgrade
  };
  window.openAcpArchiveModal = openFullAdminControlPanel;
window.openFullAdminControlPanel = openFullAdminControlPanel;
  window.openAcpModal = function() {
    return openFullAdminControlPanel();
  };
})();


  // زر مسح محتوى الشات بالكامل — للمطور فقط باللون الأحمر
  if (!window.__ccDevClearAllChatBound) {
    window.__ccDevClearAllChatBound = true;

    const checkIsStrictDeveloper = () => {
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
        for (const c of candidates) {
          if (!c) continue;
          if (typeof isDeveloperUser === "function" && isDeveloperUser(c)) return true;
          const r = String(c.role || c.rank || c.userRole || "").toLowerCase();
          if (r === "developer" || r === "dev" || r === "founder" || c.isDeveloper === true) return true;
        }
        const savedRole = String(localStorage.getItem("cc_role") || localStorage.getItem("role") || "").toLowerCase();
        if (savedRole === "developer" || savedRole === "dev" || savedRole === "founder") return true;
        const savedUid = localStorage.getItem("cc_uid") || localStorage.getItem("uid") || "";
        if (savedUid && typeof isDeveloperUser === "function" && isDeveloperUser({ uid: savedUid })) return true;
      } catch (_) {}
      return false;
    };

    const getCurrentChatRoomId = () => {
      try {
        if (window.ChatCore?.currentRoomId) return String(window.ChatCore.currentRoomId);
        if (window.currentRoomId) return String(window.currentRoomId);
        const activeRoomEl = document.querySelector("[data-room-id].active, .room-item.active, [aria-selected='true'][data-room-id]");
        if (activeRoomEl?.getAttribute("data-room-id")) return String(activeRoomEl.getAttribute("data-room-id"));
      } catch (_) {}
      return "general";
    };

    const executeDeveloperFullChatClear = async () => {
      if (!__ccIsStrictDeveloperOnly()) { if (typeof window.showToast === "function") window.showToast("⛔ مسح محتوى الغرف مسموح للمطور فقط"); return; }
      const ok = confirm("⚠️ تحذير للمطور: هل أنت متأكد من مسح محتوى الشات بالكامل؟");
      if (!ok) return;

      const roomId = getCurrentChatRoomId();
      const msgBox = document.getElementById("messages-container");
      if (msgBox) {
        msgBox.innerHTML = "";
      }

      try {
        if (typeof window.__ccRef === "function") {
          await window.__ccRef(`rooms/${roomId}/messages`).remove();
        } else if (window.firebase?.database) {
          await window.firebase.database().ref(`rooms/${roomId}/messages`).remove();
        }
      } catch (_) {}

      if (typeof window.showToast === "function") {
        window.showToast("🗑️ تم مسح محتوى الشات بالكامل بواسطة المطور.");
      }
    };

    const syncDeveloperClearButton = () => {
      const isDev = checkIsStrictDeveloper();
      const msgBox = document.getElementById("messages-container");
      let btn = document.getElementById("cc-dev-clear-all-chat-btn");

      if (!isDev) {
        if (btn) btn.remove();
        return;
      }

      if (!msgBox || !msgBox.parentElement) return;

      if (!btn) {
        btn = document.createElement("button");
        btn.id = "cc-dev-clear-all-chat-btn";
        btn.type = "button";
        btn.textContent = "🗑️ مسح الشات بالكامل";
        btn.title = "مسح محتوى الشات بالكامل (للمطور فقط)";
        btn.style.cssText = [
          "display:inline-flex",
          "align-items:center",
          "gap:6px",
          "background:#dc2626",
          "color:#ffffff",
          "border:1px solid #ef4444",
          "border-radius:8px",
          "padding:6px 12px",
          "margin:0 0 8px 0",
          "font-size:12px",
          "font-weight:800",
          "cursor:pointer",
          "box-shadow:0 2px 8px rgba(220,38,38,0.35)"
        ].join(";");
        btn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          executeDeveloperFullChatClear();
        });
        msgBox.parentElement.insertBefore(btn, msgBox);
      } else {
        btn.style.display = "inline-flex";
      }
    };

    window.ccClearAllChatAsDeveloper = executeDeveloperFullChatClear;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", syncDeveloperClearButton, { once: true });
    } else {
      syncDeveloperClearButton();
    }
    setInterval(syncDeveloperClearButton, 2000);
  }


(function ensureRedClearButtonBesideAdmin() {
  if (window.__ccRedClearBesideAdminBound) return;
  window.__ccRedClearBesideAdminBound = true;

  const clearRoomMessagesNow = async () => {
    if (!__ccIsStrictDeveloperOnly()) {
      if (typeof window.showToast === "function") window.showToast("⛔ مسح محتوى الغرف مسموح للمطور فقط");
      return;
    }
    const roomId = window.currentRoom || window.currentRoomId || "general";
    if (!confirm("هل أنت متأكد من مسح كل رسائل الشات في الغرفة الحالية؟")) return;

    try {
      if (typeof window.__ccRef === "function") {
        await window.__ccRef(`rooms/${roomId}/messages`).remove();
      } else if (window.firebase && typeof window.firebase.database === "function") {
        await window.firebase.database().ref(`rooms/${roomId}/messages`).remove();
      }
    } catch (err) {
      console.error("Clear chat error:", err);
    }

    const containers = document.querySelectorAll("#messages-container, .messages-container, [id*='messages'], [class*='messages-list']");
    containers.forEach((box) => {
      if (box && box.id !== "cc-dev-clear-all-chat-btn") {
        box.innerHTML = "";
      }
    });
  };

  const attachBesideAdmin = () => {
    if (document.getElementById("cc-beside-admin-clear-btn")) return;

    const allEls = Array.from(document.querySelectorAll("button, a, div, span"));
    const adminTrigger = allEls.find((el) => {
      if (!el || el.offsetParent === null) return false;
      if (el.id === "cc-beside-admin-clear-btn" || el.id === "cc-dev-clear-all-chat-btn") return false;
      if (el.children.length > 2) return false;
      const txt = (el.textContent || "").trim();
      return /لوحة الإدارة|لوحة التحكم|ACP|إدارة/i.test(txt) && txt.length <= 32;
    });

    if (!adminTrigger || !adminTrigger.parentElement) return;

    const btn = document.createElement("button");
    btn.id = "cc-beside-admin-clear-btn";
    btn.type = "button";
    btn.textContent = "🗑️ مسح الشات";
    btn.title = "مسح جميع رسائل الغرفة الحالية";
    btn.style.cssText = [
      "display:inline-flex",
      "align-items:center",
      "gap:4px",
      "margin-right:6px",
      "margin-left:6px",
      "padding:5px 10px",
      "border-radius:8px",
      "border:1px solid #ef4444",
      "background:#dc2626",
      "color:#ffffff",
      "font-size:12px",
      "font-weight:800",
      "cursor:pointer",
      "z-index:9999"
    ].join(";");

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearRoomMessagesNow();
    });

    adminTrigger.insertAdjacentElement("afterend", btn);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachBesideAdmin, { once: true });
  } else {
    attachBesideAdmin();
  }
  setInterval(attachBesideAdmin, 1500);
})();
