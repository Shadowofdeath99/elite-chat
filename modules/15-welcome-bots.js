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
 * - 9 بوتات أعضاء يتكلمون مع بعضهم ومع الأعضاء باللهجة المصرية الطبيعية،
 *   مع دعم ربط نماذج الذكاء الاصطناعي بدون برمجة وزمن كتابة حقيقي وأخطاء بسيطة ومنع للتداخل.
 */

  const FEMALE_EGYPTIAN_BOTS = [
    { uid: "bot_nour", name: "نور 🌸", gender: "female", age: 33, governorate: "الإسكندرية", keySlot: 1, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_nour&gender=female", vibe: "راقية وهادية — 33 سنة من الإسكندرية" },
    { uid: "bot_sara", name: "سارة ✨", gender: "female", age: 18, governorate: "القاهرة", keySlot: 2, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_sara&gender=female", vibe: "مرحة وخفيفة الظل — 18 سنة من القاهرة" },
    { uid: "bot_layla", name: "ليلى 💎", gender: "female", age: 29, governorate: "الغردقة", keySlot: 3, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_layla&gender=female", vibe: "ذكية وصريحة — 29 سنة من الغردقة" },
    { uid: "bot_reem", name: "ريم 🦋", gender: "female", age: 20, governorate: "الجيزة", keySlot: 4, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_reem&gender=female", vibe: "لطيفة وعاطفية — 20 سنة من الجيزة" },
    { uid: "bot_malak", name: "ملك 👑", gender: "female", age: 24, governorate: "الإسكندرية", keySlot: 5, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_malak&gender=female", vibe: "واثقة وقيادية — 24 سنة من الإسكندرية" },
    { uid: "bot_salma", name: "سلمى 🌷", gender: "female", age: 23, governorate: "القاهرة", keySlot: 6, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_salma&gender=female", vibe: "اجتماعية وبشوشة — 23 سنة من القاهرة" },
    { uid: "bot_jana", name: "جنى 🌙", gender: "female", age: 21, governorate: "الغردقة", keySlot: 7, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_jana&gender=female", vibe: "حيوية وعفوية — 21 سنة من الغردقة" },
    { uid: "bot_farida", name: "فريدة 🦢", gender: "female", age: 34, governorate: "الجيزة", keySlot: 8, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_farida&gender=female", vibe: "أنيقة وذوق — 34 سنة من الجيزة" },
    { uid: "bot_mariam", name: "مريم 🕊️", gender: "female", age: 35, governorate: "الإسكندرية", keySlot: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_mariam&gender=female", vibe: "دافئة ومستمعه جيدة — 35 سنة من الإسكندرية" },
    { uid: "bot_habiba", name: "حبيبة ☀️", gender: "female", age: 24, governorate: "القاهرة", keySlot: 10, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=bot_habiba&gender=female", vibe: "متفائلة ومبهجة — 24 سنة من القاهرة" }
  ];

  const EGYPT_ALLOWED_GOVS = ["الإسكندرية", "القاهرة", "الغردقة", "الجيزة"];

  function normalizeBotPersona(bot, idx = 0) {
    const fallback = FEMALE_EGYPTIAN_BOTS[idx % FEMALE_EGYPTIAN_BOTS.length];
    const age = (typeof bot.age === "number" && bot.age >= 18 && bot.age <= 35) ? bot.age : fallback.age;
    const gov = EGYPT_ALLOWED_GOVS.includes(bot.governate || bot.governorate) ? (bot.governate || bot.governorate) : fallback.governorate;
    return {
      ...fallback,
      ...bot,
      uid: bot.uid || fallback.uid,
      name: bot.name || fallback.name,
      gender: "female",
      age,
      governorate: gov,
      vibe: `${fallback.vibe}`
    };
  }

  // منظومة 15 مفتاح API: 10 أساسية (1..10) + 5 احتياطية (11..15) مع قفل حجز لمنع استخدام مفتاح واحد لبوتين في نفس الوقت
  window.BotApiKeyManager = window.BotApiKeyManager || {
    totalKeys: 15,
    reserveStartIndex: 11,
    keysPool: Array.from({ length: 15 }, (_, i) => ({
      slot: i + 1,
      id: `key_${String(i + 1).padStart(2, "0")}`,
      role: i < 10 ? "primary" : "reserve",
      apiKey: "",
      model: "",
      endpoint: "",
      lockedBy: null,
      lockedAt: 0,
      leaseMs: 45000
    })),
    loadFromStorage() {
      try {
        const raw = localStorage.getItem("cc_bots_15_keys_pool_v1");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length === 15) {
            this.keysPool = this.keysPool.map((item, idx) => ({
              ...item,
              apiKey: String(parsed[idx]?.apiKey || "").trim(),
              model: String(parsed[idx]?.model || "").trim(),
              endpoint: String(parsed[idx]?.endpoint || "").trim()
            }));
          }
        }
      } catch (_) {}
    },
    saveToStorage() {
      try {
        const minimal = this.keysPool.map(k => ({
          slot: k.slot,
          id: k.id,
          apiKey: k.apiKey || "",
          model: k.model || "",
          endpoint: k.endpoint || ""
        }));
        localStorage.setItem("cc_bots_15_keys_pool_v1", JSON.stringify(minimal));
      } catch (_) {}
    },
    setSlotConfig(slot, cfg = {}) {
      const s = Number(slot);
      if (s < 1 || s > 15) return;
      const item = this.keysPool[s - 1];
      if (typeof cfg.apiKey === "string") item.apiKey = cfg.apiKey.trim();
      if (typeof cfg.model === "string") item.model = cfg.model.trim();
      if (typeof cfg.endpoint === "string") item.endpoint = cfg.endpoint.trim();
      this.saveToStorage();
    },
    releaseExpiredLocks() {
      const now = Date.now();
      this.keysPool.forEach(k => {
        if (k.lockedBy && now - (k.lockedAt || 0) > (k.leaseMs || 45000)) {
          k.lockedBy = null;
          k.lockedAt = 0;
        }
      });
    },
    isKeyInUseByOtherBot(slot, botUid) {
      this.releaseExpiredLocks();
      const k = this.keysPool[slot - 1];
      return !!(k && k.lockedBy && k.lockedBy !== botUid);
    },
    acquireKeyForBot(botUid, botIndex = 0, forceReserve = false) {
      this.releaseExpiredLocks();
      const primarySlot = (botIndex % 10) + 1;
      const primaryKey = this.keysPool[primarySlot - 1];
      if (!forceReserve && primaryKey && primaryKey.apiKey && !this.isKeyInUseByOtherBot(primarySlot, botUid)) {
        primaryKey.lockedBy = botUid;
        primaryKey.lockedAt = Date.now();
        return { ...primaryKey };
      }
      // استلاف بالتوازي من المفاتيح الاحتياطية (11 إلى 15) غير المحجوزة
      for (let s = 11; s <= 15; s++) {
        const resKey = this.keysPool[s - 1];
        if (resKey && resKey.apiKey && !this.isKeyInUseByOtherBot(s, botUid)) {
          resKey.lockedBy = botUid;
          resKey.lockedAt = Date.now();
          return { ...resKey };
        }
      }
      return null;
    },
    releaseKeyForBot(botUid) {
      this.keysPool.forEach(k => {
        if (k.lockedBy === botUid) {
          k.lockedBy = null;
          k.lockedAt = 0;
        }
      });
    }
  };
  window.BotApiKeyManager.loadFromStorage();


  function detectApiTarget(apiKey, rawEndpoint, rawModel) {
    const key = String(apiKey || "").trim();
    const ep = String(rawEndpoint || "").trim();
    const mod = String(rawModel || "").trim();

    if (key.startsWith("AQ.")) {
      const m = mod && !mod.startsWith("gpt-") ? mod : "gemini-2.0-flash";
      return {
        provider: "gemini_aq",
        endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,
        model: m,
        apiKey: key
      };
    }
    if (ep) {
      return { provider: "custom", endpoint: ep, model: mod || "gpt-4o-mini", apiKey: key };
    }
    if (key.startsWith("AIza")) {
      const m = mod && !mod.startsWith("gpt-") ? mod : "gemini-2.0-flash";
      return {
        provider: "gemini",
        endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(key)}`,
        model: m,
        apiKey: key
      };
    }
    if (key.startsWith("gsk_")) {
      const deprecatedGroq = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "gpt-4o-mini"];
      const validMod = (!mod || deprecatedGroq.includes(mod)) ? "openai/gpt-oss-120b" : mod;
      const cleanMod = (!mod || mod === "openai/gpt-oss-120b" || mod === "openai/gpt-oss-120b" || mod === "gpt-4o-mini")
        ? "openai/gpt-oss-120b"
        : mod;
      return {
        provider: "openai_compat",
        endpoint: "https://api.groq.com/openai/v1/chat/completions",
        model: validMod,
        apiKey: key
      };
    }
    if (key.startsWith("sk-or-")) {
      return {
        provider: "openai_compat",
        endpoint: "https://openrouter.ai/api/v1/chat/completions",
        model: mod || "openai/gpt-4o-mini",
        apiKey: key
      };
    }
    return {
      provider: "openai_compat",
      endpoint: "https://api.openai.com/v1/chat/completions",
      model: mod || "gpt-4o-mini",
      apiKey: key
    };
  }

  async function callAiWithTarget(target, systemPrompt, userPrompt, maxTokens = 70) {
    if (!target || !target.apiKey || !target.endpoint) return null;
    if (target.provider === "gemini" || target.provider === "gemini_aq") {
      const payload = JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { maxOutputTokens: maxTokens, temperature: 0.85 }
      });

      const headerVariants = target.provider === "gemini_aq"
        ? [
            { "Content-Type": "application/json", "x-goog-api-key": target.apiKey },
            { "Content-Type": "application/json", "Authorization": `Bearer ${target.apiKey}` }
          ]
        : [{ "Content-Type": "application/json" }];

      let lastErr = null;
      for (const hdrs of headerVariants) {
        const res = await fetch(target.endpoint, {
          method: "POST",
          headers: hdrs,
          body: payload
        });
        if (res.ok) {
          const data = await res.json();
          return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
        }
        const errBody = await res.text().catch(() => "");
        const hint = (res.status === 401 && target.provider === "gemini_aq")
          ? " (مفاتيح AQ. مرفوضة من Gemini API كـ API Key مباشر؛ استخدم مفتاح AIza... أو gsk_... أو sk-...)"
          : "";
        lastErr = new Error(`Gemini HTTP ${res.status}${hint}: ${errBody.slice(0, 140)}`);
      }
      throw lastErr || new Error("Gemini request failed");
    }

    const res = await fetch(target.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${target.apiKey}`
      },
      body: JSON.stringify({
        model: target.model || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: maxTokens,
        temperature: 0.85
      })
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`AI HTTP ${res.status}: ${errBody.slice(0, 140)}`);
    }
    const data = await res.json();

function sanitizeEgyptianBotReply(rawText, fallbackText, speakerName) {
    const sender = String(speakerName || "").replace(/يا\s*اسمك|اسمك/g, "").trim();
    const emergencyFallback = String(fallbackText || "أهلاً يا باشا، منور الدنيا، إيه الأخبار؟")
      .replace(/يا\s*اسمك/g, sender ? `يا ${sender}` : "")
      .replace(/اسمك/g, sender || "")
      .replace(/\s{2,}/g, " ")
      .trim();

    if (!rawText || typeof rawText !== "string") return emergencyFallback;
    let s = rawText.replace(/\r/g, "").trim();

    const leakPatterns = [
      /we need to/i, /the system/i, /developer message/i, /you are chatgpt/i,
      /respond in/i, /your name is/i, /personality:/i, /user says:/i,
      /so answer:/i, /assistant:/i, /reasoning/i, /the user wants/i,
      /must follow/i, /friendly chat between/i, /let's reply/i, /the user asks/i
    ];
    if (leakPatterns.some((re) => re.test(s))) {
      return emergencyFallback;
    }

    s = s.replace(/^[""«'\s]+|[""»'\s]+$/g, "").trim();
    s = s.replace(/^(الرد|الإجابة|الرد المقترح|الجواب|نور|ليلى|سارة|ملك|ريم)\s*[:：-]\s*/i, "").trim();

    const lines = s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const arabicLine = lines.reverse().find((line) => {
      if (leakPatterns.some((re) => re.test(line))) return false;
      const arCount = (line.match(/[\u0600-\u06FF]/g) || []).length;
      const latCount = (line.match(/[A-Za-z]/g) || []).length;
      return arCount >= 2 && latCount === 0;
    });

    if (!arabicLine) return emergencyFallback;

    const finalReply = arabicLine
      .replace(/[""«»]/g, "")
      .replace(/يا\s*اسمك/g, sender ? `يا ${sender}` : "")
      .replace(/اسمك/g, sender || "")
      .replace(/\s{2,}/g, " ")
      .trim();

    if (!finalReply || finalReply.length < 2) return emergencyFallback;
    return finalReply.slice(0, 140);
  }

    const msg = data?.choices?.[0]?.message || {};
    const safeFallback = buildAnalyzedFallbackReply(userPrompt, systemPrompt);
    const direct = (typeof msg.content === "string" ? msg.content : "").trim();
    if (direct) {
      return sanitizeEgyptianBotReply(direct, safeFallback, userPrompt);
    }
    const reasonText = (typeof msg.reasoning_content === "string" ? msg.reasoning_content : (typeof msg.reasoning === "string" ? msg.reasoning : "")).trim();
    if (!reasonText) return safeFallback;
    const quoted = reasonText.match(/[""«]([^\u0000-\u007F]{3,140})[""»]/);
    if (quoted && quoted[1]) {
      return sanitizeEgyptianBotReply(quoted[1], safeFallback);
    }
    return sanitizeEgyptianBotReply(reasonText, safeFallback, userPrompt);
  }

  function analyzeMessageIntent(rawText) {
    const text = String(rawText || "").trim();
    const lower = text.toLowerCase();
    const isGreeting = /^(هاي|hi|hello|hey|السلام عليكم|سلام عليكم|اهلا|أهلا|هلا|مرحبا|ازيك|إزيك|عامل ايه|عامين ايه|اخبارك|أخبارك|صباح|مساء)/i.test(text);
    const isMusic = /(اغنية|أغنية|مزيكا|اغاني|أغاني|مطرب|عمرو دياب|عمر الدياب|شيرين|فيروز|تامر|محمد)/i.test(text);
    const isPresence = /(موجود|حد هنا|فين الناس|مافيش حد|مفيش حد|نايمين|فاضية)/i.test(text);
    const isQuestion = /[؟?]|(ايه|إيه|ليه|ازاي|إزاي|مين|فين|كام|متى|هل|احدث|أحدث|رأيك|ايه رايك)/.test(text);

    let intent = "chat";
    if (isMusic) intent = "music";
    else if (isGreeting) intent = "greeting";
    else if (isPresence) intent = "presence";
    else if (isQuestion) intent = "question";

    const cleanWords = text
      .replace(/[^؀-ۿa-zA-Z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(w => w.length >= 2);

    return {
      intent,
      text,
      lower,
      keywords: cleanWords.slice(0, 6)
    };
  }

  function buildAnalyzedFallbackReply() {
    const basic = [
      "أهلاً يا باشا، إيه الأخبار؟",
      "أهلاً يا باشا، إيه الأخبار؟",
      "يا هلا بيك، عامل إيه؟",
      "حاضر، قوللي."
    ];
    return basic[Math.floor(Math.random() * basic.length)];
  }

const WelcomeBotsModule = {
  enabled: true,
  egyptianMode: true,
  customWelcomeTemplate: "أهلاً يا {name}، نورت {room} 🌸 عامل إيه؟",

  // إعدادات ربط نموذج ذكاء اصطناعي بدون برمجة (يمكن ضبطها من localStorage أو system/bots_config)
  aiConfig: {
    endpoint: "",
    apiKey: "",
    model: "gpt-4o-mini"
  },
  botKeys: {},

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

  memberBots: [
    { uid: "bot_01", name: "نور 🌸", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "ودودة وهادية", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Noor" },
    { uid: "bot_02", name: "سارة ✨", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "مرحة وخفيفة الدم", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Sara" },
    { uid: "bot_03", name: "ليلى 💎", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "ذكية وراقية", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Layla" },
    { uid: "bot_04", name: "ريم 🦋", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "اجتماعية وبتحب الهزار", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Reem" },
    { uid: "bot_05", name: "ملك 👑", gender: "female", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "واثقة وصريحة", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Malak" },
    { uid: "bot_07", name: "طارق ⚡", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "سريع البديهة ومباشر", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Tarek" },
    { uid: "bot_08", name: "عمر 🎯", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "رايق وبيحب النقاش", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Omar" },
    { uid: "bot_09", name: "زياد 🎵", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "ذواق موسيقى ومزاججي", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Ziad" },
    { uid: "bot_10", name: "آدم 🤖", gender: "male", rank: "smart_admin", role: "member_admin_bot", canModerate: true, vibe: "عملي وبيحب التكنولوجيا", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Adam" }
  ],

  get bots() {
    return FEMALE_EGYPTIAN_BOTS.map((b, i) => normalizeBotPersona(b, i));
  },

  badWords: [
    "شتيمة", "يلعن", "لعنة", "حقير", "تافه", "قذر", "وسخ", "كلب", "حمار", "غبي", "حيوان",
    "منحرف", "اباحي", "إباحي", "سكس", "قحب", "عرص", "خول", "شرموط", "متناك"
  ],

  _handledKeys: new Set(),
  _roomBusyUntil: {},
  _botCooldownUntil: {},
  _userSpamHistory: {},
  _boundRooms: new Set(),
  _lastBotMsg: null,

  normalizeArabicText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");
  },

  loadAiSettings() {
    try {
      const lsEp = localStorage.getItem("cc_bots_ai_endpoint") || "";
      const lsKey = localStorage.getItem("cc_bots_ai_key") || "";
      const lsModel = localStorage.getItem("cc_bots_ai_model") || "gpt-4o-mini";
      if (lsEp) this.aiConfig.endpoint = lsEp.trim();
      if (lsKey) this.aiConfig.apiKey = lsKey.trim();
      if (lsModel) this.aiConfig.model = lsModel.trim();

      this.bots.forEach((b) => {
        const k = localStorage.getItem(`cc_bot_key_${b.uid}`);
        if (k && k.trim()) {
          this.botKeys[b.uid] = k.trim();
        }
      });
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

  syncSettingsFromDB() {
    this.loadAiSettings();
    const handleCfg = (snap) => {
      const cfg = snap && typeof snap.val === "function" ? snap.val() : null;
      if (cfg) {
        this.enabled = cfg.enabled !== false;
        if (cfg.welcomeTemplate) this.customWelcomeTemplate = cfg.welcomeTemplate;
        if (Array.isArray(cfg.badWords) && cfg.badWords.length) {
          this.badWords = cfg.badWords.map(w => this.normalizeArabicText(w).trim()).filter(Boolean);
        }
        if (cfg.aiEndpoint) this.aiConfig.endpoint = String(cfg.aiEndpoint).trim();
        if (cfg.aiApiKey) this.aiConfig.apiKey = String(cfg.aiApiKey).trim();
        if (cfg.aiModel) this.aiConfig.model = String(cfg.aiModel).trim();
        if (typeof cfg.botToBotEnabled === "boolean") this.botToBotEnabled = cfg.botToBotEnabled;
        if (typeof cfg.roomReplyEnabled === "boolean") this.roomReplyEnabled = cfg.roomReplyEnabled;
        if (cfg.botConfigs && typeof cfg.botConfigs === "object") {
          this.botConfigs = { ...(this.botConfigs || {}), ...cfg.botConfigs };
          Object.entries(cfg.botConfigs).forEach(([uid, c]) => {
            if (c && typeof this.setBotFreeApiKey === "function") {
              this.setBotFreeApiKey(uid, c);
            }
          });
        }
        if (cfg.botKeys && typeof cfg.botKeys === "object") {
          this.botKeys = { ...this.botKeys, ...cfg.botKeys };
        }
      }
    };
    if (window.CCDB && typeof window.CCDB.on === "function") {
      window.CCDB.on("welcome_bots:config", "system/bots_config", "value", handleCfg);
    } else if (typeof db !== "undefined" && db) {
      window.__ccRef("system/bots_config").on("value", handleCfg);
    }
    this.startRoomWatcher();
    this.startPeerChatterLoop();
  },

  getOnlineBotsList(roomId) {
    return [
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
        bio: `عضو في الروم (${b.vibe}) يتكلم بالمصري الطبيعي.`
      }))
    ];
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
      rank: botObj.rank || "smart_admin",
      avatarUrl: botObj.avatar,
      text: clean,
      isBotMessage: true,
      role: botObj.role || "member_admin_bot",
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
    const thinkMs = 1500 + Math.floor(Math.random() * 1900);
    const perCharMs = 68 + Math.floor(Math.random() * 42);
    return Math.min(9500, Math.max(2300, thinkMs + len * perCharMs));
  },

  applyHumanTypo(text) {
    const str = String(text || "");
    if (str.length < 6 || Math.random() > 0.17) {
      return { text: str, typo: false, corrected: str };
    }

    const words = str.split(" ");
    const idx = words.findIndex(w => w.length >= 4 && !w.startsWith("http"));
    if (idx === -1) return { text: str, typo: false, corrected: str };

    const origWord = words[idx];
    let badWord = origWord;

    const mode = Math.floor(Math.random() * 3);
    if (mode === 0 && origWord.length >= 4) {
      const pos = Math.floor(Math.random() * (origWord.length - 1));
      const arr = origWord.split("");
      [arr[pos], arr[pos + 1]] = [arr[pos + 1], arr[pos]];
      badWord = arr.join("");
    } else if (mode === 1) {
      const pos = 1 + Math.floor(Math.random() * (origWord.length - 2));
      badWord = origWord.slice(0, pos) + origWord.slice(pos + 1);
    } else {
      badWord = origWord.replace("ة", "ه").replace("أ", "ا").replace("إ", "ا");
    }

    if (badWord === origWord) return { text: str, typo: false, corrected: str };
    words[idx] = badWord;
    return { text: words.join(" "), typo: true, corrected: origWord };
  },

  detectViolation(text, senderUid) {
    const raw = String(text || "").trim();
    const norm = this.normalizeArabicText(raw);

    for (const bad of this.badWords) {
      if (bad && norm.includes(bad)) {
        return { type: "profanity", reason: "استخدام ألفاظ غير لائقة" };
      }
    }

    const hasLink = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|xyz|me|gg|tv|tk|ml|ga|cf))/i.test(raw);
    if (hasLink) {
      return { type: "link", reason: "نشر روابط داخل الدردشة" };
    }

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

  handleModerationAction(roomId, violation, sender) {
    const mod = this.moderatorBot;
    const now = Date.now();
    const cooldownKey = `${roomId}:${sender?.uid || sender?.name || "user"}:${violation.type}`;
    if (this._botCooldownUntil[cooldownKey] && now < this._botCooldownUntil[cooldownKey]) return;
    this._botCooldownUntil[cooldownKey] = now + 10000;
    this._roomBusyUntil[roomId] = now + 2500;

    const who = sender?.name || "عضو";
    let reply = `⚠️ تنبيه إداري لـ «${who}»: بلاش الكلمات دي عشان نحافظ على جو الروم.`;
    if (violation.type === "link") {
      reply = `🛡️ «${who}» نشر اللينكات هنا ممنوع يا غالي حفاظاً على أمان الأعضاء.`;
    } else if (violation.type === "spam") {
      reply = `🛡️ «${who}» بلاش تكرار سريع ورا بعض عشان متاخدش كتم أو طرد مؤقت.`;
    } else if (violation.type === "profanity") {
      reply = `🛡️ تحذير من النظام لـ «${who}»: الألفاظ المخلة مرفوضة تماماً في الروم.`;
    }

    setTimeout(() => {
      this.pushMessage(roomId, mod, reply, { isModAlert: true, targetUid: sender?.uid || null });
    }, 650);
  },

  pickAvailableMemberBot(roomId, preferredName = "", excludeUid = "") {
    const now = Date.now();
    if (this._roomBusyUntil[roomId] && now < this._roomBusyUntil[roomId]) return null;

    const candidates = this.memberBots.filter(b => b.uid !== excludeUid);
    if (preferredName) {
      const firstToken = preferredName.split(" ")[0];
      const matched = candidates.find(b => b.name.includes(firstToken));
      if (matched && (!this._botCooldownUntil[matched.uid] || now >= this._botCooldownUntil[matched.uid])) {
        return matched;
      }
    }

    const freeBots = candidates.filter(
      b => !this._botCooldownUntil[b.uid] || now >= this._botCooldownUntil[b.uid]
    );
    if (!freeBots.length) return null;
    return freeBots[Math.floor(Math.random() * freeBots.length)];
  },

  generateEgyptianReply(text, senderName, botObj, isBotPeer = false) {
    const t = String(text || "").trim();
    const shortName = String(senderName || "يا صاحبي").split(" ")[0];
    const persona = botObj?.vibe || "طبيعي";

    if (/السلام|هاي|هلا|اهلا|أهلا|مرحبا|صباح|مساء|ازيك|عامل ايه|اخبارك/i.test(t)) {
      const pool = [
        `أهلاً بيك يا ${shortName}، نورت الدنيا، عامل إيه النهاردة؟`,
        `يا هلا يا ${shortName}، تمام الحمد لله، إنت أخبارك إيه؟`,
        `منور يا ${shortName}، الجو رايق هنا، تحكي إيه؟`
      ];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    if (/[؟?]|ليه|ازاي|ايه رايك|رأيك|فين|موجود|حد هنا|بجد/i.test(t)) {
      const pool = [
        `بصراحة يا ${shortName} الموضوع محتاج قعدة، إنت شايف إيه؟`,
        `والله يا ${shortName} أنا شايف إن الكلام ده منطقي جداً بس حسب الموقف`,
        `اسألني أنا يا ${shortName}، الدنيا ماشية حلو والروم شغال تمام`
      ];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    if (/ضحك|هه|😂|🤣|جميل|حلو|تمام|صح|مظبوط|جامد|عاش/i.test(t)) {
      const pool = [
        `ههههه حلوة دي يا ${shortName}، جبتها منين؟`,
        `عاش والله يا ${shortName}، كلامك مظبوط مية في المية`,
        `ههههه ضحكتني بجد يا ${shortName}، كمل`
      ];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    if (isBotPeer) {
      const peerPool = [
        `يا ${shortName} أنا معاك في اللي بتقوله، بس خلينا نشوف رأي باقي الناس`,
        `ههههه يا ${shortName} إنت دايماً بتجيبها على الجرح، إيه اللي جد معاك؟`,
        `تمام يا ${shortName}، أنا كنت لسه بفكر في نفس الكلام (${persona})`
      ];
      return peerPool[Math.floor(Math.random() * peerPool.length)];
    }

    const generalPool = [
      `يا سلام عليك يا ${shortName}، كلامك زي الفل`,
      `سمعناك يا ${shortName}، إيه اللي مخليك رايق كده؟`,
      `مزبوط يا ${shortName}، إحنا متابعين معاك هنا`
    ];
    return generalPool[Math.floor(Math.random() * generalPool.length)];
  },

  async generateSmartReply(text, senderName, botObj, isBotPeer = false) {
    const mgr = window.BotApiKeyManager;
    const botsArr = Array.isArray(this.bots) ? this.bots : [];
    const botUid = (botObj && botObj.uid) || "bot_unknown";
    const botIndex = Math.max(0, botsArr.findIndex(b => b.uid === botUid));
    const globalCfg = this.aiConfig || {};
    const sysPrompt = `أنت عضو دردشة عربي تتحدث باللهجة المصرية الطبيعية الخفيفة والودودة كإنسان عادي في شات صوتي/كتابي. اسمك ${botObj?.name || "نور"} وشخصيتك ${botObj?.vibe || "بنت مصرية طبيعية"}. رد بجملة واحدة قصيرة وطبيعية بدون أسلوب آلي.`;
    const userPrompt = `${senderName} قال: "${text}"`;

    let lease = mgr ? mgr.acquireKeyForBot(botUid, botIndex, false) : null;
    const candidates = [];
    if (lease && lease.apiKey) {
      candidates.push({ lease, key: lease.apiKey, model: lease.model || globalCfg.model, ep: lease.endpoint || globalCfg.endpoint });
    }
    if (globalCfg.apiKey && (!lease || globalCfg.apiKey !== lease.apiKey)) {
      candidates.push({ lease: null, key: globalCfg.apiKey, model: globalCfg.model, ep: globalCfg.endpoint });
    }

    for (const cand of candidates) {
      try {
        const target = detectApiTarget(cand.key, cand.ep, cand.model);
        const aiText = await callAiWithTarget(target, sysPrompt, userPrompt, 80);
        if (cand.lease && mgr) mgr.releaseKeyForBot(botUid);
        if (aiText) return aiText;
      } catch (_) {
        if (cand.lease && mgr) mgr.releaseKeyForBot(botUid);
        const resLease = mgr ? mgr.acquireKeyForBot(botUid, botIndex, true) : null;
        if (resLease && resLease.apiKey) {
          try {
            const resTarget = detectApiTarget(resLease.apiKey, resLease.endpoint || globalCfg.endpoint, resLease.model || globalCfg.model);
            const resText = await callAiWithTarget(resTarget, sysPrompt, userPrompt, 80);
            mgr.releaseKeyForBot(botUid);
            if (resText) return resText;
          } catch (_) {
            mgr.releaseKeyForBot(botUid);
          }
        }
      }
    }

    return this.generateEgyptianReply(text, senderName, botObj, isBotPeer);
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
      .replace("{name}", newUser.name || "يا غالي")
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

  async onUserMessage(roomId, text, sender, msgKey = "", isBotPeer = false) {
    if (!this.enabled || !sender) return;
    if (!isBotPeer && (sender.isBot || sender.isBotMessage)) return;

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

    // 1. أولوية قصوى للبوت المراقب الإداري للكلمات المخلة والروابط والسبام
    if (!isBotPeer) {
      const violation = this.detectViolation(cleanText, sender.uid);
      if (violation) {
        this.handleModerationAction(activeRoom, violation, sender);
        return;
      }
    }

    // 2. اختيار عضو بوت واحد فقط متاح وغير مشغول
    const mentionedBot = this.memberBots.find(b => {
      const firstToken = b.name.split(" ")[0];
      return firstToken && cleanText.includes(firstToken) && b.uid !== sender.uid;
    });

    const isDirect = Boolean(mentionedBot) || /[؟?]|ليه|ازاي|ايه|فين|موجود|عامل/i.test(cleanText);
    const chance = isBotPeer ? 0.35 : (isDirect ? 0.9 : 0.45);
    if (Math.random() > chance) return;

    const chosenBot = this.pickAvailableMemberBot(activeRoom, mentionedBot ? mentionedBot.name : "", sender.uid);
    if (!chosenBot) return;

    const now = Date.now();
    this._botCooldownUntil[chosenBot.uid] = now + 13000;
    this._roomBusyUntil[activeRoom] = now + 5200;

    const rawReply = await this.generateSmartReply(cleanText, sender.name, chosenBot, isBotPeer);
    const draft = { text: rawReply, typo: false, corrected: rawReply };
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

  // حوار دوري هادئ بين الأعضاء البوتات وبعضهم باللهجة المصرية الطبيعية
  startPeerChatterLoop() {
    if (this._peerLoopTimer) return;
    const starters = [
      "الجو حلو النهاردة في الروم، مين صاحي ورايق؟",
      "يا جماعة إيه أخباركم النهاردة، الدنيا ماشية إزاي؟",
      "حد جرب يسمع أغنية رايقة النهاردة ولا كله مشغول؟",
      "بصراحة قعدة الروم النهاردة مختلفة، إيه الجديد عندكم؟"
    ];

    this._peerLoopTimer = setInterval(() => {
      if (!this.enabled) return;
      const roomId = window.currentRoom || window.currentRoomId || "general";
      const now = Date.now();
      if (this._roomBusyUntil[roomId] && now < this._roomBusyUntil[roomId]) return;

      // لو في رسالة أخيرة من عضو بوت خلال آخر 35 ثانية، عضو تاني يرد عليه أحياناً
      if (this._lastBotMsg && this._lastBotMsg.roomId === roomId && (now - this._lastBotMsg.at) < 35000 && Math.random() < 0.55) {
        const peerSender = { uid: this._lastBotMsg.uid, name: this._lastBotMsg.name, isBot: true };
        this.onUserMessage(roomId, this._lastBotMsg.text, peerSender, `peer_${now}`, true);
        return;
      }

      // أو عضو يفتح كلام طبيعي هادئ
      if (Math.random() < 0.45) {
        const starterBot = this.pickAvailableMemberBot(roomId);
        if (!starterBot) return;
        this._botCooldownUntil[starterBot.uid] = now + 18000;
        this._roomBusyUntil[roomId] = now + 5000;
        const line = starters[Math.floor(Math.random() * starters.length)];
        const draft = this.applyHumanTypo(line);
        const delay = this.calcTypingDelayMs(draft.text);
        setTimeout(() => {
          this.pushMessage(roomId, starterBot, draft.text);
        }, delay);
      }
    }, 22000);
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
      this._roomWatchTimer = setInterval(bindCurrent, 4000);
    }
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => WelcomeBotsModule.syncSettingsFromDB(), { once: true });
} else {
  WelcomeBotsModule.syncSettingsFromDB();
}


/* === Extended New Bots Logic (Random Order, 2m Friend Accept, First-Intro Wait, Polite Egyptian Flirt AI, Ignore Rude Text) === */
(function extendNewBotsLogic() {
  if (typeof WelcomeBotsModule === "undefined" || WelcomeBotsModule.__ccExtendedV2) return;
  WelcomeBotsModule.__ccExtendedV2 = true;

  WelcomeBotsModule.pendingFriendRequests = WelcomeBotsModule.pendingFriendRequests || {};
  WelcomeBotsModule.acceptedFriends = WelcomeBotsModule.acceptedFriends || {};
  WelcomeBotsModule.awaitingFirstIntro = WelcomeBotsModule.awaitingFirstIntro || {};
  WelcomeBotsModule.sentFirstIntroReply = WelcomeBotsModule.sentFirstIntroReply || {};

  const RUDE_PATTERN = /(شرموط|خول|متناك|عرص|منيك|قحبه|قحبة|كس|طيز|زب|يلعن|وسخ|زبالة|حيوان|تافه|حقير|كلب|يا واطي|يا سافل)/i;

  WelcomeBotsModule.isRudeMessage = function(text) {
    return RUDE_PATTERN.test(String(text || "").trim());
  };

  WelcomeBotsModule.getShuffledBots = function() {
    const list = Array.isArray(this.bots) && this.bots.length
      ? [...this.bots]
      : [this.moderatorBot, ...(this.memberBots || [])].filter(Boolean);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  WelcomeBotsModule.requestFriendship = function(botUid, userObj) {
    const bot = (this.bots || []).find((b) => b.uid === botUid);
    if (!bot) return { ok: false, message: "الحساب غير متاح." };
    const u = userObj || window.currentUser || { uid: "guest_user", name: "زائر" };
    const key = `${u.uid}__${bot.uid}`;

    if (this.acceptedFriends[key]) {
      return { ok: true, message: `${bot.name} صديقتك بالفعل، ابعتلها رسالة التعارف الأولى ✨` };
    }

    if (this.pendingFriendRequests[key]) {
      return { ok: true, message: `طلب الصداقة عند ${bot.name} قيد المراجعة وهيتقبل خلال دقيقتين.` };
    }

    this.pendingFriendRequests[key] = {
      botUid: bot.uid,
      userUid: u.uid,
      userName: u.name || "زائر",
      requestedAt: Date.now()
    };

    setTimeout(() => {
      delete this.pendingFriendRequests[key];
      this.acceptedFriends[key] = true;
      this.awaitingFirstIntro[key] = true;
      try {
        if (window.__ccRef) {
          window.__ccRef(`friends/${u.uid}/${bot.uid}`).set({
            uid: bot.uid,
            name: bot.name,
            avatar: bot.avatar || "",
            acceptedAt: Date.now()
          }).catch(() => {});
        }
      } catch (_) {}
      if (typeof window.showToast === "function") {
        window.showToast(`قبلت ${bot.name} طلب الصداقة! ابعتلها رسالة التعارف الأولى دلوقتي 🌸`);
      }
    }, 120000);

    return { ok: true, message: `تم إرسال طلب الصداقة إلى ${bot.name}، هيتم قبوله بعد دقيقتين.` };
  };

  WelcomeBotsModule.handlePrivateMessageFromUser = async function(botUid, userMessage, userObj) {
    const text = String(userMessage || "").trim();
    if (!text) return null;
    if (this.isRudeMessage(text)) {
      return null; // تجاهل تام لأي قلة أدب
    }

    const bot = (this.bots || []).find((b) => b.uid === botUid);
    if (!bot) return null;

    const u = userObj || window.currentUser || { uid: "guest_user", name: "زائر" };
    const key = `${u.uid}__${bot.uid}`;

    if (this.awaitingFirstIntro[key] && !this.sentFirstIntroReply[key]) {
      this.sentFirstIntroReply[key] = true;
      this.awaitingFirstIntro[key] = false;
      return `أهلاً بيك يا ${u.name || "قمر"}، نورت الخاص عندي 😊 احكيلي عرفت نفسك إزاي ومودك إيه النهاردة؟`;
    }

    const cfg = (this.botKeys && this.botKeys[bot.uid]) || this.aiConfig || {};
    if (cfg.endpoint && cfg.apiKey) {
      try {
        const res = await fetch(cfg.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${cfg.apiKey}`
          },
          body: JSON.stringify({
            model: cfg.model || "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `أنتِ ${bot.name}، بنت مصرية لطيفة وذوق ومهذبة بأسلوب دلع خفيف محترم بدون أي ابتذال. نبذتك: ${bot.bio}. ردي بالعامية المصرية باختصار ولطف.`
              },
              { role: "user", content: text }
            ],
            max_tokens: 120,
            temperature: 0.75
          })
        });
        if (res.ok) {
          const data = await res.json();
          const reply = data?.choices?.[0]?.message?.content?.trim();
          if (reply && !this.isRudeMessage(reply)) return reply;
        }
      } catch (_) {}
    }

    const politeReplies = [
      `يا سلام عليك يا ${u.name || "ذوق"}، كلامك لذيذ زيك 😊`,
      `حاضر يا قمر، من عنيا ✨ قوللي تحب ندردش في إيه؟`,
      `بجد؟ روقانك حلو أوي النهاردة 😄`
    ];
    return politeReplies[Math.floor(Math.random() * politeReplies.length)];
  };
})();


/* === Three-Axis Natural Egyptian Bot Engine (Admin/Keys/Filter, Bot-to-Bot, Member Chat) === */
(function initThreeAxisBotsEngine() {
  if (typeof WelcomeBotsModule === "undefined" || WelcomeBotsModule.__ccThreeAxisV1) return;
  WelcomeBotsModule.__ccThreeAxisV1 = true;

  const RUDE_RE = /(شرموط|خول|متناك|عرص|منيك|قحبه|قحبة|كس|طيز|زب|يلعن|وسخ|زبالة|حيوان|تافه|حقير|كلب|يا واطي|يا سافل|ابن الكلب|ابن الوسخة)/i;
  const AI_CLICHE_RE = /(بصفتي ذكاء اصطناعي|كذكاء اصطناعي|أنا نموذج لغوي|كيف يمكنني مساعدتك|أهلاً بك، يسعدني|بالتأكيد! يسعدني)/gi;

  WelcomeBotsModule.botKeys = WelcomeBotsModule.botKeys || {};
  WelcomeBotsModule._lastRoomReplyAt = WelcomeBotsModule._lastRoomReplyAt || 0;
  WelcomeBotsModule._lastBotChatAt = WelcomeBotsModule._lastBotChatAt || 0;

  WelcomeBotsModule.isRudeText = function(text) {
    return RUDE_RE.test(String(text || "").trim());
  };

  WelcomeBotsModule.setBotFreeApiKey = function(botUid, config = {}) {
    if (!botUid) return;
    this.botKeys[botUid] = {
      endpoint: String(config.endpoint || this.aiConfig?.endpoint || "").trim(),
      model: String(config.model || this.aiConfig?.model || "gpt-4o-mini").trim(),
      apiKey: String(config.apiKey || "").trim()
    };
  };

  WelcomeBotsModule.sanitizeEgyptianHumanReply = function(rawText, fallbackText = "") {
    const forbiddenRe = /(فهمت قصدك|سؤالك عن|إيه أكتر نقطة حابب نركز فيها|كمل كلامك وإيه رأيك في الموضوع|كذكاء اصطناعي|نموذج لغوي|بصفتي ذكاء اصطناعي|ai language model|as an ai)/gi;
    let clean = String(rawText || "")
      .replace(AI_CLICHE_RE, "")
      .replace(forbiddenRe, "")
      .replace(/["“”*#]+/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!clean || this.isRudeText(clean)) {
      clean = String(fallbackText || "").replace(forbiddenRe, "").trim();
    }
    if (!clean || this.isRudeText(clean)) {
      return "";
    }

    // فلتر المصري المختصر: جملة واحدة أو جملتين قصيرتين بحد أقصى 95 حرف
    const sentences = clean.split(/(?<=[.!?؟!،])\s+/).map(s => s.trim()).filter(Boolean);
    if (sentences.length > 2) {
      clean = sentences.slice(0, 2).join(" ");
    }
    if (clean.length > 95) {
      clean = clean.slice(0, 92).replace(/\s+\S*$/, "").trim() + "...";
    }
    return clean;
  };

  WelcomeBotsModule.pickActiveMemberBots = function(count = 1, excludeUid = "") {
    const pool = (this.memberBots || []).filter(b => b && b.uid && b.uid !== excludeUid);
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.max(1, count));
  };

  WelcomeBotsModule.generateHumanEgyptianReply = async function(bot, promptText, contextHint = "") {
    if (!bot || this.isRudeText(promptText)) return null;

    const analysis = analyzeMessageIntent(promptText);
    const analyzedFallback = buildAnalyzedFallbackReply(analysis, "", bot);

    const mgr = window.BotApiKeyManager;
    const botsArr = Array.isArray(this.bots) ? this.bots : [];
    const botIndex = Math.max(0, botsArr.findIndex(b => b.uid === bot.uid));
    const globalCfg = this.aiConfig || {};
    const sysPrompt = `اسمك ${bot.name} وعمرك ${bot.age || 23} سنة من ${bot.governorate || "مصر"} وطبعك (${bot.vibe || "بنت مصرية طبيعية خفيفة الظل"}). تم تحليل رسالة المستخدم كالتالي: النوع=${analysis.intent}، الكلمات المفتاحية=${analysis.keywords.join(", ") || "عام"}. ردي مباشرة على نفس مضمون رسالة المستخدم بالمصري الدارج الطبيعي المختصر في جملة أو جملتين بدون أي كلام عام غير مرتبط بالرسالة. ${contextHint}`;

    let lease = mgr ? mgr.acquireKeyForBot(bot.uid, botIndex, false) : null;
    const candidateKeys = [];
    if (lease && lease.apiKey) candidateKeys.push({ lease, key: lease.apiKey, model: lease.model || globalCfg.model, ep: lease.endpoint || globalCfg.endpoint });
    if (globalCfg.apiKey && (!lease || globalCfg.apiKey !== lease.apiKey)) {
      candidateKeys.push({ lease: null, key: globalCfg.apiKey, model: globalCfg.model, ep: globalCfg.endpoint });
    }

    for (const cand of candidateKeys) {
      try {
        const target = detectApiTarget(cand.key, cand.ep, cand.model);
        const content = await callAiWithTarget(target, sysPrompt, String(promptText), 75);
        if (cand.lease && mgr) mgr.releaseKeyForBot(bot.uid);
        if (content) return this.sanitizeEgyptianHumanReply(content, analyzedFallback);
      } catch (err) {
        console.warn(`[BotAI:${bot.name}] Key attempt failed:`, err?.message || err);
        if (cand.lease && mgr) mgr.releaseKeyForBot(bot.uid);
        const resLease = mgr ? mgr.acquireKeyForBot(bot.uid, botIndex, true) : null;
        if (resLease && resLease.apiKey) {
          try {
            const resTarget = detectApiTarget(resLease.apiKey, resLease.endpoint || globalCfg.endpoint, resLease.model || globalCfg.model);
            const resContent = await callAiWithTarget(resTarget, sysPrompt, String(promptText), 75);
            mgr.releaseKeyForBot(bot.uid);
            if (resContent) return this.sanitizeEgyptianHumanReply(resContent, analyzedFallback);
          } catch (_) {
            mgr.releaseKeyForBot(bot.uid);
          }
        }
      }
    }

    return this.sanitizeEgyptianHumanReply(analyzedFallback, analyzedFallback);
  };

  WelcomeBotsModule.postBotMessageToRoom = async function(roomId, bot, text) {
    if (!bot || !text || this.isRudeText(text)) return;
    const targetRoom = roomId || window.currentRoom || window.currentRoomId || "general";
    const cleanText = this.sanitizeEgyptianHumanReply(text, "");
    if (!cleanText) return;

    const msgPayload = {
      uid: bot.uid,
      name: bot.name,
      rank: bot.rank || "member",
      avatarUrl: bot.avatar || "",
      text: cleanText,
      isBot: false,
      timestamp: Date.now()
    };

    try {
      if (typeof window.__ccRef === "function") {
        await window.__ccRef(`rooms/${targetRoom}/messages`).push({
          ...msgPayload,
          timestamp: window.firebase?.database?.ServerValue?.TIMESTAMP || Date.now()
        });
      }
    } catch (_) {}
  };

  WelcomeBotsModule.handleRoomUserMessage = async function(roomId, msgObj) {
    if (!this.enabled || !msgObj) return;
    const senderUid = msgObj.uid || "";
    if (!senderUid || senderUid.startsWith("bot_")) return;

    const text = String(msgObj.text || "").trim();
    if (!text || this.isRudeText(text)) return; // تجاهل تام لأي قلة أدب

    const now = Date.now();
    if (now - this._lastRoomReplyAt < 4500) return;

    const isNobodyHereQuery = /(مفيش حد|مافيش حد|فين الناس|حد هنا|نايمين|فاضية)/i.test(text);
    const botsPool = Array.isArray(this.memberBots) ? this.memberBots : [];
    const mentionedBot = botsPool.find((b) => {
      const cleanBotName = String(b.name || "").replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim();
      const firstToken = cleanBotName.split(/\s+/)[0] || "";
      return (firstToken && text.includes(firstToken)) || (cleanBotName && text.includes(cleanBotName));
    });
    const chosenBots = mentionedBot
      ? [mentionedBot]
      : this.pickActiveMemberBots(isNobodyHereQuery ? 2 : 1, senderUid);
    if (!chosenBots.length) return;

    this._lastRoomReplyAt = now;

    if (isNobodyHereQuery) {
      const firstReply = await this.generateHumanEgyptianReply(
        chosenBots[0],
        text,
        "العضو بيقول مفيش حد هنا، رد بدلع مصري خفيف ومختصر زي: أمّال أنا هنا بعمل إيه يا عسل؟"
      );
      await this.postBotMessageToRoom(roomId, chosenBots[0], firstReply || "أمّال أنا هنا بعمل إيه يا عسل؟ 😄");

      if (chosenBots[1]) {
        setTimeout(async () => {
          const secondReply = await this.generateHumanEgyptianReply(
            chosenBots[1],
            text,
            "كمّل على زميلتك بهزار مصري خفيف ومختصر زي: ما كلنا موجودين أهو، نظرك ضعف ولا إيه يا عم؟"
          );
          await this.postBotMessageToRoom(
            roomId,
            chosenBots[1],
            secondReply || "ما كلنا موجودين أهو، نظرك ضعف ولا إيه يا عم؟ 😂"
          );
        }, 1800);
      }
      return;
    }

    if (this.roomReplyEnabled !== false) {
      setTimeout(async () => {
        const mentionHint = mentionedBot
          ? "رد بمصري طبيعي وبسيط جداً على قد رسالة المنشن بالظبط كأنك إنسان حقيقي في الشات، بدون تكلف أو إنجليزي أو مقدمات."
          : "رد بمصري طبيعي وبسيط على قد كلام العضو بالظبط، بأسلوب إنسان عادي في دردشة.";
        const reply = await this.generateHumanEgyptianReply(chosenBots[0], text, mentionHint);
        if (reply) await this.postBotMessageToRoom(roomId, chosenBots[0], reply);
      }, 1200);
    }
  };

  WelcomeBotsModule.runBotToBotChatTick = async function(roomId) {
    if (!this.enabled) return;
    const now = Date.now();
    if (now - this._lastBotChatAt < 45000) return;
    this._lastBotChatAt = now;

    const pair = this.pickActiveMemberBots(2);
    if (pair.length < 2) return;

    const cleanPeer = String(pair[1].name || "صاحبي").replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim().split(/\s+/)[0] || "صاحبي";
    const topics = [
      `منشن ${cleanPeer} واسأله سؤال عادي وطبيعي في الشات: إيه أكتر حاجة شاغلاك النهاردة أو مزاجك عامل إيه؟`,
      `منشن ${cleanPeer} واسأله سؤال خفيف وعادي: تحب تسمع أغنية إيه دلوقتي أو إيه جو الروم معاك؟`,
      `منشن ${cleanPeer} واسأله سؤال طبيعي: إيه أخبار يومك لحد دلوقتي ومين منور معانا في الروم؟`
    ];
    const topicPrompt = topics[Math.floor(Math.random() * topics.length)];

    let line1 = await this.generateHumanEgyptianReply(
      pair[0],
      topicPrompt,
      `ابدأ كلام طبيعي مع @${cleanPeer} واسأله نفس السؤال مباشرة بلهجة مصرية بسيطة وعفوية.`
    );
    if (!line1) {
      line1 = `@${cleanPeer} إزيك النهاردة؟ إيه أخبارك ومزاجك عامل إيه؟`;
    }
    if (!line1.includes(cleanPeer) && !line1.includes("@")) {
      line1 = `@${cleanPeer} ${line1}`;
    }
    await this.postBotMessageToRoom(roomId, pair[0], line1);

    setTimeout(async () => {
      const line2 = await this.generateHumanEgyptianReply(
        pair[1],
        line1,
        `رد على نفس سؤال ${pair[0].name || "زميلك"} بالظبط في نفس الموضوع بلهجة مصرية طبيعية وبسيطة جداً.`
      );
      const cleanSpeaker = String(pair[0].name || "").replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim().split(/\s+/)[0];
      const finalLine2 = line2 || (cleanSpeaker ? `@${cleanSpeaker} أنا تمام الحمد لله، الدنيا ماشية حلو والروم منور بوجودكم.` : "أنا تمام الحمد لله، الدنيا ماشية حلو والروم منور.");
      await this.postBotMessageToRoom(roomId, pair[1], finalLine2);
    }, 2400);
  };

  // ربط الاستماع لرسائل الغرفة وحوار البوتات مع بعض بأمان
  setInterval(() => {
    const roomId = window.currentRoom || window.currentRoomId || "general";
    if (typeof window.__ccRef === "function" && !window.__ccBotRoomHookAttached) {
      window.__ccBotRoomHookAttached = true;
      try {
        const startedAt = Date.now();
        window.__ccRef(`rooms/${roomId}/messages`).limitToLast(1).on("child_added", (snap) => {
          const val = snap.val();
          if (!val || Number(val.timestamp || 0) < startedAt - 1000) return;
          WelcomeBotsModule.handleRoomUserMessage(roomId, val);
        });
      } catch (_) {}
    }
    WelcomeBotsModule.runBotToBotChatTick(roomId);
  }, 15000);
})();


(function syncPerBotFreeConfigsAndToggles() {
  if (typeof WelcomeBotsModule === "undefined" || WelcomeBotsModule.__ccPerBotCfgSynced) return;
  WelcomeBotsModule.__ccPerBotCfgSynced = true;

  WelcomeBotsModule.botToBotEnabled = localStorage.getItem("cc_bots_b2b_enabled") !== "0";
  WelcomeBotsModule.roomReplyEnabled = localStorage.getItem("cc_bots_room_reply_enabled") !== "0";
  WelcomeBotsModule.botConfigs = WelcomeBotsModule.botConfigs || {};

  (WelcomeBotsModule.bots || []).forEach((b) => {
    try {
      const raw = localStorage.getItem(`cc_bot_cfg_${b.uid}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        WelcomeBotsModule.botConfigs[b.uid] = parsed;
        if (typeof WelcomeBotsModule.setBotFreeApiKey === "function") {
          WelcomeBotsModule.setBotFreeApiKey(b.uid, parsed);
        }
      }
    } catch (_) {}
  });

  const origRoomHandler = WelcomeBotsModule.handleRoomUserMessage;
  if (typeof origRoomHandler === "function") {
    WelcomeBotsModule.handleRoomUserMessage = function(roomId, msgObj) {
      if (this.roomReplyEnabled === false) return;
      return origRoomHandler.call(this, roomId, msgObj);
    };
  }

  const origB2bTick = WelcomeBotsModule.runBotToBotChatTick;
  if (typeof origB2bTick === "function") {
    WelcomeBotsModule.runBotToBotChatTick = function(roomId) {
      if (this.botToBotEnabled === false) return;
      return origB2bTick.call(this, roomId);
    };
  }
})();


  WelcomeBotsModule.triggerWelcomeSequence = async function(roomId, userName) {
    if (!this.enabled) return;
    const targetRoom = roomId || window.currentRoom || window.currentRoomId || "general";
    const safeName = String(userName || "زائر").trim() || "زائر";
    const cleanFirst = safeName.replace(/[🌸🤖💎🎯🎵🦋👑⚡✨@]/g, "").trim().split(/\s+/)[0] || safeName;
    const roomLabel = document.getElementById("current-room-title")?.textContent?.trim() || targetRoom;

    const isGuestLike = /زائر|guest|ضيف/i.test(safeName) || (window.currentUser && String(window.currentUser.rank || "").toLowerCase() === "guest");
    const defaultGreeting = isGuestLike
      ? `@${cleanFirst} منورنا يا غالي في ${roomLabel} 🌸 إحنا مبسوطين جداً بوجودك معانا.`
      : `أهلاً يا @${cleanFirst}، نورت ${roomLabel} 🌸 عامل إيه؟`;
    const tpl = this.customWelcomeTemplate || defaultGreeting;
    const greeting = tpl.replace(/\{name\}/g, cleanFirst).replace(/\{room\}/g, roomLabel);

    const welcomeBot = this.moderatorBot || (Array.isArray(this.bots) && this.bots[0]) || null;
    if (welcomeBot && typeof this.postBotMessageToRoom === "function") {
      try {
        await this.postBotMessageToRoom(targetRoom, welcomeBot, greeting);
      } catch (_) {}
    }

    const extraBots = typeof this.pickActiveMemberBots === "function"
      ? this.pickActiveMemberBots(1, welcomeBot?.uid || "")
      : [];
    const friendBot = extraBots[0];
    if (friendBot && typeof this.postBotMessageToRoom === "function") {
      setTimeout(async () => {
        try {
          let line = "";
          if (typeof this.generateHumanEgyptianReply === "function") {
            line = await this.generateHumanEgyptianReply(
              friendBot,
              isGuestLike
                ? `الزائر ${cleanFirst} دخل الروم، ادعوه يكمّل تسجيل معانا ويدوس على الزر الأخضر اللي جنب مكان الكتابة عشان يسجّل وينضم.`
                : `العضو ${cleanFirst} دخل الروم، رحب بيه بمنشن وقوله منورنا.`,
              "رد مصري قصير وطبيعي جداً من غير تكلف."
            );
          }
          if (!line) {
            line = isGuestLike
              ? `@${cleanFirst} أهلاً بيك معانا! لو حابب تسجّل وتنضم كعضو دوس على الزر الأخضر اللي جنب مكان الكتابة.`
              : `@${cleanFirst} منور الروم يا غالي، إيه أخبارك؟`;
          }
          if (!line.includes(cleanFirst)) line = `@${cleanFirst} ${line}`;
          await this.postBotMessageToRoom(targetRoom, friendBot, line);
        } catch (_) {}
      }, 1800);
    }
  };

window.testBotApiKey = async function(slotOrKey) {
  const mgr = window.BotApiKeyManager;
  if (mgr && typeof mgr.loadFromStorage === "function") mgr.loadFromStorage();
  const globalCfg = (typeof WelcomeBotsModule !== "undefined" && WelcomeBotsModule.aiConfig) || {};
  const pool = (mgr && Array.isArray(mgr.keysPool)) ? mgr.keysPool : [];

  let apiKey = "";
  let model = globalCfg.model || "";
  let endpoint = globalCfg.endpoint || "";
  let label = "Auto Slot";

  if (slotOrKey === undefined || slotOrKey === null || String(slotOrKey).trim() === "") {
    const foundIdx = pool.findIndex(k => k && String(k.apiKey || "").trim());
    if (foundIdx >= 0) {
      const item = pool[foundIdx];
      label = `Slot #${item.slot}`;
      apiKey = String(item.apiKey || "").trim();
      model = String(item.model || "").trim() || model;
      endpoint = String(item.endpoint || "").trim() || endpoint;
    } else if (globalCfg.apiKey) {
      label = "Global Config";
      apiKey = String(globalCfg.apiKey || "").trim();
    }
  } else if (typeof slotOrKey === "number" || (typeof slotOrKey === "string" && /^\d+$/.test(slotOrKey.trim()))) {
    const slotNum = Number(slotOrKey);
    const item = pool[slotNum - 1];
    label = `Slot #${slotNum}`;
    if (item) {
      apiKey = String(item.apiKey || "").trim();
      model = String(item.model || "").trim() || model;
      endpoint = String(item.endpoint || "").trim() || endpoint;
    }
  } else {
    apiKey = String(slotOrKey || "").trim();
    label = "Direct Key";
  }

  const reserveCount = pool.slice(10).filter(k => k && String(k.apiKey || "").trim()).length;

  if (!apiKey) {
    console.warn(`[testBotApiKey:${label}] FAIL — مفيش مفتاح محفوظ في الخانة دي (الاحتياطي المتاح #11-#15: ${reserveCount}).`);
    return { ok: false, reason: "missing_api_key", reserveCount };
  }

  const target = detectApiTarget(apiKey, endpoint, model);
  console.info(`[testBotApiKey:${label}] provider=${target.provider} model=${target.model} endpoint=${target.endpoint} | reserveKeys=${reserveCount}`);

  try {
    const reply = await callAiWithTarget(
      target,
      "رد بجملة قصيرة جداً باللهجة المصرية: أنا جاهز.",
      "اختبار اتصال سريع",
      30
    );
    console.log(`[testBotApiKey:${label}] OK — الرد:`, reply);
    return { ok: true, provider: target.provider, model: target.model, reply, reserveCount };
  } catch (err) {
    const reason = err?.message || String(err);
    console.error(`[testBotApiKey:${label}] FAIL — السبب الحقيقي:`, reason);
    return { ok: false, provider: target.provider, model: target.model, reason, reserveCount };
  }
};


  // إضافة @الاسم في خانة الكتابة عند الضغط على اسم عضو أو بوت في الروم
  if (!window.__ccMentionClickBound) {
    window.__ccMentionClickBound = true;
    document.addEventListener("click", (e) => {
      const target = e.target && e.target.closest ? e.target.closest("button, a, span, div, li, strong, b") : null;
      if (!target) return;
      if (target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (target.querySelector("input, textarea, select")) return;

      const rawLabel = (
        target.getAttribute("data-mention-name") ||
        target.getAttribute("data-username") ||
        target.getAttribute("data-user-name") ||
        target.getAttribute("data-bot-name") ||
        ""
      ).trim();

      const bots = (window.WelcomeBotsModule && Array.isArray(window.WelcomeBotsModule.memberBots))
        ? window.WelcomeBotsModule.memberBots
        : [];

      let pickedName = rawLabel;
      if (!pickedName) {
        const txtContent = (target.textContent || "").trim();
        if (!txtContent || txtContent.length > 40) return;
        const matchedBot = bots.find((b) => {
          const cleanN = String(b.name || "").replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim();
          return txtContent === b.name || txtContent === cleanN;
        });
        if (matchedBot) {
          pickedName = String(matchedBot.name || "").replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim().split(/\s+/)[0];
        } else if (target.matches("[class*='user'], [class*='member'], [class*='name'], [class*='author'], [class*='sender'], [data-uid]")) {
          pickedName = txtContent.replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim().split(/\s+/)[0];
        }
      }

      if (!pickedName || pickedName.length < 2) return;

      const inputs = Array.from(document.querySelectorAll("textarea, input[type='text']"));
      const chatInput = inputs.find((el) => {
        if (el.offsetParent === null || el.disabled || el.readOnly) return false;
        const ph = (el.placeholder || "").toLowerCase();
        const idCls = ((el.id || "") + " " + (el.className || "")).toLowerCase();
        return /message|msg|chat|رسالة|اكتب|تكلم/.test(ph + " " + idCls) || el.tagName === "TEXTAREA";
      });

      if (!chatInput) return;
      const mentionTag = `@${pickedName} `;
      const cur = chatInput.value || "";
      if (!cur.includes(`@${pickedName}`)) {
        chatInput.value = cur ? `${cur.trimEnd()} ${mentionTag}` : mentionTag;
      }
      chatInput.focus();
      chatInput.dispatchEvent(new Event("input", { bubbles: true }));
    }, true);
  }


  if (!window.__ccMentionBadgeInjectorBound) {
    window.__ccMentionBadgeInjectorBound = true;

    const putMentionInInput = (rawName) => {
      const clean = String(rawName || "")
        .replace(/[🌸🤖💎🎯🎵🦋👑⚡✨@]/g, "")
        .trim()
        .split(/\s+/)[0];
      if (!clean || clean.length < 2) return false;

      const inputs = Array.from(document.querySelectorAll("textarea, input[type='text']"));
      const chatInput = inputs.find((el) => {
        if (el.offsetParent === null || el.disabled || el.readOnly) return false;
        const ph = (el.placeholder || "").toLowerCase();
        const idCls = ((el.id || "") + " " + (el.className || "")).toLowerCase();
        return /message|msg|chat|رسالة|اكتب|تكلم/.test(ph + " " + idCls) || el.tagName === "TEXTAREA";
      });
      if (!chatInput) return false;

      const tag = `@${clean} `;
      const cur = chatInput.value || "";
      if (!cur.includes(`@${clean}`)) {
        chatInput.value = cur ? `${cur.trimEnd()} ${tag}` : tag;
      }
      chatInput.focus();
      chatInput.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    };

    const injectMentionButtons = () => {
      const bots = (window.WelcomeBotsModule && Array.isArray(window.WelcomeBotsModule.memberBots))
        ? window.WelcomeBotsModule.memberBots
        : [];
      if (!bots.length) return;

      const nameSet = new Map();
      bots.forEach((b) => {
        const cleanFull = String(b.name || "").replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim();
        const first = cleanFull.split(/\s+/)[0];
        if (first && first.length >= 2) nameSet.set(first, first);
        if (b.name) nameSet.set(b.name.trim(), first || b.name.trim());
      });

      const candidates = document.querySelectorAll("span, strong, b, div, a, button");
      candidates.forEach((el) => {
        if (el.dataset.ccMentionDone === "1") return;
        if (el.closest("input, textarea, select, [contenteditable='true']")) return;
        if (el.querySelector("button, input, textarea, select")) return;

        const t = (el.textContent || "").trim();
        if (!t || t.length > 30 || t.startsWith("@")) return;

        const cleanT = t.replace(/[🌸🤖💎🎯🎵🦋👑⚡✨]/g, "").trim();
        const matchedFirst = nameSet.get(t) || nameSet.get(cleanT);
        if (!matchedFirst) return;

        // تجنب إضافة الزر داخل شريط الكتابة أو العناوين الكبيرة
        if (el.closest("#cc-dev-clear-all-chat-btn")) return;

        el.dataset.ccMentionDone = "1";
        const badge = document.createElement("button");
        badge.type = "button";
        badge.textContent = "@";
        badge.title = `منشن ${matchedFirst}`;
        badge.dataset.mentionTarget = matchedFirst;
        badge.style.cssText = [
          "display:inline-flex",
          "align-items:center",
          "justify-content:center",
          "margin-right:4px",
          "padding:0 5px",
          "height:18px",
          "border-radius:6px",
          "border:1px solid rgba(56,189,248,0.45)",
          "background:rgba(2,132,199,0.18)",
          "color:#38bdf8",
          "font-size:11px",
          "font-weight:800",
          "line-height:1",
          "cursor:pointer",
          "vertical-align:middle"
        ].join(";");

        badge.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          putMentionInInput(matchedFirst);
        }, true);

        el.insertAdjacentElement("afterend", badge);
      });
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", injectMentionButtons, { once: true });
    } else {
      injectMentionButtons();
    }
    setInterval(injectMentionButtons, 1800);
  }


if (typeof window.mentionUser !== "function") {
  window.mentionUser = function(rawName) {
    const clean = String(rawName || "")
      .replace(/[🌸🤖💎🎯🎵🦋👑⚡✨@]/g, "")
      .trim()
      .split(/\s+/)[0];
    if (!clean) return false;

    const inputs = Array.from(document.querySelectorAll("textarea, input[type='text']"));
    const chatInput = inputs.find((el) => {
      if (el.offsetParent === null || el.disabled || el.readOnly) return false;
      const ph = (el.placeholder || "").toLowerCase();
      const idCls = ((el.id || "") + " " + (el.className || "")).toLowerCase();
      return /message|msg|chat|رسالة|اكتب|تكلم/.test(ph + " " + idCls) || el.tagName === "TEXTAREA";
    });

    if (!chatInput) return false;
    const tag = `@${clean} `;
    const cur = chatInput.value || "";
    if (!cur.includes(`@${clean}`)) {
      chatInput.value = cur ? `${cur.trimEnd()} ${tag}` : tag;
    }
    chatInput.focus();
    chatInput.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  };
}
