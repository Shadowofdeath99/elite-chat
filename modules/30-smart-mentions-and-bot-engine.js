;(function __ccSmartMentionsAndBotEngine() {
  if (window.SmartMentionsBotEngine) return;

  const BOT_PERSONAS = {
    "نور 🌸": {
      uid: "bot_nour",
      style: "راقية وهادية",
      replies: [
        "أهلاً بك {user}، نورت الغرفة 🌸 يسعدني وجودك معنا، تحب نفتح أي موضوع النهاردة؟",
        "سمعتك يا {user} 🌸 كلامك جميل وهادئ، أنا موجودة دايماً لو حابب تشاركنا رأيك.",
        "يا أهلاً بـ {user} 🌸 الجو هنا رايق ومميز بوجودكم."
      ]
    },
    "سارة ✨": {
      uid: "bot_sara",
      style: "مرحة وخفيفة الظل",
      replies: [
        "يا سلام على {user} ✨ نورت الدنيا! إيه الأخبار والضحكة الحلوة؟",
        "أهلاً أهلاً بـ {user} ✨ وجودك بيخلّي الشات أمتع وألطف بكتير 😄",
        "منور يا {user} ✨ جاهزين للروقان والهزار اللطيف!"
      ]
    },
    "ليلى 💎": {
      uid: "bot_layla",
      style: "ذكية وصريحة",
      replies: [
        "أهلاً {user} 💎 فكرة واضحة ومباشرة؛ قولي تحب نناقش إيه بالتفصيل؟",
        "نورت يا {user} 💎 الصراحة والوضوح دايماً بيصنعوا أفضل حوار.",
        "أهلاً بك {user} 💎 أنا متابعة معك، إيه النقطة اللي حابب نركز عليها؟"
      ]
    },
    "ريم 🦋": {
      uid: "bot_reem",
      style: "لطيفة وعاطفية",
      replies: [
        "يا أهلاً بـ {user} 🦋 وجودك له طابع خاص جداً في المكان.",
        "نورت الغرفة يا {user} 🦋 كلامك لطيف وبيفرّح القلب.",
        "أهلاً وسهلاً {user} 🦋 دايماً يسعدنا نشوفك متواجد ومبسوط."
      ]
    },
    "ملك 👑": {
      uid: "bot_malak",
      style: "واثقة وقيادية",
      replies: [
        "أهلاً {user} 👑 حضور قوي ومميز كالعادة، قولي إيه الجديد عندك؟",
        "نورت يا {user} 👑 الثقة والهدوء هما عنوان المكان هنا.",
        "أهلاً بك {user} 👑 جاهزة معك لأي نقاش جاد أو ممتع."
      ]
    }
  };

  const state = {
    dropdownEl: null,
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

    Object.keys(BOT_PERSONAS).forEach((botName) => {
      const clean = plainName(botName);
      if (clean) {
        map.set(clean, {
          name: clean,
          uid: BOT_PERSONAS[botName].uid,
          roleLabel: "Smart AI",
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
      if (!clean) return;
      if (!map.has(clean)) {
        map.set(clean, {
          name: clean,
          uid: u.uid || "",
          roleLabel: u.rank || "عضو",
          isBot: false
        });
      }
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
        "min-width:220px",
        "max-width:320px",
        "max-height:220px",
        "overflow-y:auto",
        "background:#0f172a",
        "border:1px solid rgba(245,158,11,0.45)",
        "border-radius:12px",
        "box-shadow:0 12px 30px rgba(0,0,0,0.55)",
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
      const top = Math.max(8, rect.top - Math.min(220, state.dropdownEl.scrollHeight || 160) - 8);
      const left = Math.max(8, Math.min(window.innerWidth - 260, rect.left));
      state.dropdownEl.style.top = top + "px";
      state.dropdownEl.style.left = left + "px";
    }
    return state.dropdownEl;
  }

  function hideDropdown() {
    if (state.dropdownEl) {
      state.dropdownEl.style.display = "none";
    }
    state.mentionStart = -1;
    state.candidates = [];
    state.selectedIndex = 0;
  }

  function applyMention(candidate) {
    const input = state.activeInput || findChatInput();
    if (!input || !candidate) return;
    const val = String(input.value || "");
    const cursor = typeof input.selectionStart === "number" ? input.selectionStart : val.length;
    const start = state.mentionStart >= 0 ? state.mentionStart : val.lastIndexOf("@", cursor - 1);
    if (start < 0) return;

    const before = val.slice(0, start);
    const after = val.slice(cursor);
    const mentionToken = "@" + candidate.name + " ";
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
        applyMention(cand);
      });
      dd.appendChild(item);
    });

    dd.style.display = "block";
  }

  function handleInputChange(e) {
    const input = e.target;
    if (!input || !("value" in input)) return;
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
      .slice(0, 7);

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
      applyMention(state.candidates[state.selectedIndex]);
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

    const botMeta = BOT_PERSONAS[botName] || {};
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

    const now = Date.now();
    for (const [botName, persona] of Object.entries(BOT_PERSONAS)) {
      const cleanBot = plainName(botName);
      const shortBot = cleanBot.split(" ")[0];
      const hasMention =
        text.includes("@" + cleanBot) ||
        (shortBot && text.includes("@" + shortBot));

      if (!hasMention) continue;

      const cooldownKey = (roomId || "default") + "::" + cleanBot;
      const lastAt = state.lastBotReplyAt.get(cooldownKey) || 0;
      if (now - lastAt < 8000) continue;
      state.lastBotReplyAt.set(cooldownKey, now);

      const pool = persona.replies || ["أهلاً بك {user}!"];
      const chosen = pool[Math.floor(Math.random() * pool.length)].replace(/\{user\}/g, senderClean);

      setTimeout(() => {
        writeBotReplyToRoom(roomId, botName, chosen);
      }, 900);
      break;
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
      return result;
    };
    window.RoomsChatModule.__ccSmartMentionHooked = true;
  }

  function init() {
    document.addEventListener("input", handleInputChange, true);
    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("click", (e) => {
      if (state.dropdownEl && !state.dropdownEl.contains(e.target) && e.target !== state.activeInput) {
        hideDropdown();
      }
    });

    setInterval(() => {
      hookSendMessage();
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
    version: "1.0.0",
    collectCandidates,
    plainName
  };
})();
