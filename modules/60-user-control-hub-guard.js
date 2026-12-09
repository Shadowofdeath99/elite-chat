;(function __ccUserControlHubGuard() {
  if (window.UserControlHubGuard && window.UserControlHubGuard.version === "1.0.0") return;

  const state = {
    isOpen: false,
    drawerEl: null
  };

  function createBtn(label, onClick, isGold = false) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.style.cssText = [
      "width:100%",
      "text-align:right",
      "padding:8px 11px",
      "border-radius:10px",
      "cursor:pointer",
      "font-size:12px",
      "font-weight:700",
      "transition:background 0.15s ease",
      isGold
        ? "background:rgba(245,158,11,0.16);color:#fde68a;border:1px solid rgba(245,158,11,0.45);"
        : "background:rgba(30,41,59,0.92);color:#e2e8f0;border:1px solid rgba(148,163,184,0.22);"
    ].join(";");
    btn.addEventListener("click", onClick);
    return btn;
  }

  function ensureDrawer() {
    if (state.drawerEl) return state.drawerEl;

    const backdrop = document.createElement("div");
    backdrop.id = "cc-user-hub-backdrop";
    backdrop.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:10035",
      "display:none",
      "justify-content:flex-start",
      "background:rgba(2,6,23,0.68)",
      "backdrop-filter:blur(3px)",
      "direction:rtl"
    ].join(";");

    const panel = document.createElement("div");
    panel.id = "cc-user-hub-panel";
    panel.style.cssText = [
      "width:100%",
      "max-width:340px",
      "height:100%",
      "overflow-y:auto",
      "background:#0b1120",
      "color:#f8fafc",
      "border-left:1px solid rgba(245,158,11,0.45)",
      "box-shadow:16px 0 40px rgba(0,0,0,0.75)",
      "padding:16px",
      "display:flex",
      "flex-direction:column",
      "gap:12px"
    ].join(";");

    backdrop.appendChild(panel);
    backdrop.addEventListener("click", (ev) => {
      if (ev.target === backdrop) closeHub();
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && state.isOpen) {
        closeHub();
      }
    });

    document.body.appendChild(backdrop);
    state.drawerEl = { backdrop, panel };
    return state.drawerEl;
  }

  function renderHubContent(panel) {
    panel.innerHTML = "";

    const header = document.createElement("div");
    header.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid rgba(148,163,184,0.18);";

    const title = document.createElement("div");
    title.style.cssText = "font-size:14px;font-weight:800;color:#fbbf24;";
    title.textContent = "⚡ مركز التحكم السريع";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText =
      "background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.25);border-radius:8px;padding:4px 9px;cursor:pointer;font-size:12px;";
    closeBtn.addEventListener("click", closeHub);

    header.appendChild(title);
    header.appendChild(closeBtn);
    panel.appendChild(header);

    const statusBox = document.createElement("div");
    statusBox.style.cssText =
      "padding:10px;border-radius:10px;background:rgba(15,23,42,0.95);border:1px solid rgba(148,163,184,0.18);font-size:12px;line-height:1.6;";

    const moodInfo =
      window.MoodStatusGuard && typeof window.MoodStatusGuard.getStatus === "function"
        ? window.MoodStatusGuard.getStatus()
        : null;
    const netInfo =
      window.SessionHealthGuard && typeof window.SessionHealthGuard.getNetworkStatus === "function"
        ? window.SessionHealthGuard.getNetworkStatus()
        : { online: true };

    const moodLine = document.createElement("div");
    moodLine.textContent = "الحالة: " + (moodInfo ? moodInfo.formatted : "💬 جاهز للدردشة");
    moodLine.style.color = "#fde68a";

    const netLine = document.createElement("div");
    netLine.textContent = "الاتصال: " + (netInfo.online ? "متصل بالشبكة 🟢" : "غير متصل 🔴");
    netLine.style.color = netInfo.online ? "#86efac" : "#fca5a5";

    statusBox.appendChild(moodLine);
    statusBox.appendChild(netLine);
    panel.appendChild(statusBox);

    const actionsGroup = document.createElement("div");
    actionsGroup.style.cssText = "display:flex;flex-direction:column;gap:7px;";

    actionsGroup.appendChild(
      createBtn("🔄 مزامنة الجلسة والواجهات الآن", () => {
        if (window.SessionHealthGuard && typeof window.SessionHealthGuard.triggerSoftSync === "function") {
          window.SessionHealthGuard.triggerSoftSync("hub_button");
        }
        if (typeof window.ccNotify === "function") {
          window.ccNotify("تمت مزامنة الجلسة");
        }
        renderHubContent(panel);
      }, true)
    );

    actionsGroup.appendChild(
      createBtn("🔕 تبديل وضع التركيز / العادي", () => {
        if (window.MoodStatusGuard && typeof window.MoodStatusGuard.getStatus === "function" && typeof window.MoodStatusGuard.setFocusMode === "function") {
          const cur = window.MoodStatusGuard.getStatus();
          window.MoodStatusGuard.setFocusMode(cur.focusMode === "focus" ? "normal" : "focus");
          renderHubContent(panel);
        }
      })
    );

    actionsGroup.appendChild(
      createBtn("📥 تصدير تقرير الحالة (JSON)", () => {
        if (window.ReportExporterGuard && typeof window.ReportExporterGuard.downloadJsonReport === "function") {
          window.ReportExporterGuard.downloadJsonReport();
        }
      })
    );

    actionsGroup.appendChild(
      createBtn("💾 حفظ نسخة احتياطية للإعدادات", () => {
        if (window.SettingsBackupGuard && typeof window.SettingsBackupGuard.downloadSettingsBackup === "function") {
          window.SettingsBackupGuard.downloadSettingsBackup();
        }
      })
    );

    panel.appendChild(actionsGroup);

    if (window.QuickRepliesGuard && typeof window.QuickRepliesGuard.getAllTemplates === "function") {
      const tplTitle = document.createElement("div");
      tplTitle.style.cssText = "font-size:12px;font-weight:700;color:#cbd5e1;margin-top:4px;";
      tplTitle.textContent = "💬 إدراج رد سريع في خانة الكتابة:";
      panel.appendChild(tplTitle);

      const tplWrap = document.createElement("div");
      tplWrap.style.cssText = "display:flex;flex-direction:column;gap:6px;";

      window.QuickRepliesGuard.getAllTemplates().slice(0, 6).forEach((tpl) => {
        tplWrap.appendChild(
          createBtn(`${tpl.title}: ${tpl.text.slice(0, 34)}${tpl.text.length > 34 ? "..." : ""}`, () => {
            if (window.QuickRepliesGuard.insertTemplateIntoInput(tpl.id, true)) {
              closeHub();
            }
          })
        );
      });

      panel.appendChild(tplWrap);
    }
  }

  function openHub() {
    const { backdrop, panel } = ensureDrawer();
    renderHubContent(panel);
    backdrop.style.display = "flex";
    state.isOpen = true;
    return true;
  }

  function closeHub() {
    if (state.drawerEl && state.drawerEl.backdrop) {
      state.drawerEl.backdrop.style.display = "none";
    }
    state.isOpen = false;
    return true;
  }

  function toggleHub() {
    return state.isOpen ? closeHub() : openHub();
  }

  window.UserControlHubGuard = {
    version: "1.0.0",
    openHub,
    closeHub,
    toggleHub,
    isOpen: () => state.isOpen
  };
})();
