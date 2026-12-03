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
function ccSafeEscapeHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// وحدة الغرف المتعددة، شريط تنسيق النصوص الحي، لوحة الإيموجي والملصقات، والرد المقتبس
const RoomsChatModule = {
    defaultRooms: [
        { id: "general", name: "الغرفة العامة الرئيسية 💬", category: "عام", minLevel: 1 },
        { id: "egypt", name: "غرفة مصر أم الدنيا 🇪🇬", category: "دول", minLevel: 1 },
        { id: "saudi", name: "غرفة السعودية 🇸🇦", category: "دول", minLevel: 1 },
        { id: "yemen", name: "غرفة اليمن السعيد 🇾🇪", category: "دول", minLevel: 1 },
        { id: "algeria", name: "غرفة الجزائر 🇩🇿", category: "دول", minLevel: 1 },
        { id: "morocco", name: "غرفة المغرب 🇲🇦", category: "دول", minLevel: 1 },
        { id: "iraq", name: "غرفة العراق 🇮🇶", category: "دول", minLevel: 1 },
        { id: "music", name: "ركن الطرب والموسيقى 🎵", category: "ترفيه", minLevel: 1 },
        { id: "games", name: "مسابقات والظروف الحمراء 🎮", category: "ترفيه", minLevel: 1 },
        { id: "staff_room", name: "اجتماع الإدارة والمشرفين 🛡️", category: "إدارة", minLevel: 6 }
    ],

    textFormat: { bold: false, italic: false, color: "#f8fafc", bg: "transparent", font: "Cairo" },
    activeReply: null,
    activeWhisperTarget: null,
    lastSentAt: 0,
    oldestLoadedTimestamp: null,

    emojisList: [
        "😀","😂","🥰","😍","😎","🥳","🤩","😘","🤗","🤔",
        "🔥","❤️","💖","💎","👑","🌹","✨","🎉","💯","👏",
        "☕","🎵","🎤","🎧","🦋","🌙","⭐","⚡","🍀","🎁"
    ],

    stickersList: [
        { id: "stk_welcome", label: "أهلاً وسهلاً 🌹", emoji: "💐✨" },
        { id: "stk_love", label: "منورين الشات 💖", emoji: "💖👑" },
        { id: "stk_laugh", label: "ههههههه 😂", emoji: "🤣🔥" },
        { id: "stk_coffee", label: "تفضلوا القهوة ☕", emoji: "☕🍫" },
        { id: "stk_clap", label: "تحية كبيرة 👏", emoji: "👏🎉" },
        { id: "stk_king", label: "حضور ملكي 👑", emoji: "🦁👑" }
    ],

    canSendNow() {
        const now = Date.now();
        if (now - this.lastSentAt < APP_CONFIG.ANTI_FLOOD_MS) return false;
        this.lastSentAt = now;
        return true;
    },

    toggleBold() {
        this.textFormat.bold = !this.textFormat.bold;
        document.getElementById("fmt-bold-btn")?.classList.toggle("bg-blue-600", this.textFormat.bold);
    },

    toggleItalic() {
        this.textFormat.italic = !this.textFormat.italic;
        document.getElementById("fmt-italic-btn")?.classList.toggle("bg-blue-600", this.textFormat.italic);
    },

    setFont(fontName) {
        this.textFormat.font = fontName;
    },

    setBgColor(bgHex) {
        this.textFormat.bg = bgHex;
    },

    setReplyTo(senderName, snippet) {
        this.activeReply = { name: senderName, text: snippet.slice(0, 60) };
        this.activeWhisperTarget = null;
        this.updateComposerContextBar();
    },

    setWhisperTo(targetUid, targetName) {
        this.activeWhisperTarget = { uid: targetUid, name: targetName };
        this.activeReply = null;
        this.updateComposerContextBar();
        document.getElementById("chat-msg-input")?.focus();
    },

    clearComposerContext() {
        this.activeReply = null;
        this.activeWhisperTarget = null;
        this.updateComposerContextBar();
    },

    updateComposerContextBar() {
        const bar = document.getElementById("composer-context-bar");
        if (!bar) return;
        if (this.activeReply) {
            bar.classList.remove("hidden");
            bar.innerHTML = `<span>↩️ رد على <b>${escapeHTML(this.activeReply.name)}</b>: "${escapeHTML(this.activeReply.text)}"</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
        } else if (this.activeWhisperTarget) {
            bar.classList.remove("hidden");
            bar.innerHTML = `<span class="text-purple-300">🤫 همس خاص في الغرفة إلى <b>${escapeHTML(this.activeWhisperTarget.name)}</b> (لن يراه غيره)</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
        } else {
            bar.classList.add("hidden");
        }
    },

    toggleEmojiDrawer() {
        const drawer = document.getElementById("emoji-sticker-drawer");
        if (!drawer) return;
        drawer.classList.toggle("hidden");
        if (!drawer.dataset.loaded) {
            const eGrid = document.getElementById("emojis-grid-box");
            const sGrid = document.getElementById("stickers-grid-box");
            eGrid.innerHTML = this.emojisList.map(em => `<button type="button" onclick="insertEmojiToInput('${em}')" class="text-xl hover:scale-125 transition p-1">${em}</button>`).join("");
            sGrid.innerHTML = this.stickersList.map(st => `<button type="button" onclick="sendStickerMessage('${st.emoji}', '${st.label}')" class="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl p-2 text-center"><div class="text-2xl">${st.emoji}</div><div class="text-[10px] text-slate-300 mt-1">${st.label}</div></button>`).join("");
            drawer.dataset.loaded = "1";
        }
    },

    formatMessageHTML(text) {
        let safe = String(text).replace(/[&<>'"]/g, t => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[t]));
        safe = safe.replace(/@([\u0600-\u06FFa-zA-Z0-9_]+)/g, `<span class="bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">@$1</span>`);
        return safe;
    },

    async loadOlderMessages(roomId) {
        if (!this.oldestLoadedTimestamp) return alert("لا توجد رسائل أقدم لعرضها.");
        const msgsRef = window.CCDB ? window.CCDB.ref(`rooms/${roomId}/messages`) : window.__ccRef(`rooms/${roomId}/messages`);
        const snap = msgsRef ? await msgsRef.orderByChild("timestamp").endBefore(this.oldestLoadedTimestamp).limitToLast(30).once("value") : null;
        if (!snap || typeof snap.exists !== "function" || !snap.exists()) return alert("وصلت لبداية سجل الغرفة.");
        const box = document.getElementById("messages-container");
        const items = [];
        snap.forEach(c => items.push({ key: c.key, val: c.val() }));
        if (items.length) this.oldestLoadedTimestamp = items[0].val.timestamp;
        const prevH = box.scrollHeight;
        items.reverse().forEach(item => appendChatMessage(item.key, item.val, true));
        box.scrollTop = box.scrollHeight - prevH;
    }
};
