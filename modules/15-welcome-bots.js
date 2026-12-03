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
// وحدة البوتات الترحيبية الـ 10 (إداري ذكي - Smart Admin) مع التحكم الكامل من لوحة الإدارة
const WelcomeBotsModule = {
    async triggerWelcomeSequence(user, roomId) {
        try {
            if (typeof this.welcomeNewUser === "function") return await this.welcomeNewUser(user, roomId);
            if (typeof this.triggerAutoWelcome === "function") return await this.triggerAutoWelcome(user, roomId);
            if (typeof this.sendWelcome === "function") return await this.sendWelcome(user, roomId);
        } catch (e) { console.warn("Welcome bot skipped:", e); }
    },
    enabled: true,
    customWelcomeTemplate: "أهلاً وسهلاً بك يا {name} في {room}! نتمنى لك أوقاتاً سعيدة ✨🌹",

    bots: [
        { uid: "bot_01", name: "نور الترحيب 🌸", gender: "female", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Noor" },
        { uid: "bot_02", name: "سارة المساعدة ✨", gender: "female", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Sara" },
        { uid: "bot_03", name: "ليلى النخبة 💎", gender: "female", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Layla" },
        { uid: "bot_04", name: "ريم الذكية 🦋", gender: "female", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Reem" },
        { uid: "bot_05", name: "ملك الأناقة 👑", gender: "female", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Malak" },
        { uid: "bot_06", name: "سيف النظام 🛡️", gender: "male", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Saif" },
        { uid: "bot_07", name: "طارق الدعم ⚡", gender: "male", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Tarek" },
        { uid: "bot_08", name: "عمر المسابقات 🎯", gender: "male", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Omar" },
        { uid: "bot_09", name: "زياد الترفيه 🎵", gender: "male", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Ziad" },
        { uid: "bot_10", name: "آدم الذكي 🤖", gender: "male", rank: "smart_admin", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Adam" }
    ],

    syncSettingsFromDB() {
        const handleCfg = (snap) => {
            const cfg = snap && typeof snap.val === "function" ? snap.val() : null;
            if (cfg) {
                this.enabled = cfg.enabled !== false;
                if (cfg.welcomeTemplate) this.customWelcomeTemplate = cfg.welcomeTemplate;
            }
        };
        if (window.CCDB && typeof window.CCDB.on === "function") {
            window.CCDB.on("welcome_bots:config", "system/bots_config", "value", handleCfg);
        } else if (typeof db !== "undefined" && db) {
            window.__ccRef("system/bots_config").on("value", handleCfg);
        }
    },

    getOnlineBotsList(roomId) {
        return this.bots.map(b => ({
            ...b,
            room: roomId,
            status: "online",
            isBot: true,
            bio: "مساعد ذكي آلي لإدارة وترحيب شات النخبة VIP (الرسائل الخاصة مغلقة)."
        }));
    },

    triggerWelcome(roomId, newUser) {
        if (!this.enabled || !newUser || newUser.isBot) return;
        const bot = this.bots[Math.floor(Math.random() * this.bots.length)];
        const roomObj = RoomsChatModule.defaultRooms.find(r => r.id === roomId);
        const roomTitle = roomObj ? roomObj.name : "الغرفة";
        const msgText = this.customWelcomeTemplate
            .replace("{name}", newUser.name)
            .replace("{room}", roomTitle);

        const roomMsgRef = window.CCDB ? window.CCDB.ref(`rooms/${roomId}/messages`) : (typeof db !== "undefined" && db ? window.__ccRef(`rooms/${roomId}/messages`) : null);
        if (!roomMsgRef) return;
        roomMsgRef.push({
            uid: bot.uid,
            name: bot.name,
            rank: "smart_admin",
            avatarUrl: bot.avatar,
            text: msgText,
            isBotMessage: true,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },

    onUserMessage(roomId, text, sender) {
        if (!this.enabled || sender.isBot) return;
        const mentionedBot = this.bots.find(b => text.includes(b.name.split(" ")[0]));
        if (mentionedBot) {
            const replies = [
                `أهلاً بك يا ${sender.name} 🌹 أنا في الخدمة دائماً!`,
                `منور الشات يا ${sender.name} ✨ كيف أقدر أساعدك؟`,
                `تحياتي لك يا ${sender.name} 💎 استمتع بوقتك معنا.`
            ];
            setTimeout(() => {
                const roomMsgRef = window.CCDB ? window.CCDB.ref(`rooms/${roomId}/messages`) : (typeof db !== "undefined" && db ? window.__ccRef(`rooms/${roomId}/messages`) : null);
        if (!roomMsgRef) return;
        roomMsgRef.push({
                    uid: mentionedBot.uid,
                    name: mentionedBot.name,
                    rank: "smart_admin",
                    avatarUrl: mentionedBot.avatar,
                    text: replies[Math.floor(Math.random() * replies.length)],
                    isBotMessage: true,
                    timestamp: firebase.database.ServerValue.TIMESTAMP
                });
            }, 900);
        }
    }
};
