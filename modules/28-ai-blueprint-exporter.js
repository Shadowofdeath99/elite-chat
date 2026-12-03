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
 * الوحدة 28: رادار التطوير الحي ومولّد البرومبت المعماري والتقارير الشاملة (AI Blueprint & Prompt Engine)
 * - يرصد التغييرات الحية في Firebase ويسجلها زمنياً في project_dev_ledger
 * - يولّد برومبت هندسي شامل ومفصل لاستكمال التطوير في أي محادثة Gemini جديدة
 * - يصدّر التقرير الكامل بـ 3 صيغ: Word (.doc) | PDF هندسي | JSON للذكاء الاصطناعي
 */
(function () {
  const ARCHITECTURE_CATALOG = {
    projectName: "شات النخبة VIP (Shat Al-Nokhba VIP)",
    repoPath: "/home/mina/Desktop/elite-chat",
    hosting: "GitHub + Vercel Auto-Deploy",
    database: "Firebase Realtime Database",
    layout: "Arabic RTL (قائمة المتصلين يميناً، الدردشة في المنتصف، شريط الكتابة لبني/أبيض مع مسح تلقائي)",
    coreFiles: [
      { file: "index.html", desc: "الهيكل الرئيسي للمنصة، شاشة الدخول، حاويات الدردشة، والنوافذ الأساسية." },
      { file: "core/main-engine.js", desc: "المحرك الرئيسي للمصادقة، إدارة الجلسات، البروفايل، وتبديل الواجهات." },
      { file: "core/export-logs.js", desc: "محرك تصدير محادثات الغرف بصيغة TXT وسجلات الإدارة بصيغة CSV." },
      { file: "core/updater-engine.js", desc: "محرك إدارة الإصدارات والتحديثات المباشرة للمنصة." },
      { file: "ranks/ranks-registry.js", desc: "سجل الرتب الـ 14 (من Guest إلى Founder) بالألوان والأيقونات والصلاحيات." }
    ],
    modules: [
      { id: "01", file: "modules/01-auth-security.js", title: "المصادقة والأمان وسؤال الأمان", api: "AuthSecurityModule", db: "profiles/{uid}" },
      { id: "02", file: "modules/02-rooms-chat.js", title: "غرف الدردشة وتنسيق النصوص والإيموجي", api: "RoomsChatModule", db: "rooms/{roomId}/messages" },
      { id: "03", file: "modules/03-whisper-reports.js", title: "نظام الهمس السري والبلاغات الفورية", api: "WhisperReportsModule", db: "rooms/{roomId}/whispers, admin_reports" },
      { id: "04", file: "modules/04-media-ephemeral.js", title: "الوسائط والرسائل المؤقتة", api: "MediaEphemeralModule", db: "rooms/{roomId}/messages" },
      { id: "05", file: "modules/05-voice-mics.js", title: "المايكات الصوتية والتسجيل الصوتي", api: "VoiceMicsModule", db: "rooms/{roomId}/mics" },
      { id: "06", file: "modules/06-private-chat.js", title: "صندوق البريد والمحادثات الخاصة", api: "PrivateChatModule", db: "private_chats/{chatId}" },
      { id: "07", file: "modules/07-friends-ignore.js", title: "إدارة الأصدقاء وقائمة التجاهل", api: "FriendsIgnoreModule", db: "friends/{uid}, ignored/{uid}" },
      { id: "08", file: "modules/08-profile-system.js", title: "نظام البروفايل الشخصي والإعدادات", api: "ProfileSystemModule", db: "profiles/{uid}" },
      { id: "09", file: "modules/09-stories-wall.js", title: "القصص والحائط الاجتماعي", api: "StoriesWallModule", db: "wall_posts, stories" },
      { id: "10", file: "modules/10-levels-xp.js", title: "نظام المستويات والترقية التلقائية بالخبرة", api: "LevelsXpModule", db: "profiles/{uid}/xp, level" },
      { id: "11", file: "modules/11-ruby-palette.js", title: "لوحة ألوان الروبي وتخصيص الخط والخلفية", api: "RubyPaletteModule", db: "localStorage" },
      { id: "12", file: "modules/12-vip-timer.js", title: "مؤقت اشتراكات VIP والعد التنازلي", api: "VipTimerModule", db: "profiles/{uid}/vipExpiresAt" },
      { id: "13", file: "modules/13-shop-inventory.js", title: "متجر الهدايا والإطارات والمقتنيات", api: "ShopInventoryModule", db: "profiles/{uid}/inventory" },
      { id: "14", file: "modules/14-games-envelopes.js", title: "الألعاب وعجلة الحظ والمظاريف الحمراء", api: "GamesEnvelopesModule", db: "red_envelopes, profiles" },
      { id: "15", file: "modules/15-welcome-bots.js", title: "بوتات الترحيب التلقائية في الغرف", api: "WelcomeBotsModule", db: "rooms/{roomId}/messages" },
      { id: "16", file: "modules/16-acp-archive-logs.js", title: "أرشيف الإدارة الأساسي", api: "AcpArchiveModule", db: "admin_logs, rooms_meta" },
      { id: "17", file: "modules/17-advanced-profile-engine.js", title: "محرك البروفايل المتقدم والإحصائيات", api: "AdvancedProfileEngine", db: "profiles/{uid}" },
      { id: "18", file: "modules/18-ui-organizer.js", title: "منظم الواجهة RTL وشريط الإدخال اللبني/الأبيض", api: "UIOrganizer", db: "DOM Layout" },
      { id: "19", file: "modules/19-cody-modals-suite.js", title: "منظومة النوافذ المنبثقة والبروفايل الموسع (7 تابات)", api: "openExtendedProfile", db: "profiles/{uid}" },
      { id: "20", file: "modules/20-room-radio.js", title: "راديو الغرفة المباشر وDJ", api: "RoomRadioModule", db: "rooms/{roomId}/radio" },
      { id: "21", file: "modules/21-vip-auction.js", title: "مزاد الألقاب النادرة والرتب", api: "VipAuctionModule", db: "auctions/current" },
      { id: "22", file: "modules/22-quiz-bot.js", title: "بوت المسابقات الثقافية التفاعلي", api: "QuizBotModule", db: "rooms/{roomId}/quiz" },
      { id: "23", file: "modules/23-vip-entrance-fx.js", title: "تأثيرات الدخول الملكية لكبار الشخصيات", api: "VipEntranceFxModule", db: "rooms/{roomId}/online" },
      { id: "24", file: "modules/24-voice-mics-pro.js", title: "المايكات الصوتية بالنبض الحي وطلب المايك", api: "VoiceMicsProModule", db: "rooms/{roomId}/mics" },
      { id: "25", file: "modules/25-live-notifications-wall.js", title: "نظام الإشعارات اللحظية المنبثقة وتفاعلات الحائط", api: "LiveAlertsAndWall", db: "global_alerts, wall_posts" },
      { id: "26", file: "modules/26-complete-ui-bridge.js", title: "الجسر الشامل لربط أزرار الواجهة والملف الشخصي", api: "CompleteUiBridge", db: "profiles/{uid}" },
      { id: "27", file: "modules/27-admin-special-upgrades.js", title: "مركز القيادة والتحكم المطلق ACP Pro والعقوبات الزمنية", api: "AdminSpecialUpgrades", db: "banned_users, muted_users, kicked_users, system_settings" },
      { id: "28", file: "modules/28-ai-blueprint-exporter.js", title: "رادار التطوير الحي ومولّد البرومبت والتقارير الهندسية", api: "AiBlueprintExporter", db: "project_dev_ledger" }
    ]
  };

  let watcherInitialized = false;

  function getDb() {
    return typeof firebase !== "undefined" && firebase.database ? firebase.database() : null;
  }

  function getMe() {
    const p = window.currentUserProfile || {};
    return { name: p.name || "المؤسس / الإدارة", rank: p.rank || "founder" };
  }

  function notify(title, text) {
    if (window.LiveAlertsAndWall && typeof window.LiveAlertsAndWall.showLiveToast === "function") {
      window.LiveAlertsAndWall.showLiveToast(title, text);
    } else {
      alert(`${title}\n${text}`);
    }
  }

  // 1. رادار رصد التغييرات الحية في قاعدة البيانات وتسجيلها في project_dev_ledger
  function startLiveChangeRadar() {
    if (watcherInitialized) return;
    const db = getDb();
    if (!db) return;
    watcherInitialized = true;

    let initialSys = true;
    window.__ccRef("system_settings").on("value", (snap) => {
      if (initialSys) { initialSys = false; return; }
      recordLedgerEvent("تعديل إعدادات النظام أو وضع الصيانة", JSON.stringify(snap.val() || {}));
    });

    let initialRooms = true;
    window.__ccRef("rooms_meta").on("child_added", (snap) => {
      if (initialRooms) return;
      const r = snap.val() || {};
      recordLedgerEvent(`إضافة غرفة جديدة: ${r.name || snap.key}`, r.desc || "");
    });
    window.__ccRef("rooms_meta").once("value").then(() => { initialRooms = false; });

    window.__ccRef("rooms_meta").on("child_removed", (snap) => {
      const r = snap.val() || {};
      recordLedgerEvent(`حذف غرفة: ${r.name || snap.key}`, "");
    });
  }

  function recordLedgerEvent(title, details) {
    const db = getDb();
    if (!db) return Promise.resolve();
    return window.__ccRef("project_dev_ledger").push({
      title: String(title || "تحديث هندسي"),
      details: String(details || ""),
      by: getMe().name,
      timestamp: Date.now()
    });
  }

  // 2. تجميع لقطة حية شاملة من قاعدة البيانات وبناء التقرير والبرومبت
  async function compileComprehensiveReport() {
    const db = getDb();
    const nowStr = new Date().toLocaleString("ar-EG");
    const isoNow = new Date().toISOString();

    let liveStats = {
      totalProfiles: 0,
      ranksBreakdown: {},
      roomsCount: 0,
      roomsList: [],
      bannedCount: 0,
      mutedCount: 0,
      reportsCount: 0,
      systemSettings: {},
      recentAdminLogs: [],
      devLedger: []
    };

    if (db) {
      const [profSnap, roomsSnap, banSnap, muteSnap, repSnap, sysSnap, logsSnap, ledgerSnap] = await Promise.all([
        window.__ccRef("profiles").once("value"),
        window.__ccRef("rooms_meta").once("value"),
        window.__ccRef("banned_users").once("value"),
        window.__ccRef("muted_users").once("value"),
        window.__ccRef("admin_reports").once("value"),
        window.__ccRef("system_settings").once("value"),
        window.__ccRef("admin_logs").limitToLast(25).once("value"),
        window.__ccRef("project_dev_ledger").limitToLast(60).once("value")
      ]);

      const profiles = profSnap.val() || {};
      const profValues = Object.values(profiles);
      liveStats.totalProfiles = profValues.length;
      profValues.forEach(u => {
        const r = u.rank || "member";
        liveStats.ranksBreakdown[r] = (liveStats.ranksBreakdown[r] || 0) + 1;
      });

      const roomsObj = roomsSnap.val() || {};
      liveStats.roomsCount = Object.keys(roomsObj).length;
      liveStats.roomsList = Object.entries(roomsObj).map(([id, r]) => ({ id, name: r.name, desc: r.desc || "" }));

      liveStats.bannedCount = banSnap.exists() ? Object.keys(banSnap.val()).length : 0;
      liveStats.mutedCount = muteSnap.exists() ? Object.keys(muteSnap.val()).length : 0;
      liveStats.reportsCount = repSnap.exists() ? Object.keys(repSnap.val()).length : 0;
      liveStats.systemSettings = sysSnap.val() || {};
      liveStats.recentAdminLogs = Object.values(logsSnap.val() || {}).reverse();
      liveStats.devLedger = Object.values(ledgerSnap.val() || {}).reverse();
    }

    const masterPrompt = `أنت المساعد الهندسي المطور لمنصة «${ARCHITECTURE_CATALOG.projectName}».
استكمل التطوير مباشرة من هذه الحالة الموثقة بتاريخ (${nowStr}) دون إعادة بناء ما تم إنجازه:

[1] البيئة التقنية والمسارات:
- المسار المحلي للمشروع: ${ARCHITECTURE_CATALOG.repoPath}
- الاستضافة والنشر: ${ARCHITECTURE_CATALOG.hosting} (كل تعديل يُرفع عبر git add . && git commit && git push origin main)
- قاعدة البيانات: ${ARCHITECTURE_CATALOG.database}
- الواجهة والتخطيط: ${ARCHITECTURE_CATALOG.layout}

[2] الحالة الحية لقاعدة البيانات لحظة التوليد:
- إجمالي الأعضاء المسجلين: ${liveStats.totalProfiles} عضو | توزيع الرتب: ${JSON.stringify(liveStats.ranksBreakdown)}
- الغرف المخصصة النشطة (${liveStats.roomsCount}): ${liveStats.roomsList.map(r => r.name).join("، ") || "الغرف الافتراضية"}
- المحظورون حالياً: ${liveStats.bannedCount} | المكتومون حالياً: ${liveStats.mutedCount} | البلاغات المعلقة: ${liveStats.reportsCount}
- إعدادات النظام الحالية: ${JSON.stringify(liveStats.systemSettings)}

[3] البنية البرمجية الكاملة (28 وحدة نشطة + الملفات الأساسية):
${ARCHITECTURE_CATALOG.coreFiles.map(c => `- ${c.file}: ${c.desc}`).join("\n")}
${ARCHITECTURE_CATALOG.modules.map(m => `- [${m.id}] ${m.file} (${m.api}): ${m.title} | مسار DB: ${m.db}`).join("\n")}

[4] سجل التطورات والتغييرات المرصودة في رادار التطوير الحي (${liveStats.devLedger.length} حدث):
${liveStats.devLedger.length ? liveStats.devLedger.map(e => `- [${new Date(e.timestamp).toLocaleString("ar-EG")}] ${e.title} (${e.details || "تم التحديث"})`).join("\n") : "- جميع الوحدات الـ 28 مستقرة ومفعلة بالكامل."}

[5] تعليمات العمل للمحادثة الجديدة:
1. التزم بالهيكل المعياري للوحدات (modules/XX-*.js) وتجنب أي حلقات setInterval ثقيلة على DOM.
2. نفّذ الفحص النحوي (node --check) قبل أي عملية git push.
3. ابدأ فوراً من النقطة التالية التي أطلبها منك بناءً على هذه المرجعية الكاملة.`;

    return {
      generatedAt: nowStr,
      isoTimestamp: isoNow,
      architecture: ARCHITECTURE_CATALOG,
      liveStats,
      masterPrompt
    };
  }

  // 3. التصدير بـ 3 صيغ: JSON | Word (.doc) | PDF هندسي
  async function exportAsJson() {
    const data = await compileComprehensiveReport();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
    triggerDownload(blob, `EliteChat-AI-Blueprint-${Date.now()}.json`);
    notify("🤖 تم تصدير ملف JSON", "الملف المهيكل جاهز للرفع في أي محادثة ذكاء اصطناعي خارجية.");
  }

  async function exportAsWord() {
    const data = await compileComprehensiveReport();
    const htmlDoc = buildRichHtmlDocument(data);
    const blob = new Blob(["\ufeff", htmlDoc], { type: "application/msword;charset=utf-8" });
    triggerDownload(blob, `EliteChat-Engineering-Report-${Date.now()}.doc`);
    notify("📘 تم تصدير ملف Word", "تم تحميل التقرير الهندسي والبرومبت الشامل بصيغة Word بنجاح.");
  }

  async function exportAsPdfPrint() {
    const data = await compileComprehensiveReport();
    const htmlDoc = buildRichHtmlDocument(data, true);
    const win = window.open("", "_blank", "width=950,height=800");
    if (!win) return notify("⚠️ تنبيه", "يرجى السماح بالنوافذ المنبثقة لتوليد ملف الـ PDF.");
    win.document.open();
    win.document.write(htmlDoc);
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
    }, 500);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildRichHtmlDocument(data, autoPrint) {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>التقرير الهندسي والبرومبت المعماري الشامل - ${data.architecture.projectName}</title>
  <style>
    body { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; direction: rtl; color: #0f172a; line-height: 1.65; padding: 28px; max-width: 900px; margin: auto; }
    h1 { color: #1e3a8a; border-bottom: 3px solid #2563eb; padding-bottom: 10px; font-size: 22px; }
    h2 { color: #1d4ed8; background: #eff6ff; padding: 8px 14px; border-right: 4px solid #2563eb; margin-top: 24px; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: right; }
    th { background: #1e3a8a; color: #ffffff; }
    tr:nth-child(even) { background: #f8fafc; }
    .prompt-box { background: #0f172a; color: #f8fafc; padding: 16px; border-radius: 10px; white-space: pre-wrap; font-family: monospace; font-size: 12px; direction: rtl; }
    .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; background: #f1f5f9; padding: 12px; border-radius: 10px; font-size: 13px; }
    @media print { body { padding: 10px; } .no-print { display: none; } }
  </style>
</head>
<body>
  <h1>👑 التقرير الهندسي الشامل والمرجعية المعمارية: ${data.architecture.projectName}</h1>
  <div class="meta-grid">
    <div><strong>تاريخ ووقت التوليد:</strong> ${data.generatedAt}</div>
    <div><strong>المسار المحلي:</strong> ${data.architecture.repoPath}</div>
    <div><strong>قاعدة البيانات:</strong> ${data.architecture.database}</div>
    <div><strong>بيئة النشر:</strong> ${data.architecture.hosting}</div>
    <div><strong>إجمالي الأعضاء المسجلين:</strong> ${data.liveStats.totalProfiles} عضو</div>
    <div><strong>الغرف المخصصة:</strong> ${data.liveStats.roomsCount} | <strong>المحظورون:</strong> ${data.liveStats.bannedCount}</div>
  </div>

  <h2>1. البرومبت الهندسي الشامل الجاهز للنسخ (Master AI Continuation Prompt)</h2>
  <p>انسخ النص التالي بالكامل والصقه في أي محادثة ذكاء اصطناعي جديدة لاستكمال التطوير من هذه اللحظة:</p>
  <div class="prompt-box">${data.masterPrompt.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>

  <h2>2. خريطة الملفات الأساسية والوحدات البرمجية (28 وحدة متكاملة)</h2>
  <table>
    <thead>
      <tr><th>#</th><th>المسار البرمجي</th><th>الكائن العام (API)</th><th>الوصف الوظيفي</th><th>مسار Firebase</th></tr>
    </thead>
    <tbody>
      ${data.architecture.coreFiles.map((c, idx) => `<tr><td>C${idx + 1}</td><td>${c.file}</td><td>Core</td><td>${c.desc}</td><td>Firebase Root</td></tr>`).join("")}
      ${data.architecture.modules.map(m => `<tr><td>${m.id}</td><td>${m.file}</td><td>${m.api}</td><td>${m.title}</td><td>${m.db}</td></tr>`).join("")}
    </tbody>
  </table>

  <h2>3. سجل التطورات المرصودة في رادار قاعدة البيانات الحي</h2>
  <table>
    <thead>
      <tr><th>التاريخ والوقت</th><th>الحدث / التطور</th><th>التفاصيل</th><th>بواسطة</th></tr>
    </thead>
    <tbody>
      ${data.liveStats.devLedger.length
        ? data.liveStats.devLedger.map(l => `<tr><td>${new Date(l.timestamp).toLocaleString("ar-EG")}</td><td>${l.title}</td><td>${l.details || "-"}</td><td>${l.by || "النظام"}</td></tr>`).join("")
        : `<tr><td colspan="4">جميع الوحدات الـ 28 مستقرة ومفعلة بالكامل.</td></tr>`
      }
    </tbody>
  </table>
</body>
</html>`;
  }

  // 4. واجهة التبويب التاسع داخل ACP Pro
  async function renderBlueprintTab(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="cc-acp-card" style="border-color:rgba(37,99,235,0.4) !important;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
          <div>
            <div style="font-size:15px;font-weight:900;color:#2563eb;">🧬 رادار التطوير الحي ومولّد البرومبت الهندسي الشامل</div>
            <div style="font-size:11px;opacity:0.8;">يرصد كل تغيير في قاعدة البيانات ويبني لك ملف مرجعي شامل لاستكمال التطوير في أي محادثة AI</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" id="cc-exp-word-btn" class="cc-acp-btn" style="background:#1d4ed8;padding:8px 12px !important;">📘 تصدير Word (.doc)</button>
            <button type="button" id="cc-exp-pdf-btn" class="cc-acp-btn" style="background:#dc2626;padding:8px 12px !important;">📕 تصدير PDF هندسي</button>
            <button type="button" id="cc-exp-json-btn" class="cc-acp-btn" style="background:#059669;padding:8px 12px !important;">🤖 تصدير JSON للذكاء الاصطناعي</button>
          </div>
        </div>

        <!-- تسجيل تطور يدوي في الرادار -->
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;padding-top:10px;border-top:1px dashed #cbd5e1;">
          <input type="text" id="cc-ledger-title" class="cc-acp-input" placeholder="سجّل تطوراً جديداً في الرادار (مثال: إضافة نظام المزادات الملكية)..." style="flex:1.5;">
          <input type="text" id="cc-ledger-details" class="cc-acp-input" placeholder="تفاصيل التعديل أو اسم الملف..." style="flex:1.5;">
          <button type="button" id="cc-ledger-add-btn" class="cc-acp-btn" style="background:#7c3aed;padding:8px 14px !important;">➕ رصد في السجل الحي</button>
        </div>
      </div>

      <!-- معاينة حية للبرومبت المعماري المولد -->
      <div class="cc-acp-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:13px;">📋 البرومبت الهندسي الشامل المولّد لحظياً (جاهز للنسخ المباشر):</strong>
          <button type="button" id="cc-copy-master-prompt" class="cc-acp-btn" style="background:#0f172a;">📋 نسخ البرومبت بالكامل</button>
        </div>
        <textarea id="cc-master-prompt-preview" readonly style="width:100%;height:260px;padding:12px;border-radius:10px;border:1px solid #94a3b8;background:#0f172a;color:#38bdf8;font-family:monospace;font-size:12px;line-height:1.6;resize:vertical;box-sizing:border-box;">جاري تجميع البيانات الحية وبناء البرومبت الهندسي الشامل...</textarea>
      </div>
    `;

    const report = await compileComprehensiveReport();
    const previewEl = document.getElementById("cc-master-prompt-preview");
    if (previewEl) previewEl.value = report.masterPrompt;

    document.getElementById("cc-exp-word-btn")?.addEventListener("click", exportAsWord);
    document.getElementById("cc-exp-pdf-btn")?.addEventListener("click", exportAsPdfPrint);
    document.getElementById("cc-exp-json-btn")?.addEventListener("click", exportAsJson);

    document.getElementById("cc-copy-master-prompt")?.addEventListener("click", () => {
      if (!previewEl) return;
      navigator.clipboard.writeText(previewEl.value).then(() => {
        notify("📋 تم النسخ", "تم نسخ البرومبت الهندسي الشامل إلى الحافظة بنجاح!");
      });
    });

    document.getElementById("cc-ledger-add-btn")?.addEventListener("click", () => {
      const t = document.getElementById("cc-ledger-title")?.value.trim();
      const d = document.getElementById("cc-ledger-details")?.value.trim();
      if (!t) return notify("⚠️ تنبيه", "اكتب عنوان التطور أو التعديل أولاً.");
      recordLedgerEvent(t, d).then(() => {
        notify("✅ تم الرصد", "تم تسجيل التطور في رادار قاعدة البيانات الحي.");
        renderBlueprintTab(container);
      });
    });
  }

  setTimeout(startLiveChangeRadar, 3000);

  window.AiBlueprintExporter = {
    recordLedgerEvent,
    compileComprehensiveReport,
    exportAsJson,
    exportAsWord,
    exportAsPdfPrint,
    renderBlueprintTab
  };
})();
