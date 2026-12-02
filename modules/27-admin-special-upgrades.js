/**
 * الوحدة 27: إصلاح أزرار الإدارة في البروفايل + نظام الترقيات الخاصة والأوسمة الاستثنائية
 * متوافقة بالكامل مع Firebase Realtime Database وبروفايل النخبة الموسّع
 */
(function () {
  const SPECIAL_RANKS = [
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

  // استخراج معرف العضو المفتوح بروفايله حالياً
  function detectViewedTargetUid() {
    if (window.currentViewedProfileUid) return window.currentViewedProfileUid;
    if (window.viewedUserUid) return window.viewedUserUid;
    const modal = document.querySelector("[data-target-uid]");
    if (modal) return modal.getAttribute("data-target-uid");
    return getMe().uid;
  }

  // تنفيذ إرسال تحذير إداري للعضو
  function sendOfficialWarning(targetUid) {
    const db = getDb();
    const me = getMe();
    if (!db || !targetUid) return notify("⚠️ تنبيه", "تعذر تحديد العضو المستهدف.");

    const reason = prompt("⚠️ اكتب نص التحذير الإداري الرسمي الموجه للعضو:");
    if (!reason || !reason.trim()) return;

    db.ref(`profiles/${targetUid}`).once("value").then((snap) => {
      const target = snap.val() || {};
      const targetName = target.name || "العضو";

      // حفظ التحذير في سجل العضو وفي سجل الإدارة
      db.ref(`warnings/${targetUid}`).push({
        byUid: me.uid,
        byName: me.name,
        reason: reason.trim(),
        timestamp: Date.now()
      });

      db.ref("admin_logs").push({
        action: `تحذير إداري من ${me.name} إلى ${targetName}: ${reason.trim()}`,
        by: me.name,
        timestamp: Date.now()
      });

      db.ref(`rooms/${getRoomId()}/messages`).push({
        uid: "system_warning",
        name: "⚠️ تنبيه إداري",
        text: `تم توجيه تحذير إداري رسمي إلى «${targetName}» بواسطة ${me.name} — السبب: ${reason.trim()}`,
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      });

      notify("✅ تم إرسال التحذير", `تم تسجيل التحذير الإداري ضد «${targetName}» وبث التنبيه.`);
    });
  }

  // فتح لوحة التحكم الشاملة ACP بشكل مضمون
  function openFullAdminControlPanel() {
    if (typeof window.openAcpArchiveModal === "function") {
      window.openAcpArchiveModal();
      const acpModal = document.getElementById("acp-archive-modal") || document.querySelector("[id*='acp']");
      if (acpModal) {
        acpModal.classList.remove("hidden");
        acpModal.style.setProperty("display", "flex", "important");
        acpModal.style.setProperty("z-index", "10120", "important");
        return;
      }
    }

    // نافذة بديلة متكاملة في حال كانت النافذة الأصلية مخفية
    const existing = document.getElementById("cc-fallback-acp-overlay");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "cc-fallback-acp-overlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:10130;padding:16px;direction:rtl;";
    overlay.innerHTML = `
      <div style="background:var(--cc-panel-bg,#fff);color:inherit;width:100%;max-width:520px;border-radius:18px;padding:20px;box-shadow:0 24px 50px rgba(0,0,0,0.35);border:1px solid rgba(59,153,216,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:16px;font-weight:900;">🛡️ لوحة إدارة التحكم السريعة (ACP)</h3>
          <button type="button" id="cc-close-fallback-acp" style="background:none;border:none;font-size:22px;cursor:pointer;color:inherit;">&times;</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          <button type="button" id="cc-acp-btn-room" style="padding:10px;border-radius:10px;border:none;background:#3b99d8;color:#fff;font-weight:800;cursor:pointer;">➕ إنشاء غرفة جديدة</button>
          <button type="button" id="cc-acp-btn-broadcast" style="padding:10px;border-radius:10px;border:none;background:#f58220;color:#fff;font-weight:800;cursor:pointer;">📢 إعلان إداري عام</button>
          <button type="button" id="cc-acp-btn-quiz" style="padding:10px;border-radius:10px;border:none;background:#22c55e;color:#fff;font-weight:800;cursor:pointer;">🎯 إطلاق مسابقة فورية</button>
          <button type="button" id="cc-acp-btn-export" style="padding:10px;border-radius:10px;border:none;background:#6366f1;color:#fff;font-weight:800;cursor:pointer;">📥 تصدير سجل الإدارة CSV</button>
        </div>
        <div style="font-size:12px;opacity:0.8;text-align:center;">
          لترقية أي عضو أو منحه وساماً خاصاً، افتح بروفايل العضو واختر تاب <strong>«الإدارة»</strong>.
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
    document.getElementById("cc-close-fallback-acp").addEventListener("click", () => overlay.remove());
    document.getElementById("cc-acp-btn-room").addEventListener("click", () => window.AcpArchiveModule?.createDynamicRoom());
    document.getElementById("cc-acp-btn-broadcast").addEventListener("click", () => window.AcpArchiveModule?.sendGlobalBroadcast());
    document.getElementById("cc-acp-btn-quiz").addEventListener("click", () => window.QuizBotModule?.askNow());
    document.getElementById("cc-acp-btn-export").addEventListener("click", () => window.ExportLogsModule?.exportAdminArchiveToCSV());
  }

  // تطبيق ترقية خاصة (رتبة أو وسام استثنائي أو ذهب)
  function applySpecialUpgrade(targetUid, rankValue, specialTitle, bonusCoins) {
    const db = getDb();
    const me = getMe();
    if (!db || !targetUid) return notify("⚠️ تنبيه", "يرجى تحديد العضو أولاً.");

    const ref = db.ref(`profiles/${targetUid}`);
    ref.once("value").then((snap) => {
      const target = snap.val() || {};
      const targetName = target.name || "عضو النخبة";
      const updates = {};
      const changesText = [];

      if (rankValue) {
        updates.rank = rankValue;
        const rObj = SPECIAL_RANKS.find(r => r.value === rankValue);
        changesText.push(`الرتبة: ${rObj ? rObj.label : rankValue}`);
      }
      if (specialTitle && specialTitle.trim()) {
        updates.specialTitle = specialTitle.trim();
        changesText.push(`الوسام الخاص: «${specialTitle.trim()}»`);
      }
      if (bonusCoins && Number(bonusCoins) > 0) {
        updates.coins = Number(target.coins || 0) + Number(bonusCoins);
        changesText.push(`مكافأة: +${Number(bonusCoins)} 🪙`);
      }

      if (Object.keys(updates).length === 0) {
        return notify("⚠️ تنبيه", "اختر رتبة أو اكتب وساماً خاصاً قبل الضغط على تطبيق.");
      }

      ref.update(updates).then(() => {
        db.ref("admin_logs").push({
          action: `ترقية خاصة لـ ${targetName} (${changesText.join(" | ")}) بواسطة ${me.name}`,
          by: me.name,
          timestamp: Date.now()
        });

        db.ref(`rooms/${getRoomId()}/messages`).push({
          uid: "system_upgrade",
          name: "👑 ترقيات النخبة الخاصة",
          text: `🎉 مبروك لـ «${targetName}» حصوله على ترقية خاصة (${changesText.join(" • ")}) بقرار من ${me.name}!`,
          isSystem: true,
          timestamp: firebase.database.ServerValue.TIMESTAMP
        });

        notify("👑 تمت الترقية بنجاح", `تم تحديث حساب «${targetName}» وإعلان التهنئة في الغرفة!`);
      });
    });
  }

  // حقن لوحة الترقيات الخاصة وربط أزرار الإدارة داخل البروفايل عند ظهوره
  function enhanceAdminTabInProfile() {
    // 1. ربط أزرار "عرض تحذير" و "لوحة الإدارة" أينما ظهرت في النوافذ المنبثقة
    document.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.ccAdminWired) return;
      const txt = btn.textContent.trim();

      if (txt.includes("تحذير")) {
        btn.dataset.ccAdminWired = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          sendOfficialWarning(detectViewedTargetUid());
        });
      } else if (txt.includes("لوحة الإدارة") || txt.includes("لوحة التحكم")) {
        btn.dataset.ccAdminWired = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openFullAdminControlPanel();
        });
      }
    });

    // 2. حقن صندوق الترقيات الخاصة والأوسمة الاستثنائية داخل لوحة الإشراف في البروفايل
    const adminPanels = Array.from(document.querySelectorAll("div")).filter(
      (el) => (el.textContent.includes("تحذير") || el.textContent.includes("الإشراف")) && el.offsetHeight > 60 && el.offsetHeight < 500
    );

    adminPanels.forEach((panel) => {
      if (panel.querySelector("#cc-special-upgrade-box")) return;
      // التأكد أنه داخل نافذة بروفايل وليس داخل الشات
      if (!panel.closest("[id*='profile'], [id*='modal'], [style*='z-index']")) return;

      const targetUid = detectViewedTargetUid();
      const box = document.createElement("div");
      box.id = "cc-special-upgrade-box";
      box.style.cssText = "margin-top:12px;padding:12px;border-radius:12px;background:linear-gradient(135deg,rgba(245,130,32,0.12),rgba(59,153,216,0.12));border:1px solid rgba(245,130,32,0.35);direction:rtl;";
      box.innerHTML = `
        <div style="font-weight:900;font-size:13px;color:#f58220;margin-bottom:8px;">
          👑 ترقية خاصة ومنح وسام استثنائي للعضو
        </div>
        <select id="cc-up-rank-select" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #93c5fd;margin-bottom:8px;background:#fff;color:#0f172a;font-size:12px;font-weight:700;">
          <option value="">-- اختر الرتبة الخاصة الجديدة --</option>
          ${SPECIAL_RANKS.map(r => `<option value="${r.value}">${r.label}</option>`).join("")}
        </select>
        <input type="text" id="cc-up-special-title" placeholder="وسام أو لقب خاص (مثال: سفير النخبة 🎖️)" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #93c5fd;margin-bottom:8px;background:#fff;color:#0f172a;font-size:12px;">
        <div style="display:flex;gap:8px;">
          <input type="number" id="cc-up-bonus-coins" placeholder="مكافأة ذهب (اختياري)" style="width:140px;padding:7px 10px;border-radius:8px;border:1px solid #93c5fd;background:#fff;color:#0f172a;font-size:12px;">
          <button type="button" id="cc-up-apply-btn" style="flex:1;padding:8px;border-radius:8px;border:none;background:#22c55e;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">
            ✅ تطبيق الترقية الخاصة
          </button>
        </div>
      `;

      panel.appendChild(box);

      box.querySelector("#cc-up-apply-btn").addEventListener("click", () => {
        const rVal = box.querySelector("#cc-up-rank-select").value;
        const tVal = box.querySelector("#cc-up-special-title").value;
        const cVal = box.querySelector("#cc-up-bonus-coins").value;
        applySpecialUpgrade(targetUid, rVal, tVal, cVal);
      });
    });
  }

  // التقاط معرف العضو عند فتح البروفايل الموسّع لحفظه في currentViewedProfileUid
  const origOpenExt = window.openExtendedProfile;
  if (typeof origOpenExt === "function") {
    window.openExtendedProfile = function (targetUid, activeTab) {
      if (targetUid) window.currentViewedProfileUid = targetUid;
      return origOpenExt.apply(this, arguments);
    };
  }

  setInterval(enhanceAdminTabInProfile, 700);

  window.AdminSpecialUpgrades = {
    sendOfficialWarning,
    openFullAdminControlPanel,
    applySpecialUpgrade
  };
})();
