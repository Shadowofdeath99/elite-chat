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
 * وحدة البوتات الـ 10:
 * - 1 بوت مراقب إداري للكلمات المخلة والروابط والسبام (سيف النظام)
 * - 9 بوتات أعضاء طبيعيين بصلاحيات إدارية في الخلفية، بزمن كتابة حقيقي وأخطاء بسيطة طبيعية ومنع كامل للتداخل
 */
const WelcomeBotsModule = {
  enabled: true,
  customWelcomeTemplate: "أهلاً {name}، نورت {room} 🌸",

  // 1 بوت مراقب إداري فقط
  moderatorBot: {
    uid: "bot_06",
    name: "سيف النظام 🛡️",
    gender: "male",
    rank: "admin",
    role: "moderator_bot",
    canModerate: true,
    isBot: true,
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Saif"
  },

  // 9 بوتات يتصرفون كأعضاء طبيعيين مع صلاحيات إدارية في الخلفية
  memberBots: [
    { uid: "bot_01", name: "نور 🌸", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Noor" },
    { uid: "bot_02", name: "سارة ✨", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Sara" },
    { uid: "bot_03", name: "ليلى 💎", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Layla" },
    { uid: "bot_04", name: "ريم 🦋", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Reem" },
    { uid: "bot_05", name: "ملك 👑", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Malak" },
    { uid: "bot_07", name: "طارق ⚡", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Tarek" },
    { uid: "bot_08", name: "عمر 🎯", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Omar" },
    { uid: "bot_09", name: "زياد 🎵", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Ziad" },
    { uid: "bot_10", name: "آدم 🤖", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Adam" }
  ],

  // قائمة الـ 10 كاملة للتوافق مع أي واجهة أو لوحة إدارة
  get bots() {
    return [this.moderatorBot, ...this.memberBots];
  },

  // كلمات مخلة/مسيئة للرقابة الإدارية
  badWords: [
    "شتيمة", "يلعن", "لعنة", "حقير", "تافه", "قذر", "وسخ", "كلب", "حمار", "غبي",
    "منحرف", "اباحي", "إباحي", "سكس", "قحب", "عرص", "خول", "شرموط", "متناك"
  ],

  // قفل منع التداخل والتكرار
  _handledKeys: new Set(),
  _roomBusyUntil: {},
  _botCooldownUntil: {},
  _userSpamHistory: {},
  _boundRooms: new Set(),

  syncSettingsFromDB() {
    const handleCfg = (snap) => {
      const cfg = snap && typeof snap.val === "function" ? snap.val() : null;
      if (cfg) {
        this.enabled = cfg.enabled !== false;
        if (cfg.welcomeTemplate) this.customWelcomeTemplate = cfg.welcomeTemplate;
        if (Array.isArray(cfg.badWords) && cfg.badWords.length) {
          this.badWords = cfg.badWords.map(w => String(w).toLowerCase().trim()).filter(Boolean);
        }
      }
    };
    if (window.CCDB && typeof window.CCDB.on === "function") {
      window.CCDB.on("welcome_bots:config", "system/bots_config", "value", handleCfg);
    } else if (typeof db !== "undefined" && db) {
      window.__ccRef("system/bots_config").on("value", handleCfg);
    }
    this.startRoomWatcher();
  },

  getOnlineBotsList(roomId) {
    const list = [
      {
        ...this.moderatorBot,
        room: roomId,
        status: "online",
        isBot: true,
        bio: "مراقب النظام والروابط والكلمات المخلة."
      },
      ...this.memberBots.map(b => ({
        ...b,
        room: roomId,
        status: "online",
        isBot: true,
        bio: "عضو نشط في الغرفة بصلاحيات رقابية."
      }))
    ];
    return list;
  },

  getRoomRef(roomId) {
    if (window.CCDB && typeof window.CCDB.ref === "function") {
      return window.CCDB.ref(`rooms/${roomId}/messages`);
    }
    return window.__ccRef(`rooms/${roomId}/messages`);
  },

  pushMessage(roomId, botObj, text, extra = {}) {
    const ref = this.getRoomRef(roomId);
    if (!ref || !text || !String(text).trim()) return;
    const ts = (typeof firebase !== "undefined" && firebase.database && firebase.database.ServerValue)
      ? firebase.database.ServerValue.TIMESTAMP
      : Date.now();

    return ref.push({
      uid: botObj.uid,
      name: botObj.name,
      rank: botObj.rank || "smart_admin",
      avatarUrl: botObj.avatar,
      text: String(text).trim(),
      isBotMessage: true,
      role: botObj.role || "member_admin_bot",
      timestamp: ts,
      ...extra
    });
  },

  // حساب زمن كتابة واقعي وبطيء نسبياً حسب طول الجملة
  calcTypingDelayMs(text) {
    const len = String(text || "").length;
    const thinkMs = 1400 + Math.floor(Math.random() * 1800); // 1.4s - 3.2s تفكير
    const perCharMs = 65 + Math.floor(Math.random() * 45);     // 65ms - 110ms لكل حرف
    return Math.min(9500, Math.max(2200, thinkMs + len * perCharMs));
  },

  // أخطاء إملائية/كيبورد بسيطة جداً تحاكي شخصاً طبيعياً
  applyHumanTypo(text) {
    const str = String(text || "");
    if (str.length < 6) return { text: str, typo: false, corrected: str };

    // نسبة بسيطة جداً (حوالي 18%) لوقوع خطأ خفيف
    if (Math.random() > 0.18) {
      return { text: str, typo: false, corrected: str };
    }

    const words = str.split(" ");
    const idx = words.findIndex(w => w.length >= 4 && !w.startsWith("http"));
    if (idx === -1) return { text: str, typo: false, corrected: str };

    const origWord = words[idx];
    let badWord = origWord;

    const mode = Math.floor(Math.random() * 3);
    if (mode === 0 && origWord.length >= 4) {
      // تبديل حرفين متجاورين
      const pos = Math.floor(Math.random() * (origWord.length - 1));
      const arr = origWord.split("");
      [arr[pos], arr[pos + 1]] = [arr[pos + 1], arr[pos]];
      badWord = arr.join("");
    } else if (mode === 1) {
      // سقوط حرف من وسط الكلمة
      const pos = 1 + Math.floor(Math.random() * (origWord.length - 2));
      badWord = origWord.slice(0, pos) + origWord.slice(pos + 1);
    } else {
      // تبديل همزة أو تاء مربوطة/هاء
      badWord = origWord.replace("ة", "ه").replace("أ", "ا").replace("إ", "ا");
    }

    if (badWord === origWord) return { text: str, typo: false, corrected: str };

    words[idx] = badWord;
    return {
      text: words.join(" "),
      typo: true,
      corrected: origWord
    };
  },

  // فحص المخالفات: كلمات مخلة، روابط خارجية/ممنوعة، أو تكرار مزعج
  detectViolation(text, senderUid) {
    const raw = String(text || "").trim();
    const lower = raw.toLowerCase();

    for (const bad of this.badWords) {
      if (bad && lower.includes(bad)) {
        return { type: "profanity", reason: "استخدام ألفاظ غير لائقة" };
      }
    }

    // رصد الروابط (http/https/www أو نطاقات شائعة)
    const hasLink = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|xyz|me|gg|tv|tk|ml|ga|cf))/i.test(raw);
    if (hasLink) {
      return { type: "link", reason: "نشر روابط داخل الدردشة" };
    }

    // رصد التكرار السريع من نفس المستخدم
    const now = Date.now();
    const uidKey = senderUid || "anon";
    const hist = (this._userSpamHistory[uidKey] || []).filter(t => now - t < 7000);
    hist.push(now);
    this._userSpamHistory[uidKey] = hist;
    if (hist.length >= 4) {
      return { type: "spam", reason: "تكرار الرسائل بسرعة عالية" };
    }

    return null;
  },

  // البوت المراقب الإداري يتولى المخالفة وحده دون تدخل بقية الأعضاء البوتات
  handleModerationAction(roomId, violation, sender) {
    const mod = this.moderatorBot;
    const now = Date.now();
    const cooldownKey = `${roomId}:${sender?.uid || sender?.name || "user"}:${violation.type}`;
    if (this._botCooldownUntil[cooldownKey] && now < this._botCooldownUntil[cooldownKey]) {
      return;
    }
    this._botCooldownUntil[cooldownKey] = now + 10000;
    this._roomBusyUntil[roomId] = now + 2500;

    const who = sender?.name || "عضو";
    let reply = `⚠️ تنبيه إداري لـ «${who}»: يُرجى الالتزام بقوانين الغرفة (${violation.reason}).`;

    if (violation.type === "link") {
      reply = `🛡️ تم رصد رابط من «${who}» — نشر الروابط غير مسموح به هنا حفاظاً على سلامة الأعضاء.`;
    } else if (violation.type === "spam") {
      reply = `🛡️ «${who}» تم رصد تكرار سريع للرسائل؛ خفّف الإرسال لتجنب الكتم أو الطرد المؤقت.`;
    } else if (violation.type === "profanity") {
      reply = `🛡️ تحذير من النظام لـ «${who}»: الألفاظ المخلة مرفوضة تماماً وسيتم تطبيق إجراء إداري عند التكرار.`;
    }

    setTimeout(() => {
      this.pushMessage(roomId, mod, reply, { isModAlert: true, targetUid: sender?.uid || null });
    }, 650);
  },

  // اختيار عضو بوت واحد فقط متاح وغير مشغول
  pickAvailableMemberBot(roomId, preferredName = "") {
    const now = Date.now();
    if (this._roomBusyUntil[roomId] && now < this._roomBusyUntil[roomId]) {
      return null;
    }

    if (preferredName) {
      const firstWord = preferredName.split(" ")[0];
      const matched = this.memberBots.find(b => b.name.includes(firstWord));
      if (matched && (!this._botCooldownUntil[matched.uid] || now >= this._botCooldownUntil[matched.uid])) {
        return matched;
      }
    }

    const freeBots = this.memberBots.filter(
      b => !this._botCooldownUntil[b.uid] || now >= this._botCooldownUntil[b.uid]
    );
    if (!freeBots.length) return null;
    return freeBots[Math.floor(Math.random() * freeBots.length)];
  },

  // توليد رد طبيعي شبيه بكلام الأعضاء في الشات
  generateNaturalReply(text, senderName) {
    const t = String(text || "").trim();
    const cleanName = String(senderName || "صديقنا").split(" ")[0];

    if (/السلام|هاي|هلا|اهلا|أهلا|مرحبا|صباح|مساء/i.test(t)) {
      const pool = [
        `أهلاً بيك يا ${cleanName}، منور الغرفة`,
        `هلا والله بـ ${cleanName}، عامل إيه اليوم؟`,
        `يا مرحب يا ${cleanName}، إيه الأخبار عندك`
      ];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    if (/[؟?]|كيف|عامل|ايه رايك|رأيك|فين|موجود|حد هنا/i.test(t)) {
      const pool = [
        `تمام الحمد لله يا ${cleanName}، وإنت أخبارك إيه؟`,
        `أنا متابع معاكم هنا، قول رأيك إنت يا ${cleanName}`,
        `والله الجو رايق في الغرفة النهاردة، إنت إيه اللي شاغلك`
      ];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    if (/ضحك|هه|😂|🤣|جميل|حلو|تمام|صح|مظبوط/i.test(t)) {
      const pool = [
        `فعلاً كلامك مظبوط يا ${cleanName}`,
        `ههههه حلوة دي يا ${cleanName}`,
        `اتفق معاك جداً في النقطة دي`
      ];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const generalPool = [
      `كلام جميل يا ${cleanName}، كمل معانا`,
      `سمعناك يا ${cleanName}، إيه رأي الباقي؟`,
      `بصراحة وجهة نظر كويسة يا ${cleanName}`
    ];
    return generalPool[Math.floor(Math.random() * generalPool.length)];
  },

  triggerWelcome(roomId, newUser) {
    if (!this.enabled || !newUser || newUser.isBot) return;
    const activeRoom = roomId || window.currentRoom || window.currentRoomId || "general";
    const key = `welcome:${activeRoom}:${newUser.uid || newUser.name}:${Math.floor(Date.now() / 15000)}`;
    if (this._handledKeys.has(key)) return;
    this._handledKeys.add(key);

    const bot = this.pickAvailableMemberBot(activeRoom);
    if (!bot) return;

    const now = Date.now();
    this._botCooldownUntil[bot.uid] = now + 14000;
    this._roomBusyUntil[activeRoom] = now + 4500;

    const roomObj = (typeof RoomsChatModule !== "undefined" && Array.isArray(RoomsChatModule.defaultRooms))
      ? RoomsChatModule.defaultRooms.find(r => r.id === activeRoom)
      : null;
    const roomTitle = roomObj ? roomObj.name : "الغرفة";
    const rawMsg = this.customWelcomeTemplate
      .replace("{name}", newUser.name || "عضو")
      .replace("{room}", roomTitle);

    const draft = this.applyHumanTypo(rawMsg);
    const delay = this.calcTypingDelayMs(draft.text);

    setTimeout(() => {
      this.pushMessage(activeRoom, bot, draft.text);
      if (draft.typo && Math.random() < 0.55) {
        setTimeout(() => {
          this.pushMessage(activeRoom, bot, `قصدى: ${draft.corrected}`);
        }, 1800);
      }
    }, delay);
  },

  onUserMessage(roomId, text, sender, msgKey = "") {
    if (!this.enabled || !sender || sender.isBot || sender.isBotMessage) return;
    const activeRoom = roomId || window.currentRoom || window.currentRoomId || "general";
    const cleanText = String(text || "").trim();
    if (!cleanText) return;

    const dedupKey = msgKey
      ? `msg:${activeRoom}:${msgKey}`
      : `msg:${activeRoom}:${sender.uid || ""}:${cleanText}:${Math.floor(Date.now() / 2500)}`;

    if (this._handledKeys.has(dedupKey)) return;
    this._handledKeys.add(dedupKey);
    if (this._handledKeys.size > 600) {
      const first = this._handledKeys.values().next().value;
      this._handledKeys.delete(first);
    }

    // 1. أولوية قصوى للبوت المراقب الإداري في حال وجود مخالفة
    const violation = this.detectViolation(cleanText, sender.uid);
    if (violation) {
      this.handleModerationAction(activeRoom, violation, sender);
      return;
    }

    // 2. التحقق من ذكر اسم أحد الأعضاء البوتات أو وجود سؤال/حديث طبيعي
    const mentionedBot = this.memberBots.find(b => {
      const firstToken = b.name.split(" ")[0];
      return firstToken && cleanText.includes(firstToken);
    });

    // في الرسائل العادية غير الموجهة: يرد عضو واحد فقط بنسبة هادئة (35%) حتى لا يكون هناك إغراق
    const isDirect = Boolean(mentionedBot) || /[؟?]|كيف|عامل|ايه|فين|موجود/i.test(cleanText);
    if (!isDirect && Math.random() > 0.35) {
      return;
    }

    const chosenBot = this.pickAvailableMemberBot(activeRoom, mentionedBot ? mentionedBot.name : "");
    if (!chosenBot) return;

    const now = Date.now();
    this._botCooldownUntil[chosenBot.uid] = now + 12000;
    this._roomBusyUntil[activeRoom] = now + 5000;

    const naturalText = this.generateNaturalReply(cleanText, sender.name);
    const draft = this.applyHumanTypo(naturalText);
    const delay = this.calcTypingDelayMs(draft.text);

    setTimeout(() => {
      this.pushMessage(activeRoom, chosenBot, draft.text);
      if (draft.typo && Math.random() < 0.6) {
        setTimeout(() => {
          this.pushMessage(activeRoom, chosenBot, `*${draft.corrected}`);
        }, 1700);
      }
    }, delay);
  },

  handleMentionReply(roomId, _unused, senderName, cleanText) {
    this.onUserMessage(roomId, cleanText, { name: senderName, isBot: false });
  },

  // مراقبة رسائل الغرفة النشطة تلقائياً لضمان عمل المراقب والأعضاء حتى لو لم يُستدعَ يدويًا
  startRoomWatcher() {
    const bindCurrent = () => {
      const roomId = window.currentRoom || window.currentRoomId || "general";
      if (!roomId || this._boundRooms.has(roomId)) return;
      const ref = this.getRoomRef(roomId);
      if (!ref || typeof ref.limitToLast !== "function") return;

      this._boundRooms.add(roomId);
      let ready = false;
      const q = ref.limitToLast(1);
      if (typeof q.once === "function") {
        q.once("value").then(() => { ready = true; }).catch(() => { ready = true; });
      } else {
        ready = true;
      }

      if (typeof q.on === "function") {
        q.on("child_added", (snap) => {
          if (!ready || !snap || typeof snap.val !== "function") return;
          const m = snap.val();
          if (!m || m.isBot || m.isBotMessage || m.isSystem) return;
          const myUid = (typeof currentUser !== "undefined" && currentUser && currentUser.uid)
            ? currentUser.uid
            : (window.currentUser && window.currentUser.uid);
          // يتولى المرسل نفسه تشغيل المعالجة لتجنب قيام عدة متصفحات بالرد على نفس الرسالة
          if (myUid && m.uid && m.uid !== myUid) return;
          this.onUserMessage(roomId, m.text || "", { uid: m.uid, name: m.name, isBot: false }, snap.key);
        });
      }
    };

    bindCurrent();
    if (!this._roomWatchTimer) {
      this._roomWatchTimer = setInterval(bindCurrent, 4000);
    }
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => WelcomeBotsModule.syncSettingsFromDB(), { once: true });
} else {
  WelcomeBotsModule.syncSettingsFromDB();
}
