;(function __ccMemberCardsGuard() {
  if (window.MemberCardsGuard && window.MemberCardsGuard.version === "1.0.0") return;

  const state = {
    modalEl: null
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function findOnlineUser(targetName) {
    const clean = plainName(targetName || "").toLowerCase();
    if (!clean) return null;

    const list = Array.isArray(window.__ccOnlineUsers)
      ? window.__ccOnlineUsers
      : (Array.isArray(window.allOnlineUsers) ? window.allOnlineUsers : []);

    return (
      list.find((u) => {
        if (!u) return false;
        const n = plainName(u.name || u.displayName || "").toLowerCase();
        const k = String(u.key || u.uid || "").toLowerCase();
        return n === clean || k === clean;
      }) || null
    );
  }

  function findPointsProfile(cleanName) {
    if (!window.PointsLevelsGuard || typeof window.PointsLevelsGuard.getLeaderboard !== "function") {
      return null;
    }
    const board = window.PointsLevelsGuard.getLeaderboard(100);
    return board.find((item) => plainName(item.name).toLowerCase() === cleanName.toLowerCase()) || null;
  }

  function buildMemberCard(targetName) {
    const clean = plainName(targetName || "عضو") || "عضو";
    const onlineObj = findOnlineUser(clean);
    const ptsProfile = findPointsProfile(clean);

    let presenceLabel = "غير متصل حالياً";
    if (onlineObj) {
      const uidKey = onlineObj.key || onlineObj.uid || clean;
      if (window.PresenceSystemGuard && typeof window.PresenceSystemGuard.getPresenceState === "function") {
        const st = window.PresenceSystemGuard.getPresenceState(uidKey);
        presenceLabel = st === "idle" ? "خامل مؤقتاً 💤" : "متصل الآن 🟢";
      } else {
        presenceLabel = "متصل الآن 🟢";
      }
    }

    return {
      name: clean,
      rank: (onlineObj && onlineObj.rank) || "عضو مميز",
      presence: presenceLabel,
      points: ptsProfile ? ptsProfile.points : 0,
      level: ptsProfile ? ptsProfile.level : 1,
      badges: ptsProfile && Array.isArray(ptsProfile.badges) ? ptsProfile.badges : []
    };
  }

  function ensureModal() {
    if (state.modalEl) return state.modalEl;

    const backdrop = document.createElement("div");
    backdrop.id = "cc-member-card-backdrop";
    backdrop.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:10025",
      "display:none",
      "align-items:center",
      "justify-content:center",
      "background:rgba(2,6,23,0.72)",
      "backdrop-filter:blur(4px)",
      "padding:16px",
      "direction:rtl"
    ].join(";");

    const card = document.createElement("div");
    card.id = "cc-member-card-box";
    card.style.cssText = [
      "width:100%",
      "max-width:360px",
      "border-radius:16px",
      "background:#0f172a",
      "color:#f8fafc",
      "border:1px solid rgba(245,158,11,0.5)",
      "box-shadow:0 20px 45px rgba(0,0,0,0.75)",
      "padding:18px"
    ].join(";");

    backdrop.appendChild(card);
    backdrop.addEventListener("click", (ev) => {
      if (ev.target === backdrop) {
        hideMemberCardModal();
      }
    });

    document.body.appendChild(backdrop);
    state.modalEl = { backdrop, card };
    return state.modalEl;
  }

  function renderTextLine(parent, label, value) {
    const row = document.createElement("div");
    row.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(148,163,184,0.14);font-size:12.5px;";

    const k = document.createElement("span");
    k.style.color = "#94a3b8";
    k.textContent = label;

    const v = document.createElement("span");
    v.style.cssText = "color:#fde68a;font-weight:700;text-align:left;";
    v.textContent = value;

    row.appendChild(k);
    row.appendChild(v);
    parent.appendChild(row);
  }

  function showMemberCardModal(targetName) {
    const info = buildMemberCard(targetName);
    const { backdrop, card } = ensureModal();
    card.innerHTML = "";

    const header = document.createElement("div");
    header.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;";

    const title = document.createElement("div");
    title.style.cssText = "font-size:15px;font-weight:800;color:#fbbf24;";
    title.textContent = info.name;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText =
      "background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.25);border-radius:8px;padding:4px 9px;cursor:pointer;font-size:12px;";
    closeBtn.addEventListener("click", hideMemberCardModal);

    header.appendChild(title);
    header.appendChild(closeBtn);
    card.appendChild(header);

    renderTextLine(card, "الحالة", info.presence);
    renderTextLine(card, "الرتبة", info.rank);
    renderTextLine(card, "المستوى", "Lv." + info.level);
    renderTextLine(card, "النقاط", String(info.points));

    const badgesWrap = document.createElement("div");
    badgesWrap.style.cssText = "margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;";
    if (info.badges.length > 0) {
      info.badges.forEach((b) => {
        const chip = document.createElement("span");
        chip.textContent = b;
        chip.style.cssText =
          "background:rgba(245,158,11,0.14);color:#fde68a;border:1px solid rgba(245,158,11,0.4);border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;";
        badgesWrap.appendChild(chip);
      });
    } else {
      const emptyNote = document.createElement("span");
      emptyNote.textContent = "لا توجد شارات إضافية بعد";
      emptyNote.style.cssText = "font-size:11.5px;color:#94a3b8;";
      badgesWrap.appendChild(emptyNote);
    }
    card.appendChild(badgesWrap);

    backdrop.style.display = "flex";
    return info;
  }

  function hideMemberCardModal() {
    if (state.modalEl && state.modalEl.backdrop) {
      state.modalEl.backdrop.style.display = "none";
    }
  }

  window.MemberCardsGuard = {
    version: "1.0.0",
    buildMemberCard,
    showMemberCardModal,
    hideMemberCardModal
  };
})();
