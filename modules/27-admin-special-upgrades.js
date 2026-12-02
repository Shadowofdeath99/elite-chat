/**
 * الوحدة 27: نظام الإدارة والعقوبات الزمنية الشامل (Full ACP & Moderation Suite)
 * - طرد فوري (Kick)
 * - كتم مؤقت (Timed Mute) مع منع الكتابة فعلياً
 * - باند مؤقت ودائم (Timed & Permanent Ban) مع حارس دخول لحظي
 * - ترقيات خاصة، أوسمة استثنائية، وإدارة كاملة للأعضاء والمحظورين والغرف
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

  let myMuteData = null;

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

  function detectViewedTargetUid() {
    if (window.currentViewedProfileUid) return window.currentViewedProfileUid;
    if (window.viewedUserUid) return window.viewedUserUid;
    const modal = document.querySelector("[data-target-uid]");
    if (modal) return modal.getAttribute("data-target-uid");
    return getMe().uid;
  }

  function logAndAnnounce(actionText, publicAnnouncement) {
    const db = getDb();
    const me = getMe();
    if (!db) return;

    db.ref("admin_logs").push({
      action: actionText,
      by: me.name,
      byUid: me.uid || "",
      timestamp: Date.now()
    });

    if (publicAnnouncement) {
      db.ref(`rooms/${getRoomId()}/messages`).push({
        uid: "system_moderation",
        name: "🛡️ الرقابة الإدارية",
        text: publicAnnouncement,
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      });
    }
  }

  // =========================================================
  // 1. دوال العقوبات الفعلية (تحذير، كتم زمني، طرد فوري، باند زمني/دائم، فك الحظر)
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

    db.ref(`profiles/${targetUid}`).once("value").then((snap) => {
      const target = snap.val() || {};
      const targetName = target.name || "عضو النخبة";

      if (type === "warn") {
        db.ref(`warnings/${targetUid}`).push({
          byUid: me.uid, byName: me.name, reason, timestamp: Date.now()
        });
        logAndAnnounce(
          `تحذير إداري لـ ${targetName} بواسطة ${me.name}: ${reason}`,
          `⚠️ تم توجيه تحذير إداري رسمي إلى «${targetName}» بواسطة ${me.name} — السبب: ${reason}`
        );
        notify("⚠️ تم إرسال التحذير", `تم تسجيل تحذير رسمي ضد «${targetName}».`);
      }

      else if (type === "mute") {
        db.ref(`muted_users/${targetUid}`).set({
          uid: targetUid,
          name: targetName,
          reason,
          durationLabel: durLabel,
          expiresAt,
          byName: me.name,
          timestamp: Date.now()
        });
        logAndAnnounce(
          `كتم مؤقت لـ ${targetName} (${durLabel}) بواسطة ${me.name}: ${reason}`,
          `🔇 تم كتم «${targetName}» عن الكتابة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`
        );
        notify("🔇 تم تنفيذ الكتم", `تم كتم «${targetName}» لمدة ${durLabel}.`);
      }

      else if (type === "kick") {
        db.ref(`kicked_users/${targetUid}`).set({
          uid: targetUid,
          name: targetName,
          roomId: getRoomId(),
          reason,
          byName: me.name,
          timestamp: Date.now()
        });
        logAndAnnounce(
          `طرد فوري لـ ${targetName} بواسطة ${me.name}: ${reason}`,
          `👢 تم طرد «${targetName}» من الغرفة بواسطة ${me.name} — السبب: ${reason}`
        );
        notify("👢 تم الطرد الفوري", `تم طرد «${targetName}» من الغرفة بنجاح.`);
      }

      else if (type === "ban") {
        db.ref(`banned_users/${targetUid}`).set({
          uid: targetUid,
          name: targetName,
          reason,
          durationLabel: durLabel,
          expiresAt,
          byName: me.name,
          timestamp: Date.now()
        });
        db.ref(`profiles/${targetUid}`).update({ isBanned: true, banExpiresAt: expiresAt });
        logAndAnnounce(
          `باند (${durLabel}) لـ ${targetName} بواسطة ${me.name}: ${reason}`,
          `⛔ تم حظر «${targetName}» من المنصة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`
        );
        notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
      }

      else if (type === "unban") {
        db.ref(`banned_users/${targetUid}`).remove();
        db.ref(`muted_users/${targetUid}`).remove();
        db.ref(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
        logAndAnnounce(
          `فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`,
          `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`
        );
        notify("✅ تم فك الحظر والكتم", `أصبح بإمكان «${targetName}» الدخول والكتابة الآن.`);
      }
    });
  }

  function applySpecialUpgrade(targetUid, rankValue, specialTitle, bonusCoins) {
    const db = getDb();
    const me = getMe();
    if (!db || !targetUid) return notify("⚠️ تنبيه", "يرجى تحديد العضو أولاً.");

    const ref = db.ref(`profiles/${targetUid}`);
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
      if (specialTitle && specialTitle.trim()) {
        updates.specialTitle = specialTitle.trim();
        changes.push(`الوسام الخاص: «${specialTitle.trim()}»`);
      }
      if (bonusCoins && Number(bonusCoins) !== 0) {
        updates.coins = Math.max(0, Number(target.coins || 0) + Number(bonusCoins));
        changes.push(`الذهب: ${Number(bonusCoins) > 0 ? "+" : ""}${Number(bonusCoins)} 🪙`);
      }

      if (Object.keys(updates).length === 0) {
        return notify("⚠️ تنبيه", "اختر رتبة أو وساماً خاصاً أو مبلغ ذهب أولاً.");
      }

      ref.update(updates).then(() => {
        logAndAnnounce(
          `ترقية/تعديل حساب ${targetName} (${changes.join(" | ")}) بواسطة ${me.name}`,
          `👑 قرار إداري: تم تحديث حساب «${targetName}» (${changes.join(" • ")}) بواسطة ${me.name}!`
        );
        notify("👑 تم التحديث بنجاح", `تم حفظ التغييرات لحساب «${targetName}».`);
      });
    });
  }

  // =========================================================
  // 2. حارس التنفيذ الفعلي (Enforcement Guard) للعضو المعاقب
  // =========================================================
  function startModerationEnforcementGuard() {
    const db = getDb();
    const me = getMe();
    if (!db || !me.uid) return;

    // أ) مراقبة الباند الزمني أو الدائم
    db.ref(`banned_users/${me.uid}`).on("value", (snap) => {
      const ban = snap.val();
      if (!ban) return;
      if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
        db.ref(`banned_users/${me.uid}`).remove();
        db.ref(`profiles/${me.uid}`).update({ isBanned: false, banExpiresAt: null });
        return;
      }
      const rem = formatDurationRemaining(ban.expiresAt);
      document.body.innerHTML = `
        <div dir="rtl" style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;padding:20px;font-family:Cairo,sans-serif;">
          <div style="max-width:440px;width:100%;background:#1e293b;border:2px solid #ef4444;border-radius:18px;padding:24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.5);">
            <div style="font-size:46px;margin-bottom:10px;">⛔</div>
            <h2 style="margin:0 0 10px 0;color:#f87171;">تم حظرك من دخول شات النخبة VIP</h2>
            <p style="font-size:14px;opacity:0.9;margin-bottom:8px;"><strong>السبب:</strong> ${ban.reason || "مخالفة القوانين"}</p>
            <p style="font-size:14px;color:#fbbf24;margin-bottom:14px;"><strong>المدة المتبقية لفك الحظر:</strong> ${rem}</p>
            <div style="font-size:12px;opacity:0.7;">بواسطة: ${ban.byName || "الإدارة"}</div>
          </div>
        </div>
      `;
    });

    // ب) مراقبة الطرد الفوري من الغرفة
    db.ref(`kicked_users/${me.uid}`).on("value", (snap) => {
      const kick = snap.val();
      if (!kick) return;
      if (Date.now() - Number(kick.timestamp || 0) < 12000) {
        db.ref(`kicked_users/${me.uid}`).remove();
        alert(`👢 تم طردك من الغرفة بواسطة ${kick.byName || "الإدارة"}\nالسبب: ${kick.reason || "مخالفة القوانين"}`);
        window.location.reload();
      }
    });

    // ج) مراقبة الكتم المؤقت ومنع الإرسال في مربع الكتابة
    db.ref(`muted_users/${me.uid}`).on("value", (snap) => {
      const mute = snap.val();
      if (!mute) {
        myMuteData = null;
        const inp = document.getElementById("chat-msg-input");
        if (inp && inp.dataset.wasMuted) {
          delete inp.dataset.wasMuted;
          inp.disabled = false;
          inp.placeholder = "اكتب رسالتك أو الصق رابط يوتيوب...";
        }
        return;
      }
      if (mute.expiresAt && Number(mute.expiresAt) > 0 && Date.now() >= Number(mute.expiresAt)) {
        db.ref(`muted_users/${me.uid}`).remove();
        myMuteData = null;
        return;
      }
      myMuteData = mute;
      const inp = document.getElementById("chat-msg-input");
      if (inp) {
        inp.dataset.wasMuted = "1";
        inp.disabled = true;
        inp.value = "";
        inp.placeholder = `🔇 أنت مكتوم (${formatDurationRemaining(mute.expiresAt)}) — السبب: ${mute.reason}`;
      }
    });
  }

  // =========================================================
  // 3. لوحة التحكم المركزية الكاملة (Full ACP Modal) بـ 5 تبويبات
  // =========================================================
  function openFullAdminControlPanel() {
    const existing = document.getElementById("cc-full-acp-overlay");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "cc-full-acp-overlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.78);display:flex;align-items:center;justify-content:center;z-index:10150;padding:14px;direction:rtl;";

    overlay.innerHTML = `
      <div style="background:var(--cc-panel-bg,#ffffff);color:inherit;width:100%;max-width:760px;max-height:88vh;display:flex;flex-direction:column;border-radius:18px;box-shadow:0 25px 60px rgba(0,0,0,0.4);border:1px solid rgba(59,153,216,0.35);overflow:hidden;">
        <!-- الرأس -->
        <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px;background:linear-gradient(135deg,#1e3a5f,#2563eb);color:#fff;">
          <div style="display:flex;align-items:center;gap:10px;">
            <i class="fas fa-shield-halved" style="font-size:20px;color:#fbbf24;"></i>
            <div>
              <div style="font-size:16px;font-weight:900;">لوحة إدارة التحكم والرقابة الشاملة (ACP)</div>
              <div style="font-size:11px;opacity:0.85;">تحكم كامل في الأعضاء، العقوبات الزمنية، الباند، الغرف، والسجلات</div>
            </div>
          </div>
          <button type="button" id="cc-acp-close-x" style="background:rgba(255,255,255,0.15);border:none;color:#fff;width:32px;height:32px;border-radius:8px;font-size:20px;cursor:pointer;">&times;</button>
        </div>

        <!-- شريط التبويبات -->
        <div id="cc-acp-tabs-bar" style="display:flex;gap:6px;padding:10px 14px;background:rgba(59,153,216,0.08);border-bottom:1px solid rgba(148,163,184,0.25);overflow-x:auto;flex-shrink:0;">
          <button type="button" class="cc-acp-tab-btn" data-tab="members" style="padding:7px 12px;border-radius:8px;border:none;background:#3b99d8;color:#fff;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap;">👥 الأعضاء والعقوبات</button>
          <button type="button" class="cc-acp-tab-btn" data-tab="banned" style="padding:7px 12px;border-radius:8px;border:none;background:transparent;color:inherit;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap;">⛔ المحظورون والمكتومون</button>
          <button type="button" class="cc-acp-tab-btn" data-tab="rooms" style="padding:7px 12px;border-radius:8px;border:none;background:transparent;color:inherit;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap;">🏠 إدارة الغرف</button>
          <button type="button" class="cc-acp-tab-btn" data-tab="broadcast" style="padding:7px 12px;border-radius:8px;border:none;background:transparent;color:inherit;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap;">📢 الإعلانات والمسابقات</button>
          <button type="button" class="cc-acp-tab-btn" data-tab="logs" style="padding:7px 12px;border-radius:8px;border:none;background:transparent;color:inherit;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap;">📜 سجل الرقابة</button>
        </div>

        <!-- محتوى التبويب -->
        <div id="cc-acp-content-area" style="padding:16px;overflow-y:auto;flex:1;"></div>
      </div>
    `;

    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
    document.getElementById("cc-acp-close-x").addEventListener("click", () => overlay.remove());

    const tabs = overlay.querySelectorAll(".cc-acp-tab-btn");
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabs.forEach(b => { b.style.background = "transparent"; b.style.color = "inherit"; });
        btn.style.background = "#3b99d8";
        btn.style.color = "#fff";
        renderAcpTab(btn.dataset.tab);
      });
    });

    renderAcpTab("members");
  }

  
  function openDirectMemberAdminModal(targetUid, fallbackName) {
    const db = getDb();
    if (!db || !targetUid) return notify("⚠️ تنبيه", "معرف العضو غير متوفر.");

    document.getElementById("cc-full-acp-overlay")?.remove();
    document.getElementById("cc-direct-member-admin-overlay")?.remove();

    db.ref(`profiles/${targetUid}`).once("value").then((snap) => {
      const target = snap.val() || {};
      const memberName = target.name || fallbackName || "عضو النخبة";
      const memberRank = target.rank || "member";
      const memberCoins = Number(target.coins || 0);
      const memberRubies = Number(target.rubies || 0);
      const memberTitle = target.specialTitle || "";
      const memberXp = Number(target.xp || 0);

      const overlay = document.createElement("div");
      overlay.id = "cc-direct-member-admin-overlay";
      overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;z-index:10160;padding:12px;direction:rtl;box-sizing:border-box;";

      overlay.innerHTML = `
        <div style="background:var(--cc-panel-bg,#ffffff);color:#0f172a;width:95vw;max-width:780px;max-height:84vh;display:flex;flex-direction:column;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,0.4);border:1px solid #cbd5e1;overflow:hidden;">
          <!-- رأس النافذة المدمج -->
          <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 18px;background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#fff;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <span style="font-size:20px;">⚙️</span>
              <div style="min-width:0;">
                <div style="font-size:15px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">إدارة العضو: ${memberName}</div>
                <div style="font-size:11px;color:#cbd5e1;">الرتبة: <strong style="color:#38bdf8;">${memberRank}</strong> • 🪙 ${memberCoins} ذهب • 💎 ${memberRubies} روبي • ⭐ ${memberXp} XP</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <button type="button" id="cc-dma-back-acp" style="padding:5px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.12);color:#fff;font-size:11px;font-weight:700;cursor:pointer;">↩️ لوحة ACP</button>
              <button type="button" id="cc-dma-close" style="background:#ef4444;border:none;color:#fff;width:28px;height:28px;border-radius:8px;font-size:18px;line-height:1;cursor:pointer;">&times;</button>
            </div>
          </div>

          <!-- جسم النافذة المتزن من عمودين -->
          <div style="padding:14px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px;align-items:start;">
            
            <!-- العمود الأيمن: الرقابة والعقوبات الزمنية -->
            <div style="padding:12px;border-radius:12px;background:#fef2f2;border:1px solid #fecaca;">
              <div style="font-weight:900;font-size:13px;color:#b91c1c;margin-bottom:10px;display:flex;align-items:center;gap:6px;">
                <span>🛡️ الرقابة والعقوبات الزمنية</span>
              </div>

              <label style="display:block;font-size:11px;font-weight:700;color:#7f1d1d;margin-bottom:4px;">المدة الزمنية للعقوبة:</label>
              <select id="cc-dma-duration" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #fca5a5;background:#fff;color:#0f172a;font-size:12px;font-weight:700;margin-bottom:8px;">
                ${DURATION_OPTIONS.map(d => `<option value="${d.ms}">${d.label}</option>`).join("")}
              </select>

              <label style="display:block;font-size:11px;font-weight:700;color:#7f1d1d;margin-bottom:4px;">سبب الإجراء الإداري:</label>
              <input type="text" id="cc-dma-reason" placeholder="اكتب السبب (يظهر في السجل وللعضو)..." style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #fca5a5;background:#fff;color:#0f172a;font-size:12px;margin-bottom:10px;box-sizing:border-box;">

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                <button type="button" data-dma-punish="warn" style="padding:8px;border-radius:8px;border:none;background:#facc15;color:#0f172a;font-weight:800;font-size:12px;cursor:pointer;">⚠️ تحذير رسمي</button>
                <button type="button" data-dma-punish="mute" style="padding:8px;border-radius:8px;border:none;background:#f97316;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">🔇 كتم بالمدة</button>
                <button type="button" data-dma-punish="kick" style="padding:8px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">👢 طرد فوري</button>
                <button type="button" data-dma-punish="ban" style="padding:8px;border-radius:8px;border:none;background:#991b1b;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">⛔ باند بالمدة</button>
                <button type="button" data-dma-punish="unban" style="grid-column:span 2;padding:8px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">✅ فك الباند والكتم فوراً</button>
              </div>
            </div>

            <!-- العمود الأيسر: الترقيات الخاصة والأوسمة والرصيد -->
            <div style="padding:12px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;">
              <div style="font-weight:900;font-size:13px;color:#1d4ed8;margin-bottom:10px;display:flex;align-items:center;gap:6px;">
                <span>👑 الترقيات الخاصة والأوسمة والرصيد</span>
              </div>

              <label style="display:block;font-size:11px;font-weight:700;color:#1e3a8a;margin-bottom:4px;">تعيين الرتبة:</label>
              <select id="cc-dma-rank" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #93c5fd;margin-bottom:8px;background:#fff;color:#0f172a;font-size:12px;font-weight:700;">
                <option value="">-- الإبقاء على الرتبة الحالية (${memberRank}) --</option>
                ${SPECIAL_RANKS.map(r => `<option value="${r.value}" ${r.value === memberRank ? "selected" : ""}>${r.label}</option>`).join("")}
              </select>

              <label style="display:block;font-size:11px;font-weight:700;color:#1e3a8a;margin-bottom:4px;">الوسام أو اللقب الخاص:</label>
              <input type="text" id="cc-dma-title" value="${memberTitle}" placeholder="مثال: سفير النخبة 🎖️" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #93c5fd;margin-bottom:8px;background:#fff;color:#0f172a;font-size:12px;box-sizing:border-box;">

              <label style="display:block;font-size:11px;font-weight:700;color:#1e3a8a;margin-bottom:4px;">تعديل رصيد الذهب (+/-):</label>
              <input type="number" id="cc-dma-coins" placeholder="مثال: 500 أو -200" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid #93c5fd;margin-bottom:10px;background:#fff;color:#0f172a;font-size:12px;box-sizing:border-box;">

              <button type="button" id="cc-dma-apply-up" style="width:100%;padding:9px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">
                ✅ حفظ الترقية والتعديلات فوراً
              </button>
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
          const pType = btn.dataset.dmaPunish;
          const durMs = document.getElementById("cc-dma-duration").value;
          const rsn = document.getElementById("cc-dma-reason").value;
          executePunishment(targetUid, pType, durMs, rsn);
        });
      });

      document.getElementById("cc-dma-apply-up").addEventListener("click", () => {
        const rVal = document.getElementById("cc-dma-rank").value;
        const tVal = document.getElementById("cc-dma-title").value;
        const cVal = document.getElementById("cc-dma-coins").value;
        applySpecialUpgrade(targetUid, rVal, tVal, cVal);
      });
    });
  }

  function renderAcpTab(tabName) {
    const area = document.getElementById("cc-acp-content-area");
    const db = getDb();
    if (!area || !db) return;

    if (tabName === "members") {
      area.innerHTML = `
        <div style="margin-bottom:10px;display:flex;gap:8px;">
          <input type="text" id="cc-acp-search-member" placeholder="🔍 ابحث باسم العضو أو الـ UID..." style="flex:1;padding:8px 12px;border-radius:10px;border:1px solid #93c5fd;background:#fff;color:#0f172a;font-size:13px;">
        </div>
        <div id="cc-acp-members-list" style="display:flex;flex-direction:column;gap:8px;">جاري تحميل قائمة الأعضاء...</div>
      `;

      db.ref("profiles").limitToLast(60).once("value").then((snap) => {
        const profiles = snap.val() || {};
        const listEl = document.getElementById("cc-acp-members-list");
        const allUsers = Object.values(profiles);

        function drawList(filterText) {
          const q = (filterText || "").toLowerCase();
          const filtered = allUsers.filter(u => !q || String(u.name || "").toLowerCase().includes(q) || String(u.uid || "").toLowerCase().includes(q));
          if (!filtered.length) {
            listEl.innerHTML = `<div style="text-align:center;opacity:0.7;padding:20px;">لا يوجد أعضاء مطابقون للبحث.</div>`;
            return;
          }
          listEl.innerHTML = filtered.map(u => `
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(59,153,216,0.07);border:1px solid rgba(59,153,216,0.18);">
              <div>
                <div style="font-weight:800;font-size:13px;">${u.name || "عضو"} <span style="font-size:11px;color:#3b99d8;">(${u.rank || "member"})</span></div>
                <div style="font-size:11px;opacity:0.75;">🪙 ${u.coins || 0} ذهب | 💎 ${u.rubies || 0} روبي ${u.specialTitle ? `| 🎖️ ${u.specialTitle}` : ""}</div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                <button type="button" class="cc-m-act" data-act="profile" data-uid="${u.uid}" style="padding:5px 9px;border-radius:7px;border:none;background:#3b99d8;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">⚙️ إدارة كاملة</button>
                <button type="button" class="cc-m-act" data-act="mute1h" data-uid="${u.uid}" style="padding:5px 9px;border-radius:7px;border:none;background:#f59e0b;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">🔇 كتم ساعة</button>
                <button type="button" class="cc-m-act" data-act="kick" data-uid="${u.uid}" style="padding:5px 9px;border-radius:7px;border:none;background:#ea580c;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">👢 طرد</button>
                <button type="button" class="cc-m-act" data-act="ban24h" data-uid="${u.uid}" style="padding:5px 9px;border-radius:7px;border:none;background:#dc2626;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">⛔ باند 24س</button>
              </div>
            </div>
          `).join("");

          listEl.querySelectorAll(".cc-m-act").forEach(btn => {
            btn.addEventListener("click", () => {
              const uid = btn.dataset.uid;
              const act = btn.dataset.act;
              if (act === "profile") {
                const nameText = btn.closest("div[style]")?.parentElement?.querySelector("div")?.textContent || "عضو";
                openDirectMemberAdminModal(uid, nameText);
              } else if (act === "mute1h") {
                executePunishment(uid, "mute", 60 * 60 * 1000, "كتم إداري سريع من لوحة التحكم");
              } else if (act === "kick") {
                executePunishment(uid, "kick", 0, "طرد إداري من لوحة التحكم");
              } else if (act === "ban24h") {
                executePunishment(uid, "ban", 24 * 60 * 60 * 1000, "حظر إداري لمدة 24 ساعة");
              }
            });
          });
        }

        drawList("");
        document.getElementById("cc-acp-search-member").addEventListener("input", (e) => drawList(e.target.value));
      });
    }

    else if (tabName === "banned") {
      area.innerHTML = `<div id="cc-acp-banned-list">جاري تحميل قائمة المحظورين والمكتومين...</div>`;
      Promise.all([db.ref("banned_users").once("value"), db.ref("muted_users").once("value")]).then(([bSnap, mSnap]) => {
        const banned = Object.values(bSnap.val() || {});
        const muted = Object.values(mSnap.val() || {});
        const listEl = document.getElementById("cc-acp-banned-list");

        if (!banned.length && !muted.length) {
          listEl.innerHTML = `<div style="text-align:center;padding:24px;opacity:0.75;">✅ لا يوجد أي أعضاء محظورين أو مكتومين حالياً.</div>`;
          return;
        }

        listEl.innerHTML = `
          ${banned.map(b => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);margin-bottom:8px;">
              <div>
                <strong style="color:#ef4444;">⛔ باند: ${b.name || b.uid}</strong>
                <div style="font-size:11px;">السبب: ${b.reason} | المتبقي: <strong>${formatDurationRemaining(b.expiresAt)}</strong> | بواسطة: ${b.byName}</div>
              </div>
              <button type="button" class="cc-unban-btn" data-uid="${b.uid}" style="padding:6px 12px;border-radius:8px;border:none;background:#22c55e;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">✅ فك الباند</button>
            </div>
          `).join("")}
          ${muted.map(m => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.3);margin-bottom:8px;">
              <div>
                <strong style="color:#d97706;">🔇 كتم: ${m.name || m.uid}</strong>
                <div style="font-size:11px;">السبب: ${m.reason} | المتبقي: <strong>${formatDurationRemaining(m.expiresAt)}</strong> | بواسطة: ${m.byName}</div>
              </div>
              <button type="button" class="cc-unban-btn" data-uid="${m.uid}" style="padding:6px 12px;border-radius:8px;border:none;background:#22c55e;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">✅ فك الكتم</button>
            </div>
          `).join("")}
        `;

        listEl.querySelectorAll(".cc-unban-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            executePunishment(btn.dataset.uid, "unban", 0, "");
            setTimeout(() => renderAcpTab("banned"), 400);
          });
        });
      });
    }

    else if (tabName === "rooms") {
      area.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <input type="text" id="acp-room-name" placeholder="اسم الغرفة الجديدة..." style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid #93c5fd;background:#fff;color:#0f172a;font-size:13px;">
          <input type="text" id="acp-room-desc" placeholder="وصف مختصر..." style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid #93c5fd;background:#fff;color:#0f172a;font-size:13px;">
          <button type="button" id="cc-acp-add-room-btn" style="padding:8px 14px;border-radius:8px;border:none;background:#22c55e;color:#fff;font-weight:800;cursor:pointer;">➕ إنشاء</button>
        </div>
        <div id="cc-acp-rooms-list">جاري تحميل الغرف...</div>
      `;
      document.getElementById("cc-acp-add-room-btn").addEventListener("click", () => {
        window.AcpArchiveModule?.createDynamicRoom();
        setTimeout(() => renderAcpTab("rooms"), 400);
      });

      db.ref("rooms_meta").once("value").then((snap) => {
        const rooms = snap.val() || {};
        const el = document.getElementById("cc-acp-rooms-list");
        const entries = Object.entries(rooms);
        if (!entries.length) {
          el.innerHTML = `<div style="opacity:0.75;text-align:center;padding:16px;">لا توجد غرف مخصصة إضافية حالياً.</div>`;
          return;
        }
        el.innerHTML = entries.map(([id, r]) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-radius:10px;background:rgba(59,153,216,0.08);margin-bottom:6px;">
            <div><strong>🏠 ${r.name}</strong> <span style="font-size:11px;opacity:0.75;">(${r.desc || ""})</span></div>
            <button type="button" class="cc-del-room" data-id="${id}" style="padding:4px 10px;border-radius:6px;border:none;background:#ef4444;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">🗑️ حذف</button>
          </div>
        `).join("");

        el.querySelectorAll(".cc-del-room").forEach(btn => {
          btn.addEventListener("click", () => {
            db.ref(`rooms_meta/${btn.dataset.id}`).remove().then(() => renderAcpTab("rooms"));
          });
        });
      });
    }

    else if (tabName === "broadcast") {
      area.innerHTML = `
        <div style="margin-bottom:14px;">
          <label style="display:block;font-weight:800;font-size:13px;margin-bottom:6px;">📢 إرسال إعلان إداري عاجل في الغرفة:</label>
          <div style="display:flex;gap:8px;">
            <input type="text" id="acp-global-msg" placeholder="اكتب نص الإعلان الإداري هنا..." style="flex:1;padding:8px 12px;border-radius:8px;border:1px solid #93c5fd;background:#fff;color:#0f172a;font-size:13px;">
            <button type="button" id="cc-acp-send-bc" style="padding:8px 16px;border-radius:8px;border:none;background:#f58220;color:#fff;font-weight:800;cursor:pointer;">إرسال الآن</button>
          </div>
        </div>
        <div style="display:flex;gap:10px;">
          <button type="button" id="cc-acp-run-quiz" style="flex:1;padding:10px;border-radius:10px;border:none;background:#3b99d8;color:#fff;font-weight:800;cursor:pointer;">🎯 طرح سؤال مسابقة فوري</button>
          <button type="button" id="cc-acp-run-auction" style="flex:1;padding:10px;border-radius:10px;border:none;background:#8b5cf6;color:#fff;font-weight:800;cursor:pointer;">🔨 فتح إدارة المزاد</button>
        </div>
      `;
      document.getElementById("cc-acp-send-bc").addEventListener("click", () => window.AcpArchiveModule?.sendGlobalBroadcast());
      document.getElementById("cc-acp-run-quiz").addEventListener("click", () => window.QuizBotModule?.askNow());
      document.getElementById("cc-acp-run-auction").addEventListener("click", () => {
        document.getElementById("cc-full-acp-overlay")?.remove();
        window.VipAuctionModule?.openAuctionModal();
      });
    }

    else if (tabName === "logs") {
      area.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong>📜 آخر 30 إجراء إداري ورقابي</strong>
          <button type="button" id="cc-acp-csv-btn" style="padding:6px 12px;border-radius:8px;border:none;background:#22c55e;color:#fff;font-size:12px;font-weight:800;cursor:pointer;">📥 تصدير CSV</button>
        </div>
        <div id="cc-acp-logs-list" style="display:flex;flex-direction:column;gap:6px;">جاري تحميل السجلات...</div>
      `;
      document.getElementById("cc-acp-csv-btn").addEventListener("click", () => window.ExportLogsModule?.exportAdminArchiveToCSV());
      db.ref("admin_logs").limitToLast(30).once("value").then((snap) => {
        const logs = Object.values(snap.val() || {}).reverse();
        const el = document.getElementById("cc-acp-logs-list");
        el.innerHTML = logs.length ? logs.map(l => `
          <div style="padding:8px 10px;border-radius:8px;background:rgba(148,163,184,0.12);font-size:12px;">
            <strong>${l.action}</strong>
            <div style="font-size:10px;opacity:0.7;">بواسطة: ${l.by || "الإدارة"} — ${l.timestamp ? new Date(l.timestamp).toLocaleString("ar-EG") : ""}</div>
          </div>
        `).join("") : `<div style="opacity:0.7;text-align:center;padding:16px;">لا توجد سجلات مسجلة بعد.</div>`;
      });
    }
  }

  // =========================================================
  // 4. حقن لوحة العقوبات الكاملة + الترقيات الخاصة داخل تاب الإدارة في بروفايل العضو
  // =========================================================
  function enhanceAdminTabInProfile() {
    // ربط أي زر "لوحة الإدارة" أو "لوحة التحكم"
    document.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.ccFullAcpBound) return;
      const txt = btn.textContent.trim();
      if (txt === "لوحة الإدارة" || txt === "لوحة التحكم (ACP)" || txt === "لوحة التحكم") {
        btn.dataset.ccFullAcpBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openFullAdminControlPanel();
        });
      }
    });

    // البحث عن حاوية تاب الإدارة داخل البروفايل
    const adminPanels = Array.from(document.querySelectorAll("div")).filter(
      (el) => (el.textContent.includes("تحذير") || el.textContent.includes("الإشراف")) && el.offsetHeight > 50 && el.offsetHeight < 550
    );

    adminPanels.forEach((panel) => {
      if (panel.querySelector("#cc-full-profile-mod-suite")) return;
      if (!panel.closest("[id*='profile'], [id*='modal'], [style*='z-index']")) return;

      const targetUid = detectViewedTargetUid();
      const box = document.createElement("div");
      box.id = "cc-full-profile-mod-suite";
      box.style.cssText = "margin-top:10px;padding:12px;border-radius:14px;background:rgba(15,23,42,0.04);border:1px solid rgba(59,153,216,0.3);direction:rtl;display:flex;flex-direction:column;gap:12px;";

      box.innerHTML = `
        <!-- القسم الأول: العقوبات الزمنية الفورية -->
        <div style="padding:10px;border-radius:10px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.28);">
          <div style="font-weight:900;font-size:13px;color:#dc2626;margin-bottom:8px;">
            🛡️ إجراءات الرقابة والعقوبات الزمنية على العضو
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <select id="cc-mod-duration" style="flex:1;padding:6px 8px;border-radius:8px;border:1px solid #fca5a5;background:#fff;color:#0f172a;font-size:12px;font-weight:700;">
              ${DURATION_OPTIONS.map(d => `<option value="${d.ms}">${d.label}</option>`).join("")}
            </select>
            <input type="text" id="cc-mod-reason" placeholder="سبب الإجراء (اختياري)..." style="flex:1.4;padding:6px 8px;border-radius:8px;border:1px solid #fca5a5;background:#fff;color:#0f172a;font-size:12px;">
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            <button type="button" data-punish="warn" style="padding:7px;border-radius:8px;border:none;background:#eab308;color:#0f172a;font-weight:800;font-size:11px;cursor:pointer;">⚠️ تحذير رسمي</button>
            <button type="button" data-punish="mute" style="padding:7px;border-radius:8px;border:none;background:#f97316;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">🔇 كتم بالمدة</button>
            <button type="button" data-punish="kick" style="padding:7px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">👢 طرد فوري</button>
            <button type="button" data-punish="ban" style="padding:7px;border-radius:8px;border:none;background:#991b1b;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">⛔ باند بالمدة</button>
            <button type="button" data-punish="unban" style="padding:7px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">✅ فك الحظر/الكتم</button>
            <button type="button" id="cc-open-acp-from-prof" style="padding:7px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">⚙️ لوحة ACP</button>
          </div>
        </div>

        <!-- القسم الثاني: الترقيات الخاصة والأوسمة -->
        <div style="padding:10px;border-radius:10px;background:rgba(59,153,216,0.08);border:1px solid rgba(59,153,216,0.28);">
          <div style="font-weight:900;font-size:13px;color:#2563eb;margin-bottom:8px;">
            👑 ترقية خاصة ومنح وسام استثنائي أو ذهب
          </div>
          <select id="cc-up-rank-select" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid #93c5fd;margin-bottom:6px;background:#fff;color:#0f172a;font-size:12px;font-weight:700;">
            <option value="">-- اختر الرتبة الخاصة الجديدة --</option>
            ${SPECIAL_RANKS.map(r => `<option value="${r.value}">${r.label}</option>`).join("")}
          </select>
          <input type="text" id="cc-up-special-title" placeholder="وسام أو لقب خاص (مثال: سفير النخبة 🎖️)" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid #93c5fd;margin-bottom:6px;background:#fff;color:#0f172a;font-size:12px;">
          <div style="display:flex;gap:6px;">
            <input type="number" id="cc-up-bonus-coins" placeholder="ذهب (+/-)" style="width:110px;padding:6px 8px;border-radius:8px;border:1px solid #93c5fd;background:#fff;color:#0f172a;font-size:12px;">
            <button type="button" id="cc-up-apply-btn" style="flex:1;padding:7px;border-radius:8px;border:none;background:#22c55e;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">
              ✅ تطبيق الترقية الخاصة
            </button>
          </div>
        </div>
      `;

      panel.appendChild(box);

      box.querySelectorAll("[data-punish]").forEach(btn => {
        btn.addEventListener("click", () => {
          const pType = btn.dataset.punish;
          const durMs = box.querySelector("#cc-mod-duration").value;
          const rsn = box.querySelector("#cc-mod-reason").value;
          executePunishment(targetUid, pType, durMs, rsn);
        });
      });

      box.querySelector("#cc-open-acp-from-prof").addEventListener("click", openFullAdminControlPanel);

      box.querySelector("#cc-up-apply-btn").addEventListener("click", () => {
        const rVal = box.querySelector("#cc-up-rank-select").value;
        const tVal = box.querySelector("#cc-up-special-title").value;
        const cVal = box.querySelector("#cc-up-bonus-coins").value;
        applySpecialUpgrade(targetUid, rVal, tVal, cVal);
      });
    });
  }

  const origOpenExt = window.openExtendedProfile;
  if (typeof origOpenExt === "function") {
    window.openExtendedProfile = function (targetUid, activeTab) {
      if (targetUid) window.currentViewedProfileUid = targetUid;
      return origOpenExt.apply(this, arguments);
    };
  }

  setInterval(enhanceAdminTabInProfile, 2500);
  setInterval(startModerationEnforcementGuard, 2500);

  window.AdminSpecialUpgrades = {
    executePunishment,
    openFullAdminControlPanel,
    applySpecialUpgrade
  };
  window.openAcpArchiveModal = openFullAdminControlPanel;
})();
