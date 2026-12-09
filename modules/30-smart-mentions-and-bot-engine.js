;(function __ccSmartMentionsAndBotEngine() {
  if (window.SmartMentionsBotEngine && window.SmartMentionsBotEngine.version === "2.3.0") return;

  const STORAGE_KEY = "__cc_smart_bots_config_v23";

  const DEFAULT_BOTS = {
    "نور 🌸": {
      uid: "bot_nour",
      style: "راقية وهادئة",
      enabled: true,
      replies: [
        "أهلاً بك {user}، نورت الغرفة 🌸 يسعدني وجودك معنا، تحب نفتح أي موضوع النهاردة؟",
        "سمعتك يا {user} 🌸 كلامك جميل وهادئ، أنا موجودة دايماً لو حابب تشاركنا رأيك.",
        "يا أهلاً بـ {user} 🌸 الجو هنا رايق ومميز بوجودكم."
      ]
    },
    "سارة ✨": {
      uid: "bot_sara",
      style: "مرحة وخفيفة الظل",
      enabled: true,
      replies: [
        "يا سلام على {user} ✨ نورت الدنيا! إيه الأخبار والضحكة الحلوة؟",
        "أهلاً أهلاً بـ {user} ✨ وجودك بيخلّي الشات أمتع وألطف بكتير 😄",
        "منور يا {user} ✨ جاهزين للروقان والهزار اللطيف!"
      ]
    },
    "ليلى 💎": {
      uid: "bot_layla",
      style: "ذكية وصريحة",
      enabled: true,
      replies: [
        "أهلاً {user} 💎 فكرة واضحة ومباشرة؛ قولي تحب نناقش إيه بالتفصيل؟",
        "نورت يا {user} 💎 الصراحة والوضوح دايماً بيصنعوا أفضل حوار.",
        "أهلاً بك {user} 💎 أنا متابعة معك، إيه النقطة اللي حابب نركز عليها؟"
      ]
    },
    "ريم 🦋": {
      uid: "bot_reem",
      style: "لطيفة وعاطفية",
      enabled: true,
      replies: [
        "يا أهلاً بـ {user} 🦋 وجودك له طابع خاص جداً في المكان.",
        "نورت الغرفة يا {user} 🦋 كلامك لطيف وبيفرّح القلب.",
        "أهلاً وسهلاً {user} 🦋 دايماً يسعدنا نشوفك متواجد ومبسوط."
      ]
    },
    "ملك 👑": {
      uid: "bot_malak",
      style: "واثقة وقيادية",
      enabled: true,
      replies: [
        "أهلاً {user} 👑 حضور قوي ومميز كالعادة، قولي إيه الجديد عندك؟",
        "نورت يا {user} 👑 الثقة والهدوء هما عنوان المكان هنا.",
        "أهلاً بك {user} 👑 جاهزة معك لأي نقاش جاد أو ممتع."
      ]
    },
    "يارا 🌷": {
      uid: "bot_yara",
      style: "رقيقة ودافئة",
      enabled: true,
      replies: [
        "أهلاً بك {user} 🌷 نورت المكان بكلمتك اللطيفة وحضورك الدافئ.",
        "يا أهلاً يا {user} 🌷 دايماً وجودك بيضيف لمسة حلوة للغرفة.",
        "نورتنا {user} 🌷 أهلاً بك في أي وقت."
      ]
    },
    "مريم 🌙": {
      uid: "bot_mariam",
      style: "حكيمة ومتزنة",
      enabled: true,
      replies: [
        "أهلاً {user} 🌙 كلمة في محلها وهدوء يريح البال، إيه رأيك نكمل؟",
        "نورت الغرفة يا {user} 🌙 الاتزان في الكلام بيخلّي الحوار أعمق.",
        "أهلاً بك {user} 🌙 أنا هنا لو حابب نتبادل الأفكار بهدوء."
      ]
    },
    "دينا 🎀": {
      uid: "bot_dina",
      style: "حيوية ومنطلقة",
      enabled: true,
      replies: [
        "أهلاً {user} 🎀 طاقة حلوة من أولها! إيه الأخبار النهاردة؟",
        "نورتنا يا {user} 🎀 يلا بينا على الكلام الحلو والنشاط!",
        "يا أهلاً بـ {user} 🎀 وجودك بيصحّي الغرفة ويفرحها."
      ]
    },
    "جنى 🍃": {
      uid: "bot_jana",
      style: "عفوية وطبيعية",
      enabled: true,
      replies: [
        "أهلاً {user} 🍃 منور الدنيا، كلامك بسيط وعفوي ويدخل القلب.",
        "يا أهلاً يا {user} 🍃 إحنا هنا على طبيعتنا والجو جميل بوجودك.",
        "نورت الغرفة {user} 🍃 قولي إيه اللي في بالك دلوقتي؟"
      ]
    },
    "لارا ⭐": {
      uid: "bot_lara",
      style: "أنيقة ومبتكرة",
      enabled: true,
      replies: [
        "أهلاً {user} ⭐ حضور مميز وذوق عالٍ كالعادة، إيه الفكرة الجديدة؟",
        "نورت يا {user} ⭐ دايماً الأفكار المبتكرة بتبدأ من حوار راقي.",
        "أهلاً بك {user} ⭐ يسعدني جداً مشاركتك هنا."
      ]
    }
  };

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_BOTS));
  }

  function loadBotConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaults();
      const parsed = JSON.parse(raw);
      const base = cloneDefaults();
      for (const [name, cfg] of Object.entries(parsed || {})) {
        if (base[name]) {
          base[name].enabled = typeof cfg.enabled === "boolean" ? cfg.enabled : true;
          if (Array.isArray(cfg.replies) && cfg.replies.length) {
            base[name].replies = cfg.replies.map((r) => String(r || "").trim()).filter(Boolean);
          }
        }
      }
      return base;
    } catch (_) {
      return cloneDefaults();
    }
  }

  function saveBotConfig(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
    if (typeof window.__ccRef === "function") {
      const ref = window.__ccRef("system_settings/smart_bots_config");
      if (ref && typeof ref.set === "function") {
        ref.set(cfg).catch(() => {});
      }
    }
  }

  const state = {
    bots: loadBotConfig(),
    dropdownEl: null,
    panelEl: null,
    activeInput: null,
    candidates: [],
    selectedIndex: 0,
    mentionStart: -1,
    lastBotReplyAt: new Map(),
    seenMessageKeys: new Set(),
    boundRooms: new Set()
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function escapeHtml(str) {
    if (typeof window.escapeHTML === "function") return window.escapeHTML(str);
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMentionsHtml(rawText) {
    const safe = escapeHtml(String(rawText || ""));
    const myClean = plainName(
      (window.currentUser && (window.currentUser.name || window.currentUser.displayName)) || ""
    );

    return safe.replace(/(^|\s)(@[^\s@<]+)/g, (full, lead, token) => {
      const cleanTarget = plainName(token.slice(1));
      const targetLower = cleanTarget.toLowerCase();
      const isSelf = Boolean(
        myClean &&
          targetLower &&
          (myClean.toLowerCase() === targetLower || myClean.toLowerCase().startsWith(targetLower + " "))
      );
      const bg = isSelf ? "rgba(245,158,11,0.3)" : "rgba(56,189,248,0.18)";
      const color = isSelf ? "#fde68a" : "#7dd3fc";
      const border = isSelf ? "rgba(245,158,11,0.65)" : "rgba(56,189,248,0.45)";
      const safeAttr = escapeHtml(cleanTarget);
      return `${lead}<span data-cc-mention-target="${safeAttr}" style="display:inline-block;padding:1px 7px;margin:0 1px;border-radius:999px;background:${bg};color:${color};border:1px solid ${border};font-weight:700;font-size:0.92em;cursor:pointer;">${token}</span>`;
    });
  }

  function highlightMentionsInDom(rootEl) {
    const scope = rootEl || document.getElementById("messages-container") || document.getElementById("room-messages") || document.body;
    if (!scope) return;

    const candidates = scope.querySelectorAll(".msg-text, .message-text, [class*='message'] p, [class*='msg'] span, [data-msg-text]");
    candidates.forEach((el) => {
      if (el.closest("#cc-smart-mention-dropdown, #cc-smart-bots-admin-panel")) return;
      if (el.getAttribute("data-cc-mention-done") === "1") return;
      const txt = el.textContent || "";
      if (!txt.includes("@")) return;
      el.innerHTML = formatMentionsHtml(txt);
      el.setAttribute("data-cc-mention-done", "1");
    });
  }

  function findChatInput() {
    const selectors = [
      "#room-msg-input",
      "#chat-input",
      "input[id*='msg'][type='text']",
      "textarea[id*='msg']",
      "input[placeholder*='اكتب']",
      "textarea[placeholder*='اكتب']"
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.offsetParent !== null) return el;
    }
    return document.querySelector("input[type='text']:not([type='password']), textarea");
  }

  function collectCandidates() {
    const map = new Map();

    Object.keys(state.bots).forEach((botName) => {
      const clean = plainName(botName);
      if (clean) {
        map.set(clean, {
          name: clean,
          uid: state.bots[botName].uid,
          roleLabel: state.bots[botName].enabled === false ? "Smart AI (متوقف)" : "Smart AI",
          isBot: true
        });
      }
    });

    const onlineList = Array.isArray(window.allOnlineUsers)
      ? window.allOnlineUsers
      : (Array.isArray(window.__ccOnlineUsers) ? window.__ccOnlineUsers : []);

    onlineList.forEach((u) => {
      if (!u) return;
      const clean = plainName(u.name || u.displayName || "");
      if (!clean || map.has(clean)) return;
      map.set(clean, {
        name: clean,
        uid: u.uid || "",
        roleLabel: u.rank || "عضو",
        isBot: false
      });
    });

    document.querySelectorAll("[data-user-name], [onclick*='openProfileModal']").forEach((el) => {
      const raw = el.getAttribute("data-user-name") || el.textContent || "";
      const clean = plainName(raw);
      if (clean && clean.length <= 36 && !map.has(clean)) {
        map.set(clean, {
          name: clean,
          uid: "",
          roleLabel: "متواجد",
          isBot: false
        });
      }
    });

    return Array.from(map.values());
  }

  function ensureDropdown(inputEl) {
    if (!state.dropdownEl) {
      const el = document.createElement("div");
      el.id = "cc-smart-mention-dropdown";
      el.style.cssText = [
        "position:fixed",
        "z-index:9999",
        "min-width:230px",
        "max-width:330px",
        "max-height:250px",
        "overflow-y:auto",
        "background:#0f172a",
        "border:1px solid rgba(245,158,11,0.5)",
        "border-radius:12px",
        "box-shadow:0 12px 30px rgba(0,0,0,0.6)",
        "padding:6px",
        "display:none",
        "direction:rtl",
        "text-align:right"
      ].join(";");
      document.body.appendChild(el);
      state.dropdownEl = el;
    }

    if (inputEl && inputEl.getBoundingClientRect) {
      const rect = inputEl.getBoundingClientRect();
      const top = Math.max(8, rect.top - Math.min(250, state.dropdownEl.scrollHeight || 190) - 8);
      const left = Math.max(8, Math.min(window.innerWidth - 270, rect.left));
      state.dropdownEl.style.top = top + "px";
      state.dropdownEl.style.left = left + "px";
    }
    return state.dropdownEl;
  }

  function hideDropdown() {
    if (state.dropdownEl) state.dropdownEl.style.display = "none";
    state.mentionStart = -1;
    state.candidates = [];
    state.selectedIndex = 0;
  }

  function insertMentionIntoInput(targetName) {
    const clean = plainName(targetName || "");
    if (!clean) return;
    const input = state.activeInput || findChatInput();
    if (!input) return;

    const val = String(input.value || "");
    const cursor = typeof input.selectionStart === "number" ? input.selectionStart : val.length;
    const start = state.mentionStart >= 0 ? state.mentionStart : cursor;

    const before = val.slice(0, start);
    const after = val.slice(cursor);
    const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
    const mentionToken = (needsLeadingSpace ? " " : "") + "@" + clean + " ";

    input.value = before + mentionToken + after;
    const nextPos = (before + mentionToken).length;
    input.focus();
    if (typeof input.setSelectionRange === "function") {
      input.setSelectionRange(nextPos, nextPos);
    }
    input.dispatchEvent(new Event("input", { bubbles: true }));
    hideDropdown();
  }

  function renderDropdown(inputEl) {
    const dd = ensureDropdown(inputEl);
    if (!state.candidates.length) {
      hideDropdown();
      return;
    }

    dd.innerHTML = "";
    state.candidates.forEach((cand, idx) => {
      const item = document.createElement("button");
      item.type = "button";
      const active = idx === state.selectedIndex;
      item.style.cssText = [
        "width:100%",
        "display:flex",
        "align-items:center",
        "justify-content:space-between",
        "gap:8px",
        "padding:7px 10px",
        "border-radius:8px",
        "border:none",
        "cursor:pointer",
        "font-size:12px",
        "font-weight:700",
        "color:#f8fafc",
        active ? "background:rgba(245,158,11,0.22);outline:1px solid rgba(245,158,11,0.5);" : "background:transparent;"
      ].join(";");

      const leftSpan = document.createElement("span");
      leftSpan.textContent = "@" + cand.name;

      const badgeSpan = document.createElement("span");
      badgeSpan.textContent = cand.roleLabel;
      badgeSpan.style.cssText = cand.isBot
        ? "font-size:10px;padding:2px 6px;border-radius:999px;background:rgba(236,72,153,0.2);color:#f9a8d4;"
        : "font-size:10px;padding:2px 6px;border-radius:999px;background:rgba(59,130,246,0.2);color:#93c5fd;";

      item.appendChild(leftSpan);
      item.appendChild(badgeSpan);
      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        insertMentionIntoInput(cand.name);
      });
      dd.appendChild(item);
    });

    dd.style.display = "block";
  }

  function openQuickMentionMenu() {
    const input = findChatInput();
    if (!input) return;
    state.activeInput = input;
    const val = String(input.value || "");
    const cursor = typeof input.selectionStart === "number" ? input.selectionStart : val.length;
    state.mentionStart = cursor;
    state.candidates = collectCandidates().slice(0, 10);
    state.selectedIndex = 0;
    input.focus();
    renderDropdown(input);
  }

  function injectQuickMentionButton() {
    if (document.getElementById("cc-quick-mention-btn")) return;
    const input = findChatInput();
    if (!input || !input.parentElement) return;

    const btn = document.createElement("button");
    btn.id = "cc-quick-mention-btn";
    btn.type = "button";
    btn.title = "منشن سريع @";
    btn.textContent = "@";
    btn.style.cssText = [
      "margin:0 4px",
      "width:32px",
      "height:32px",
      "border-radius:999px",
      "border:1px solid rgba(245,158,11,0.55)",
      "background:rgba(245,158,11,0.16)",
      "color:#fbbf24",
      "font-weight:800",
      "font-size:14px",
      "cursor:pointer",
      "flex-shrink:0"
    ].join(";");
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      openQuickMentionMenu();
    });
    input.parentElement.insertBefore(btn, input);
  }

  function handleInputChange(e) {
    const input = e.target;
    if (!input || !("value" in input)) return;
    if (input.closest && input.closest("#cc-smart-bots-admin-panel")) return;
    state.activeInput = input;

    const val = String(input.value || "");
    const cursor = typeof input.selectionStart === "number" ? input.selectionStart : val.length;
    const prefix = val.slice(0, cursor);
    const atIndex = prefix.lastIndexOf("@");

    if (atIndex < 0) {
      hideDropdown();
      return;
    }

    const charBeforeAt = atIndex > 0 ? prefix[atIndex - 1] : " ";
    if (!/\s/.test(charBeforeAt) && atIndex !== 0) {
      hideDropdown();
      return;
    }

    const query = prefix.slice(atIndex + 1);
    if (/\n/.test(query)) {
      hideDropdown();
      return;
    }

    const qNorm = plainName(query).toLowerCase();
    const all = collectCandidates();
    state.candidates = all
      .filter((c) => !qNorm || c.name.toLowerCase().includes(qNorm) || ("@" + c.name).toLowerCase().includes(qNorm))
      .slice(0, 10);

    state.mentionStart = atIndex;
    state.selectedIndex = 0;
    renderDropdown(input);
  }

  function handleKeyDown(e) {
    if (!state.dropdownEl || state.dropdownEl.style.display === "none") return;
    if (!state.candidates.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      state.selectedIndex = (state.selectedIndex + 1) % state.candidates.length;
      renderDropdown(state.activeInput);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      state.selectedIndex = (state.selectedIndex - 1 + state.candidates.length) % state.candidates.length;
      renderDropdown(state.activeInput);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      const chosen = state.candidates[state.selectedIndex];
      if (chosen) insertMentionIntoInput(chosen.name);
    } else if (e.key === "Escape") {
      hideDropdown();
    }
  }

  function notifySelfMentionIfNeeded(msgText, senderName) {
    const myClean = plainName(
      (window.currentUser && (window.currentUser.name || window.currentUser.displayName)) || ""
    );
    if (!myClean) return;
    const cleanSender = plainName(senderName || "");
    if (cleanSender && cleanSender === myClean) return;

    const normalizedMsg = String(msgText || "");
    const mentionedMe =
      normalizedMsg.includes("@" + myClean) ||
      (myClean.split(" ")[0] && normalizedMsg.includes("@" + myClean.split(" ")[0]));

    if (!mentionedMe) return;

    if (typeof window.showToast === "function") {
      window.showToast("🔔 قام " + (cleanSender || "عضو") + " بعمل منشن لك في الغرفة");
    }
  }

  function writeBotReplyToRoom(roomId, botName, replyText) {
    if (!roomId || !botName || !replyText || typeof window.__ccRef !== "function") return;
    const msgsRef = window.__ccRef("rooms/" + roomId + "/messages");
    if (!msgsRef || typeof msgsRef.push !== "function") return;

    const botMeta = state.bots[botName] || {};
    msgsRef.push({
      uid: botMeta.uid || ("bot_" + Date.now()),
      name: botName,
      rank: "smart_admin",
      text: replyText,
      timestamp: Date.now(),
      isBotReply: true
    }).catch(() => {});
  }

  function processIncomingMessageForBotMentions(roomId, msgKey, msgData) {
    if (!msgData || !msgData.text || msgData.isBotReply) return;
    const uniqueKey = (roomId || "default") + "::" + (msgKey || "");
    if (msgKey && state.seenMessageKeys.has(uniqueKey)) return;
    if (msgKey) state.seenMessageKeys.add(uniqueKey);

    const text = String(msgData.text || "");
    const senderClean = plainName(msgData.name || "صديقنا") || "صديقنا";

    notifySelfMentionIfNeeded(text, senderClean);
    highlightMentionsInDom();

    const now = Date.now();
    let staggerIndex = 0;

    for (const [botName, persona] of Object.entries(state.bots)) {
      if (persona.enabled === false) continue;
      const cleanBot = plainName(botName);
      const shortBot = cleanBot.split(" ")[0];
      const hasMention =
        text.includes("@" + cleanBot) ||
        (shortBot && text.includes("@" + shortBot));

      if (!hasMention) continue;

      const cooldownKey = (roomId || "default") + "::" + cleanBot;
      const lastAt = state.lastBotReplyAt.get(cooldownKey) || 0;
      if (now - lastAt < 7000) continue;
      state.lastBotReplyAt.set(cooldownKey, now);

      const pool = Array.isArray(persona.replies) && persona.replies.length
        ? persona.replies
        : ["أهلاً بك {user}!"];
      const chosen = pool[Math.floor(Math.random() * pool.length)].replace(/\{user\}/g, senderClean);
      const delay = 750 + staggerIndex * 2200;
      staggerIndex += 1;

      setTimeout(() => {
        writeBotReplyToRoom(roomId, botName, chosen);
      }, delay);

      if (staggerIndex >= 2) break;
    }
  }

  function attachRoomListener(roomId) {
    if (!roomId || state.boundRooms.has(roomId) || typeof window.__ccRef !== "function") return;
    const msgsRef = window.__ccRef("rooms/" + roomId + "/messages");
    if (!msgsRef || typeof msgsRef.limitToLast !== "function") return;

    state.boundRooms.add(roomId);
    const startTs = Date.now() - 3000;
    msgsRef.limitToLast(10).on("child_added", (snap) => {
      const val = snap && typeof snap.val === "function" ? snap.val() : null;
      if (!val || (val.timestamp && val.timestamp < startTs)) return;
      processIncomingMessageForBotMentions(roomId, snap.key, val);
    });
  }

  function hookSendMessage() {
    if (!window.RoomsChatModule || typeof window.RoomsChatModule.sendMessage !== "function") return;
    if (window.RoomsChatModule.__ccSmartMentionHooked) return;

    const origSend = window.RoomsChatModule.sendMessage.bind(window.RoomsChatModule);
    window.RoomsChatModule.sendMessage = async function patchedSendMessage(text, ...rest) {
      const activeRoomId =
        window.currentRoomId ||
        (window.RoomsChatModule && window.RoomsChatModule.currentRoomId) ||
        "general";
      attachRoomListener(activeRoomId);
      const result = await origSend(text, ...rest);
      hideDropdown();
      setTimeout(() => highlightMentionsInDom(), 120);
      return result;
    };
    window.RoomsChatModule.__ccSmartMentionHooked = true;
  }

  function openBotsAdminPanel() {
    if (!state.panelEl) {
      const panel = document.createElement("div");
      panel.id = "cc-smart-bots-admin-panel";
      panel.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:10000",
        "background:rgba(2,6,23,0.78)",
        "display:none",
        "align-items:center",
        "justify-content:center",
        "padding:16px",
        "direction:rtl",
        "text-align:right"
      ].join(";");

      const box = document.createElement("div");
      box.style.cssText = [
        "width:100%",
        "max-width:580px",
        "max-height:84vh",
        "overflow-y:auto",
        "background:#0f172a",
        "border:1px solid rgba(245,158,11,0.5)",
        "border-radius:16px",
        "padding:18px",
        "color:#f8fafc",
        "box-shadow:0 20px 50px rgba(0,0,0,0.7)"
      ].join(";");

      panel.appendChild(box);
      panel.addEventListener("click", (e) => {
        if (e.target === panel) panel.style.display = "none";
      });
      document.body.appendChild(panel);
      state.panelEl = panel;
    }

    const box = state.panelEl.firstElementChild;
    box.innerHTML = "";

    const header = document.createElement("div");
    header.style.cssText = "display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;border-bottom:1px solid #334155;padding-bottom:10px;";
    const title = document.createElement("div");
    title.innerHTML = "<strong style='color:#fbbf24;font-size:15px;'>🤖 تحكم الإدارة في بوتات Smart AI (10 بوتات إناث)</strong><div style='font-size:11px;color:#94a3b8;'>تفعيل/إيقاف البوتات وإضافة ردود مخصصة</div>";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText = "background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:4px 10px;cursor:pointer;font-weight:bold;";
    closeBtn.onclick = () => { state.panelEl.style.display = "none"; };

    header.appendChild(title);
    header.appendChild(closeBtn);
    box.appendChild(header);

    Object.entries(state.bots).forEach(([botName, cfg]) => {
      const card = document.createElement("div");
      card.style.cssText = "background:#1e293b;border:1px solid #334155;border-radius:12px;padding:12px;margin-bottom:10px;";

      const topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;";

      const nameLbl = document.createElement("span");
      nameLbl.textContent = `${botName} — (${cfg.style || "ذكية"})`;
      nameLbl.style.cssText = "font-weight:700;font-size:13px;color:#f1f5f9;";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.textContent = cfg.enabled === false ? "متوقف (تشغيل)" : "نشط (إيقاف)";
      toggleBtn.style.cssText = cfg.enabled === false
        ? "background:#7f1d1d;color:#fecaca;border:none;border-radius:8px;padding:4px 10px;cursor:pointer;font-size:11px;font-weight:700;"
        : "background:#065f46;color:#a7f3d0;border:none;border-radius:8px;padding:4px 10px;cursor:pointer;font-size:11px;font-weight:700;";
      toggleBtn.onclick = () => {
        cfg.enabled = cfg.enabled === false ? true : false;
        saveBotConfig(state.bots);
        openBotsAdminPanel();
      };

      topRow.appendChild(nameLbl);
      topRow.appendChild(toggleBtn);
      card.appendChild(topRow);

      const repliesBox = document.createElement("div");
      repliesBox.style.cssText = "font-size:11px;color:#cbd5e1;margin-bottom:8px;line-height:1.5;";
      repliesBox.textContent = "الردود الحالية: " + (cfg.replies || []).join(" | ");
      card.appendChild(repliesBox);

      const addRow = document.createElement("div");
      addRow.style.cssText = "display:flex;gap:6px;";
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "أضف رداً جديداً (استخدم {user} لاسم العضو)...";
      input.style.cssText = "flex:1;background:#0f172a;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:6px 10px;font-size:12px;";

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.textContent = "إضافة رد";
      addBtn.style.cssText = "background:#d97706;color:#fff;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:12px;font-weight:700;";
      addBtn.onclick = () => {
        const val = String(input.value || "").trim();
        if (!val) return;
        cfg.replies = Array.isArray(cfg.replies) ? cfg.replies : [];
        cfg.replies.push(val);
        saveBotConfig(state.bots);
        if (typeof window.showToast === "function") {
          window.showToast("✅ تم حفظ رد جديد لـ " + botName);
        }
        openBotsAdminPanel();
      };

      addRow.appendChild(input);
      addRow.appendChild(addBtn);
      card.appendChild(addRow);
      box.appendChild(card);
    });

    const footerRow = document.createElement("div");
    footerRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px;";

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.textContent = "استعادة الافتراضي";
    resetBtn.style.cssText = "background:#334155;color:#e2e8f0;border:none;border-radius:8px;padding:7px 12px;cursor:pointer;font-size:12px;font-weight:700;";
    resetBtn.onclick = () => {
      state.bots = cloneDefaults();
      saveBotConfig(state.bots);
      openBotsAdminPanel();
    };

    const testBtn = document.createElement("button");
    testBtn.type = "button";
    testBtn.textContent = "اختبار منشن @نور";
    testBtn.style.cssText = "background:#2563eb;color:#fff;border:none;border-radius:8px;padding:7px 12px;cursor:pointer;font-size:12px;font-weight:700;";
    testBtn.onclick = () => {
      insertMentionIntoInput("نور 🌸");
      state.panelEl.style.display = "none";
    };

    footerRow.appendChild(resetBtn);
    footerRow.appendChild(testBtn);
    box.appendChild(footerRow);

    state.panelEl.style.display = "flex";
  }

  function injectAdminTriggerIfPossible() {
    if (document.getElementById("cc-open-bots-panel-btn")) return;
    const acpContainer = document.querySelector("#acp-panel, #admin-panel, [id*='acp'], [id*='admin-tabs']");
    if (!acpContainer) return;

    const btn = document.createElement("button");
    btn.id = "cc-open-bots-panel-btn";
    btn.type = "button";
    btn.textContent = "🤖 إعدادات Smart AI";
    btn.style.cssText = "margin:6px;padding:6px 12px;border-radius:8px;background:#b45309;color:#fff;border:none;cursor:pointer;font-size:12px;font-weight:700;";
    btn.onclick = openBotsAdminPanel;
    acpContainer.prepend(btn);
  }

  function runSelfTest() {
    const sample = "مرحباً @نور و @ليلى كيف الحال؟";
    const formatted = formatMentionsHtml(sample);
    const cands = collectCandidates();
    return {
      ok:
        formatted.includes("@نور") &&
        formatted.includes("@ليلى") &&
        formatted.includes("data-cc-mention-target") &&
        Object.keys(state.bots).length === 10,
      candidatesCount: cands.length,
      botsCount: Object.keys(state.bots).length,
      formattedPreview: formatted
    };
  }

  function init() {
    document.addEventListener("input", handleInputChange, true);
    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("click", (e) => {
      if (state.dropdownEl && !state.dropdownEl.contains(e.target) && e.target !== state.activeInput) {
        hideDropdown();
      }
      const mentionEl = e.target && e.target.closest ? e.target.closest("[data-cc-mention-target]") : null;
      if (mentionEl) {
        const target = mentionEl.getAttribute("data-cc-mention-target");
        if (target) insertMentionIntoInput(target);
      }
    });

    const observer = new MutationObserver(() => {
      highlightMentionsInDom();
      injectAdminTriggerIfPossible();
      injectQuickMentionButton();
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    setInterval(() => {
      hookSendMessage();
      highlightMentionsInDom();
      injectAdminTriggerIfPossible();
      injectQuickMentionButton();
      const activeRoomId =
        window.currentRoomId ||
        (window.RoomsChatModule && window.RoomsChatModule.currentRoomId) ||
        "general";
      attachRoomListener(activeRoomId);
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SmartMentionsBotEngine = {
    version: "2.3.0",
    collectCandidates,
    plainName,
    formatMentionsHtml,
    highlightMentionsInDom,
    insertMentionIntoInput,
    openQuickMentionMenu,
    openBotsAdminPanel,
    runSelfTest
  };
  window.openSmartBotsPanel = openBotsAdminPanel;
})();
