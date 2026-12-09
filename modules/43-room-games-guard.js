;(function __ccRoomGamesGuard() {
  if (window.RoomGamesGuard && window.RoomGamesGuard.version === "1.0.0") return;

  const TRIVIA_BANK = [
    { q: "ما هي عاصمة مصر؟", a: ["القاهرة", "cairo"] },
    { q: "كم عدد أيام الأسبوع؟", a: ["7", "سبعة"] },
    { q: "ما هو أكبر كوكب في المجموعة الشمسية؟", a: ["المشتري", "jupiter"] },
    { q: "ما لون السماء الصافية نهاراً؟", a: ["أزرق", "ازرق", "blue"] },
    { q: "كم عدد شهور السنة الميلادية؟", a: ["12", "اثنا عشر", "اثني عشر"] }
  ];

  const state = {
    activeRound: null,
    scores: new Map(),
    usedIndexes: new Set(),
    lastRoundEndedAt: 0
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function pickQuestion() {
    if (state.usedIndexes.size >= TRIVIA_BANK.length) {
      state.usedIndexes.clear();
    }
    const available = [];
    for (let i = 0; i < TRIVIA_BANK.length; i++) {
      if (!state.usedIndexes.has(i)) available.push(i);
    }
    const chosenIdx = available[Math.floor(Math.random() * available.length)];
    state.usedIndexes.add(chosenIdx);
    return TRIVIA_BANK[chosenIdx];
  }

  function startTriviaRound(cooldownMs = 10000) {
    const now = Date.now();
    if (state.activeRound) {
      return { ok: false, reason: "round_active", question: state.activeRound.q };
    }
    if (now - state.lastRoundEndedAt < cooldownMs) {
      return { ok: false, reason: "cooldown" };
    }

    const item = pickQuestion();
    state.activeRound = {
      q: item.q,
      answers: item.a.map((x) => x.toLowerCase().trim()),
      startedAt: now
    };
    return { ok: true, question: item.q };
  }

  function submitAnswer(playerName, answerText) {
    if (!state.activeRound) return { matched: false, reason: "no_active_round" };

    const normalized = String(answerText || "").toLowerCase().trim();
    if (!normalized) return { matched: false, reason: "empty" };

    const isMatch = state.activeRound.answers.some((ans) => normalized === ans);
    if (!isMatch) return { matched: false, reason: "wrong" };

    const winner = plainName(playerName || "لاعب") || "لاعب";
    const prevScore = state.scores.get(winner) || 0;
    const nextScore = prevScore + 1;
    state.scores.set(winner, nextScore);

    state.activeRound = null;
    state.lastRoundEndedAt = Date.now();

    return {
      matched: true,
      winner,
      score: nextScore
    };
  }

  function getScoreboard() {
    return Array.from(state.scores.entries())
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
  }

  window.RoomGamesGuard = {
    version: "1.0.0",
    startTriviaRound,
    submitAnswer,
    getScoreboard,
    getActiveRound: () => (state.activeRound ? state.activeRound.q : null)
  };
})();
