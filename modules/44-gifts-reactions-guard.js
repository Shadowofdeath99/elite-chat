;(function __ccGiftsReactionsGuard() {
  if (window.GiftsReactionsGuard && window.GiftsReactionsGuard.version === "1.0.0") return;

  const GIFT_CATALOG = [
    { id: "rose", label: "وردة", emoji: "🌹", tag: "تقدير ومودة" },
    { id: "crown", label: "تاج النخبة", emoji: "👑", tag: "حضور ملكي" },
    { id: "coffee", label: "قهوة المزاج", emoji: "☕", tag: "جلسة روقان" },
    { id: "star", label: "نجمة تألق", emoji: "✨", tag: "إبداع وحضور" },
    { id: "clap", label: "تحية حارة", emoji: "👏", tag: "تشجيع وتفاعل" },
    { id: "diamond", label: "ماسة VIP", emoji: "💎", tag: "تميز خاص" }
  ];

  const state = {
    recentGifts: [],
    lastSentAt: 0
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function findGift(giftId) {
    const key = String(giftId || "").trim().toLowerCase();
    return GIFT_CATALOG.find((g) => g.id === key || g.label === giftId) || GIFT_CATALOG[0];
  }

  function buildGiftAnnouncement(senderName, targetName, giftId) {
    const sender = plainName(senderName || "عضو") || "عضو";
    const target = plainName(targetName || "الجميع") || "الجميع";
    const gift = findGift(giftId);
    return `${gift.emoji} أرسل **${sender}** هدية (${gift.label}) إلى **${target}** — ${gift.tag}`;
  }

  function sendGift(senderName, targetName, giftId, cooldownMs = 2000) {
    const now = Date.now();
    if (now - state.lastSentAt < cooldownMs) {
      return { ok: false, reason: "cooldown" };
    }
    state.lastSentAt = now;

    const gift = findGift(giftId);
    const sender = plainName(senderName || "عضو") || "عضو";
    const target = plainName(targetName || "الجميع") || "الجميع";
    const announcement = buildGiftAnnouncement(sender, target, gift.id);

    const record = {
      id: "gift_" + now.toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      sender,
      target,
      giftId: gift.id,
      giftLabel: gift.label,
      emoji: gift.emoji,
      announcement,
      at: now
    };

    state.recentGifts.unshift(record);
    if (state.recentGifts.length > 100) {
      state.recentGifts.length = 100;
    }

    return { ok: true, gift: record };
  }

  function getRecentGifts(limit = 30) {
    const n = Math.max(1, Math.min(100, Number(limit) || 30));
    return state.recentGifts.slice(0, n);
  }

  window.GiftsReactionsGuard = {
    version: "1.0.0",
    GIFT_CATALOG,
    findGift,
    buildGiftAnnouncement,
    sendGift,
    getRecentGifts
  };
})();
