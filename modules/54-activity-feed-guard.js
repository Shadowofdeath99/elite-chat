;(function __ccActivityFeedGuard() {
  if (window.ActivityFeedGuard && window.ActivityFeedGuard.version === "1.0.0") return;

  const state = {
    events: []
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function cleanSummary(val, maxLen = 180) {
    return String(val || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, maxLen)
      .trim();
  }

  function recordEvent(category, summary, actorName = "") {
    const text = cleanSummary(summary, 180);
    if (!text) return null;

    const actor =
      plainName(
        actorName ||
          (window.currentUser && (window.currentUser.name || window.currentUser.displayName)) ||
          ""
      ) || "النظام";

    const entry = {
      id: "act_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      category: cleanSummary(category || "general", 40) || "general",
      actor,
      summary: text,
      at: Date.now()
    };

    state.events.unshift(entry);
    if (state.events.length > 150) {
      state.events.length = 150;
    }

    return Object.assign({}, entry);
  }

  function getRecentEvents(limit = 40) {
    const n = Math.max(1, Math.min(150, Number(limit) || 40));
    return state.events.slice(0, n).map((e) => Object.assign({}, e));
  }

  function buildDailyDigest() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayTs = startOfToday.getTime();

    const todayEvents = state.events.filter((e) => e.at >= todayTs);
    const actorCounts = new Map();

    todayEvents.forEach((ev) => {
      if (ev.actor && ev.actor !== "النظام") {
        actorCounts.set(ev.actor, (actorCounts.get(ev.actor) || 0) + 1);
      }
    });

    const topActors = Array.from(actorCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      date: startOfToday.toISOString().slice(0, 10),
      totalTodayEvents: todayEvents.length,
      totalBufferedEvents: state.events.length,
      topActors,
      latestEvents: todayEvents.slice(0, 10)
    };
  }

  window.ActivityFeedGuard = {
    version: "1.0.0",
    recordEvent,
    getRecentEvents,
    buildDailyDigest
  };
})();
