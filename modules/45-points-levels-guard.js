;(function __ccPointsLevelsGuard() {
  if (window.PointsLevelsGuard && window.PointsLevelsGuard.version === "1.0.0") return;

  const state = {
    profiles: new Map()
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function computeLevel(points) {
    const pts = Math.max(0, Number(points) || 0);
    return Math.floor(pts / 100) + 1;
  }

  function resolveBadges(entry) {
    const badges = [];
    const pts = Number(entry.points || 0);
    const wins = Number(entry.gameWins || 0);
    const gifts = Number(entry.giftsSent || 0);

    if (pts >= 50) badges.push("عضو نشط ⚡");
    if (pts >= 250) badges.push("نجم الغرفة 🌟");
    if (wins >= 1) badges.push("بطل التحديات 🏆");
    if (gifts >= 1) badges.push("كريم النخبة 🎁");
    return badges;
  }

  function getOrCreate(userName) {
    const clean = plainName(userName || "عضو") || "عضو";
    if (!state.profiles.has(clean)) {
      state.profiles.set(clean, {
        name: clean,
        points: 0,
        gameWins: 0,
        giftsSent: 0,
        messagesCount: 0,
        updatedAt: Date.now()
      });
    }
    return state.profiles.get(clean);
  }

  function awardPoints(userName, delta, meta = {}) {
    const clean = plainName(userName || "عضو");
    if (!clean) return null;

    const amount = Number(delta || 0);
    if (!Number.isFinite(amount) || amount === 0) return null;

    const p = getOrCreate(clean);
    p.points = Math.max(0, p.points + amount);
    if (meta.gameWin) p.gameWins += 1;
    if (meta.giftSent) p.giftsSent += 1;
    if (meta.messageSent) p.messagesCount += 1;
    p.updatedAt = Date.now();

    return {
      name: p.name,
      points: p.points,
      level: computeLevel(p.points),
      badges: resolveBadges(p)
    };
  }

  function getLeaderboard(limit = 20) {
    const n = Math.max(1, Math.min(100, Number(limit) || 20));
    return Array.from(state.profiles.values())
      .map((p) => ({
        name: p.name,
        points: p.points,
        level: computeLevel(p.points),
        badges: resolveBadges(p)
      }))
      .sort((a, b) => b.points - a.points || b.level - a.level)
      .slice(0, n);
  }

  window.PointsLevelsGuard = {
    version: "1.0.0",
    computeLevel,
    resolveBadges,
    awardPoints,
    getLeaderboard
  };
})();
