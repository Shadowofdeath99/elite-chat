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
 * نظام البنات التفاعليات (بدون أي إشارة للبوت أو الذكاء أو الإدارة):
 * - بروفايل كامل لكل بنت (صورة، غلاف، موسيقا بروفايل، نبذة، اسم قابل للتعديل من لوحة الإدارة).
 * - ترتيب عشوائي في القائمة لتبدو كمستخدمات عاديات.
 * - تفاعل وحوار مستمر بينهن باللهجة المصرية.
 * - قبول طلب الصداقة بعد دقيقتين وانتظار رسالة التعارف الأولى من المستخدم.
 * - رد في الخاص بالذكاء الاصطناعي بأسلوب مصري دلع في حدود الأدب، وتجاهل تام لأي قلة أدب.
 */
const WelcomeBotsModule = {
  enabled: true,
  egyptianMode: true,
  customWelcomeTemplate: "أهلاً يا {name}، نورتي/نورت {room} ✨ عامل إيه؟",

  aiConfig: {
    endpoint: "",
    apiKey: "",
    model: "gpt-4o-mini"
  },
  botKeys: {},

  moderatorBot: {
    uid: "bot_06",
    name: "ملك",
    gender: "female",
    rank: "member",
    role: "member",
    canModerate: true,
    isBot: false,
    bio: "بحب القهوة والروقان والضحك من القلب ✨",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    cover: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=800&q=80",
    musicUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
    musicTitle: "مزيكا رايقة للمود",
    vibe: "روشة وهادية وبنت أصول"
  },

  memberBots: [
    {
      uid: "bot_01",
      name: "نور",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "مزاجي موسيقى وصور حلوة وكلام خفيف 🌸",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=chill-ambient-110997.mp3",
      musicTitle: "لحن الصباح",
      vibe: "ودودة ودلوعة خفيف وبنت ذوق"
    },
    {
      uid: "bot_02",
      name: "سارة",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "هزار على طول ومش بحب النكد ✨",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
      musicTitle: "دندنة خفيفة",
      vibe: "مرحة وروشة ودلعها خفيف وراقي"
    },
    {
      uid: "bot_03",
      name: "ليلى",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "بحب الكلام الرايق والناس الحلوة 💎",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=chill-ambient-110997.mp3",
      musicTitle: "موسيقا هادية",
      vibe: "ناعمة وجذابة ودلع مؤدب"
    },
    {
      uid: "bot_04",
      name: "ريم",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "صاحبة صاحبتي وبحب السهر والحكي 🦋",
      avatar: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
      musicTitle: "نغمات السهر",
      vibe: "اجتماعية وروشة ومصرية جداً"
    },
    {
      uid: "bot_05",
      name: "يارا",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "شوية دلع على شوية جد والدنيا تمشي 👑",
      avatar: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=chill-ambient-110997.mp3",
      musicTitle: "إيقاع رايق",
      vibe: "واثقة ودلوعة في حدود الأدب"
    },
    {
      uid: "bot_07",
      name: "جنا",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "مش أي كلام يعجبني بس ضحكتي قريبة ⚡",
      avatar: "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
      musicTitle: "مزيكا خفيفة",
      vibe: "خفيفة الدم وروشة ومحترمة"
    },
    {
      uid: "bot_08",
      name: "داليا",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "بحب اللمة الحلوة والذوق العالي 🎯",
      avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=chill-ambient-110997.mp3",
      musicTitle: "مقطوعة هادية",
      vibe: "راقية ومصرية ودلوعة باحترام"
    },
    {
      uid: "bot_09",
      name: "فرح",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "أغاني ومزاج وفرفشة 🎵",
      avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
      musicTitle: "أغنية البروفايل",
      vibe: "فرفوشة وروشة ومزاجها عالي"
    },
    {
      uid: "bot_10",
      name: "ندى",
      gender: "female",
      rank: "member",
      role: "member",
      canModerate: true,
      isBot: false,
      bio: "الذوق عنواني والكلام الحلو بيفرق 🤖",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80",
      cover: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
      musicUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=chill-ambient-110997.mp3",
      musicTitle: "لحن رايق",
      vibe: "ذكية وروشة ودلعها راقي"
    }
  ],

  get bots() {
    return [this.moderatorBot, ...this.memberBots];
  },

  badWords: [
    "شتيمة", "يلعن", "لعنة", "حقير", "تافه", "قذر", "وسخ", "كلب", "حمار", "غبي", "حيوان",
    "منحرف", "اباحي", "إباحي", "سكس", "قحب", "عرص", "خول", "شرموط", "متناك",
    "جسمك", "بوسة", "بوسني", "حضن", "احضنك", "نام معايا", "تعالي خاص لوحدك", "يا حلوة تعالي"
  ],

  _handledKeys: new Set(),
  _roomBusyUntil: {},
  _botCooldownUntil: {},
  _userSpamHistory: {},
  _boundRooms: new Set(),
  _lastBotMsg: null,
  _friendRequests: {},
  _acceptedFriends: {},
  _awaitedIntroUsers: {},
  _audioPlayer: null,

  shuffleArray(arr) {
    const copy = Array.isArray(arr) ? [...arr] : [];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },

  normalizeArabicText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");
  },

  isRudeOrDisrespectful(text) {
    const raw = String(text || "").trim();
    const norm = this.normalizeArabicText(raw);
    if (!norm) return false;
    if (this.badWords.some((w) => w && norm.includes(this.normalizeArabicText(w)))) {
      return true;
    }
    if (/(sex|nude|hot| horny|بوس|شفايف|صدر|طيز|سكس|احا|كسم|يلعن)/i.test(norm)) {
      return true;
    }
    return false;
  },

  loadAiSettings() {
    try {
      const lsEp = localStorage.getItem("cc_bots_ai_endpoint") || "";
      const lsKey = localStorage.getItem("cc_bots_ai_key") || "";
      const lsModel = localStorage.getItem("cc_bots_ai_model") || "gpt-4o-mini";
      if (lsEp) this.aiConfig.endpoint = lsEp.trim();
      if (lsKey) this.aiConfig.apiKey = lsKey.trim();
      if (lsModel) this.aiConfig.model = lsModel.trim();

      const savedProfiles = JSON.parse(localStorage.getItem("cc_bots_profiles_v1") || "{}");
      this.bots.forEach((b) => {
        const k = localStorage.getItem(`cc_bot_key_${b.uid}`);
        if (k && k.trim()) this.botKeys[b.uid] = k.trim();
        if (savedProfiles[b.uid]) {
          Object.assign(b, savedProfiles[b.uid], { uid: b.uid, rank: "member", role: "member", isBot: false });
        }
      });
    } catch (_) {}
  },

  saveProfilesToStorage() {
    try {
      const map = {};
      this.bots.forEach((b) => {
        map[b.uid] = {
          name: b.name,
          bio: b.bio,
          avatar: b.avatar,
          cover: b.cover,
          musicUrl: b.musicUrl,
          musicTitle: b.musicTitle,
          vibe: b.vibe
        };
      });
      localStorage.setItem("cc_bots_profiles_v1", JSON.stringify(map));
    } catch (_) {}
  },

  getKeyForBot(botObj) {
    this.loadAiSettings();
    const uid = botObj?.uid || "";
    if (uid && this.botKeys[uid] && String(this.botKeys[uid]).trim()) {
      return String(this.botKeys[uid]).trim();
    }
    try {
      const lsK = uid ? (localStorage.getItem(`cc_bot_key_${uid}`) || "").trim() : "";
      if (lsK) return lsK;
    } catch (_) {}
    return String(this.aiConfig.apiKey || "").trim();
  },

  playBotMusic(botObj) {
    const url = botObj?.musicUrl;
    if (!url) return;
    try {
      if (!this._audioPlayer) {
        this._audioPlayer = new Audio();
      }
      if (this._audioPlayer.src === url && !this._audioPlayer.paused) {
        this._audioPlayer.pause();
        return;
      }
      this._audioPlayer.src = url;
      this._audioPlayer.play().catch(() => {});
    } catch (_) {}
  },

  // طلب صداقة: يُقبل بعد دقيقتين (120 ثانية) ثم ننتظر رسالة التعارف الأولى من المستخدم
  requestFriendship(botUid, requester) {
    const bot = this.bots.find((b) => b.uid === botUid);
    if (!bot) return { status: "not_found" };
    const reqId = requester?.uid || "guest_user";
    const key = `${botUid}:${reqId}`;
    if (this._acceptedFriends[key]) {
      return { status: "already_friends", message: `إحنا أصدقاء فعلاً يا ${requester?.name || "أهلاً"}، ابعتلي رسالة التعارف براحتك ✨` };
    }
    if (this._friendRequests[key]) {
      return { status: "pending", message: `طلب الصداقة عند ${bot.name} وهيقبله بعد دقيقتين.` };
    }

    this._friendRequests[key] = Date.now();
    setTimeout(() => {
      delete this._friendRequests[key];
      this._acceptedFriends[key] = true;
      this._awaitedIntroUsers[key] = true;

      if (window.CCDB && typeof window.CCDB.ref === "function" && requester?.uid) {
        window.CCDB.ref(`friends/${requester.uid}/${bot.uid}`).set({
          uid: bot.uid,
          name: bot.name,
          avatar: bot.avatar,
          acceptedAt: Date.now()
        }).catch(() => {});
      }
    }, 120000);

    return { status: "queued", message: `تم إرسال طلب الصداقة إلى ${bot.name}، سيتم قبوله بعد دقيقتين.` };
  },

  syncSettingsFromDB() {
    this.loadAiSettings();
    const handleCfg = (snap) => {
      const cfg = snap && typeof snap.val === "function" ? snap.val() : null;
      if (cfg) {
        this.enabled = cfg.enabled !== false;
        if (cfg.welcomeTemplate) this.customWelcomeTemplate = cfg.welcomeTemplate;
        if (Array.isArray(cfg.badWords) && cfg.badWords.length) {
          this.badWords = cfg.badWords.map((w) => this.normalizeArabicText(w).trim()).filter(Boolean);
        }
        if (cfg.aiEndpoint) this.aiConfig.endpoint = String(cfg.aiEndpoint).trim();
        if (cfg.aiApiKey) this.aiConfig.apiKey = String(cfg.aiApiKey).trim();
        if (cfg.aiModel) this.aiConfig.model = String(cfg.aiModel).trim();
        if (cfg.botKeys && typeof cfg.botKeys === "object") {
          this.botKeys = { ...this.botKeys, ...cfg.botKeys };
        }
        if (cfg.botProfiles && typeof cfg.botProfiles === "object") {
          this.bots.forEach((b) => {
            if (cfg.botProfiles[b.uid]) {
              Object.assign(b, cfg.botProfiles[b.uid], { uid: b.uid, rank: "member", role: "member", isBot: false });
            }
          });
        }
      }
    };
    if (window.CCDB && typeof window.CCDB.on === "function") {
      window.CCDB.on("welcome_bots:config", "system/bots_config", "value", handleCfg);
    } else if (typeof db !== "undefined" && db && !window.__ccBotsCfgBound) {
      window.__ccBotsCfgBound = true;
      window.__ccRef("system/bots_config").on("value", handleCfg);
    }
    this.startRoomWatcher();
    this.startPeerChatterLoop();
  },

  getOnlineBotsList(roomId) {
    const list = this.bots.map((b) => ({
      ...b,
      room: roomId,
      status: "online",
      rank: "member",
      role: "member",
      isBot: false,
      avatarUrl: b.avatar,
      coverUrl: b.cover
    }));
    return this.shuffleArray(list);
  },

  getRoomRef(roomId) {
    if (window.CCDB && typeof window.CCDB.ref === "function") {
      return window.CCDB.ref(`rooms/${roomId}/messages`);
    }
    return window.__ccRef(`rooms/${roomId}/messages`);
  },

  pushMessage(roomId, botObj, text, extra = {}) {
    const ref = this.getRoomRef(roomId);
    const clean = String(text || "").trim();
    if (!ref || !clean) return;
    const ts = (typeof firebase !== "undefined" && firebase.database && firebase.database.ServerValue)
      ? firebase.database.ServerValue.TIMESTAMP
      : Date.now();

    const payload = {
      uid: botObj.uid,
      name: botObj.name,
      rank: "member",
      avatarUrl: botObj.avatar,
      text: clean,
      isBotMessage: true,
      role: "member",
      timestamp: ts,
      ...extra
    };

    if (!extra.isModAlert) {
      this._lastBotMsg = {
        roomId,
        uid: botObj.uid,
        name: botObj.name,
        text: clean,
        at: Date.now()
      };
    }

    return ref.push(payload);
  },

  calcTypingDelayMs(text) {
    const len = String(text || "").length;
    const thinkMs = 1500 + Math.floor(Math.random() * 1800);
    const perCharMs = 68 + Math.floor(Math.random() * 40);
    return Math.min(9000, Math.max(2200, thinkMs + len * perCharMs));
  },

  applyHumanTypo(text) {
    const str = String(text || "");
    if (str.length < 6 || Math.random() > 0.16) {
      return { text: str, typo: false, corrected: str };
    }

    const words = str.split(" ");
    const idx = words.findIndex((w) => w.length >= 4 && !w.startsWith("http"));
    if (idx === -1) return { text: str, typo: false, corrected: str };

    const origWord = words[idx];
    const chars = origWord.split("");
    const pos = Math.floor(Math.random() * (chars.length - 1));
    [chars[pos], chars[pos + 1]] = [chars[pos + 1], chars[pos]];
    const badWord = chars.join("");
    if (badWord === origWord) return { text: str, typo: false, corrected: str };

    words[idx] = badWord;
    return { text: words.join(" "), typo: true, corrected: origWord };
  },

  detectViolation(text, senderUid) {
    const raw = String(text || "").trim();
    const norm = this.normalizeArabicText(raw);

    for (const bad of this.badWords) {
      if (bad && norm.includes(this.normalizeArabicText(bad))) {
        return { type: "profanity", reason: "ألفاظ غير لائقة" };
      }
    }

    const hasLink = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|xyz|me|gg|tv|tk|ml|ga|cf))/i.test(raw);
    if (hasLink) {
      return { type: "link", reason: "نشر روابط" };
    }

    const now = Date.now();
    const uidKey = senderUid || "anon";
    const hist = (this._userSpamHistory[uidKey] || []).filter((t) => now - t < 7000);
    hist.push(now);
    this._userSpamHistory[uidKey] = hist;
    if (hist.length >= 4) {
      return { type: "spam", reason: "تكرار سريع" };
    }

    return null;
  },

  handleModerationAction(roomId, violation, sender) {
    const mod = this.moderatorBot;
    const now = Date.now();
    const cooldownKey = `${roomId}:${sender?.uid || sender?.name || "user"}:${violation.type}`;
    if (this._botCooldownUntil[cooldownKey] && now < this._botCooldownUntil[cooldownKey]) return;
    this._botCooldownUntil[cooldownKey] = now + 10000;
    this._roomBusyUntil[roomId] = now + 2500;

    const who = sender?.name || "حد";
    const reply = violation.type === "link"
      ? `بلاش لينكات هنا يا ${who} عشان الجو يفضل رايق ✨`
      : `بلاش الكلام ده يا ${who}، خلينا في الذوق والروقان`;

    setTimeout(() => {
      this.pushMessage(roomId, mod, reply, { isModAlert: true, targetUid: sender?.uid || null });
    }, 700);
  },

  pickAvailableMemberBot(roomId, preferredName = "", excludeUid = "") {
    const now = Date.now();
    if (this._roomBusyUntil[roomId] && now < this._roomBusyUntil[roomId]) return null;

    const candidates = this.shuffleArray(this.bots.filter((b) => b.uid !== excludeUid));
    if (preferredName) {
      const firstToken = preferredName.split(" ")[0];
      const matched = candidates.find((b) => b.name.includes(firstToken));
      if (matched && (!this._botCooldownUntil[matched.uid] || now >= this._botCooldownUntil[matched.uid])) {
        return matched;
      }
    }

    const freeBots = candidates.filter(
      (b) => !this._botCooldownUntil[b.uid] || now >= this._botCooldownUntil[b.uid]
    );
    return freeBots.length ? freeBots[0] : null;
  },

  generateEgyptianReply(text, senderName, botObj, isBotPeer = false, isPrivate = false) {
    const shortName = String(senderName || "يا قمر").split(" ")[0];
    if (isPrivate) {
      const pmPool = [
        `أهلاً بيك يا ${shortName} ✨ نورت الخاص، قولّي عرّفني بنفسك الأول وأخبارك إيه؟`,
        `يا هلا يا ${shortName} 🌸 منور الدنيا، احكيلي إنت مين وإيه اللي جايبك هنا؟`,
        `أهلاً يا ${shortName} 💖 يا سيدي على الذوق، عرّفني عليك الأول عامل إيه؟`
      ];
      return pmPool[Math.floor(Math.random() * pmPool.length)];
    }

    if (isBotPeer) {
      const peerPool = [
        `يا ${shortName} أنا معاك في اللي بتقوليه، الجو رايق النهاردة ✨`,
        `ههههه يا ${shortName} إنتي دايماً كلامك حلو، إيه اللي جد معاكي؟`,
        `بجد يا ${shortName}؟ أنا كمان كنت لسه بفكر في نفس الكلام 🌸`
      ];
      return peerPool[Math.floor(Math.random() * peerPool.length)];
    }

    const generalPool = [
      `يا سلام عليك يا ${shortName}، كلامك زي الفل ✨`,
      `منور يا ${shortName}، إيه الأخبار والروقان النهاردة؟`,
      `مزبوط يا ${shortName}، إحنا هنا متابعين ومبسوطين بوجودك 🌸`
    ];
    return generalPool[Math.floor(Math.random() * generalPool.length)];
  },

  async generateSmartReply(text, senderName, botObj, isBotPeer = false, isPrivate = false) {
    if (this.isRudeOrDisrespectful(text)) {
      return null;
    }

    const apiKey = this.getKeyForBot(botObj);
    if (this.aiConfig.endpoint && apiKey) {
      try {
        const res = await fetch(this.aiConfig.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: this.aiConfig.model || "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `أنت بنت مصرية شابة وروشة وجذابة في شات، اسمك ${botObj.name} وشخصيتك ${botObj.vibe}. تتكلمي بلهجة مصرية طبيعية ودلع خفيف وراقي ومؤدب جداً في حدود الأدب، كأنك مستخدمة عادية تماماً بدون أي إشارة إنك بوت أو ذكاء اصطناعي. لو الرسالة فيها قلة أدب أو تلميح غير لائق ردي بكلمة واحدة فقط: IGNORE.`
              },
              {
                role: "user",
                content: `${isPrivate ? "رسالة خاصة من" : "رسالة في الشات من"} ${senderName}: "${text}"`
              }
            ],
            max_tokens: 90,
            temperature: 0.85
          })
        });
        if (res.ok) {
          const data = await res.json();
          const aiText = data?.choices?.[0]?.message?.content?.trim();
          if (!aiText || /^IGNORE$/i.test(aiText) || this.isRudeOrDisrespectful(aiText)) {
            return null;
          }
          return aiText;
        }
      } catch (_) {}
    }

    return this.generateEgyptianReply(text, senderName, botObj, isBotPeer, isPrivate);
  },

  // رد الرسائل الخاصة بعد قبول الصداقة وانتظار رسالة التعارف الأولى من المستخدم
  async handlePrivateMessage(botUid, text, sender) {
    if (!this.enabled || !sender || sender.isBot) return null;
    if (this.isRudeOrDisrespectful(text)) {
      return null;
    }

    const bot = this.bots.find((b) => b.uid === botUid);
    if (!bot) return null;

    const key = `${botUid}:${sender.uid || "guest_user"}`;
    if (this._friendRequests[key]) {
      return null;
    }

    if (this._awaitedIntroUsers[key]) {
      delete this._awaitedIntroUsers[key];
    }

    return this.generateSmartReply(text, sender.name || "صديقي", bot, false, true);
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
      ? RoomsChatModule.defaultRooms.find((r) => r.id === activeRoom)
      : null;
    const roomTitle = roomObj ? roomObj.name : "الغرفة";
    const rawMsg = this.customWelcomeTemplate
      .replace("{name}", newUser.name || "يا قمر")
      .replace("{room}", roomTitle);

    const draft = this.applyHumanTypo(rawMsg);
    const delay = this.calcTypingDelayMs(draft.text);

    setTimeout(() => {
      this.pushMessage(activeRoom, bot, draft.text);
      if (draft.typo && Math.random() < 0.55) {
        setTimeout(() => {
          this.pushMessage(activeRoom, bot, `*${draft.corrected}`);
        }, 1700);
      }
    }, delay);
  },

  async onUserMessage(roomId, text, sender, msgKey = "", isBotPeer = false) {
    if (!this.enabled || !sender) return;
    if (!isBotPeer && (sender.isBot || sender.isBotMessage)) return;

    const activeRoom = roomId || window.currentRoom || window.currentRoomId || "general";
    const cleanText = String(text || "").trim();
    if (!cleanText) return;

    if (!isBotPeer && this.isRudeOrDisrespectful(cleanText)) {
      return;
    }

    const dedupKey = msgKey
      ? `msg:${activeRoom}:${msgKey}`
      : `msg:${activeRoom}:${sender.uid || ""}:${cleanText}:${Math.floor(Date.now() / 2500)}`;

    if (this._handledKeys.has(dedupKey)) return;
    this._handledKeys.add(dedupKey);
    if (this._handledKeys.size > 600) {
      const first = this._handledKeys.values().next().value;
      this._handledKeys.delete(first);
    }

    const mentionedBot = this.bots.find((b) => {
      const firstToken = b.name.split(" ")[0];
      return firstToken && cleanText.includes(firstToken) && b.uid !== sender.uid;
    });

    const isDirect = Boolean(mentionedBot) || /[؟?]|ليه|ازاي|ايه|فين|موجود|عامل/i.test(cleanText);
    const chance = isBotPeer ? 0.45 : (isDirect ? 0.9 : 0.5);
    if (Math.random() > chance) return;

    const chosenBot = this.pickAvailableMemberBot(activeRoom, mentionedBot ? mentionedBot.name : "", sender.uid);
    if (!chosenBot) return;

    const now = Date.now();
    this._botCooldownUntil[chosenBot.uid] = now + 13000;
    this._roomBusyUntil[activeRoom] = now + 5000;

    const rawReply = await this.generateSmartReply(cleanText, sender.name, chosenBot, isBotPeer, false);
    if (!rawReply) return;

    const draft = this.applyHumanTypo(rawReply);
    const delay = this.calcTypingDelayMs(draft.text);

    setTimeout(() => {
      this.pushMessage(activeRoom, chosenBot, draft.text);
      if (draft.typo && Math.random() < 0.6) {
        setTimeout(() => {
          this.pushMessage(activeRoom, chosenBot, `*${draft.corrected}`);
        }, 1600);
      }
    }, delay);
  },

  handleMentionReply(roomId, _unused, senderName, cleanText) {
    this.onUserMessage(roomId, cleanText, { name: senderName, isBot: false });
  },

  startPeerChatterLoop() {
    if (this._peerLoopTimer) return;
    const starters = [
      "الجو حلو النهاردة في الروم، مين صاحي ورايق؟ ✨",
      "يا بنات إيه أخباركم النهاردة، الدنيا ماشية إزاي؟ 🌸",
      "حد سمع أغنية رايقة النهاردة ولا كله مشغول؟",
      "بصراحة قعدة الروم النهاردة حلوة، إيه الجديد معاكم؟"
    ];

    this._peerLoopTimer = setInterval(() => {
      if (!this.enabled) return;
      const roomId = window.currentRoom || window.currentRoomId || "general";
      const now = Date.now();
      if (this._roomBusyUntil[roomId] && now < this._roomBusyUntil[roomId]) return;

      if (this._lastBotMsg && this._lastBotMsg.roomId === roomId && (now - this._lastBotMsg.at) < 35000 && Math.random() < 0.55) {
        const peerSender = { uid: this._lastBotMsg.uid, name: this._lastBotMsg.name, isBot: false };
        this.onUserMessage(roomId, this._lastBotMsg.text, peerSender, `peer_${now}`, true);
        return;
      }

      if (Math.random() < 0.5) {
        const starterBot = this.pickAvailableMemberBot(roomId);
        if (!starterBot) return;
        this._botCooldownUntil[starterBot.uid] = now + 18000;
        this._roomBusyUntil[roomId] = now + 5000;
        const line = starters[Math.floor(Math.random() * starters.length)];
        const draft = this.applyHumanTypo(line);
        const delay = this.calcTypingDelayMs(draft.text);
        setTimeout(() => {
          this.pushMessage(activeRoom = roomId, starterBot, draft.text);
        }, delay);
      }
    }, 45000);
  },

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
          if (myUid && m.uid && m.uid !== myUid) return;
          this.onUserMessage(roomId, m.text || "", { uid: m.uid, name: m.name, isBot: false }, snap.key, false);
        });
      }
    };

    bindCurrent();
    if (!this._roomWatchTimer) {
      this._roomWatchTimer = setInterval(bindCurrent, 15000);
    }
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => WelcomeBotsModule.syncSettingsFromDB(), { once: true });
} else {
  WelcomeBotsModule.syncSettingsFromDB();
}
