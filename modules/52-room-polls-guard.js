;(function __ccRoomPollsGuard() {
  if (window.RoomPollsGuard && window.RoomPollsGuard.version === "1.0.0") return;

  const state = {
    currentPoll: null,
    history: []
  };

  function cleanText(val, maxLen = 140) {
    return String(val || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, maxLen)
      .trim();
  }

  function voterKey(voterIdOrName) {
    const raw =
      typeof window.ccPlainDisplayName === "function"
        ? window.ccPlainDisplayName(voterIdOrName || "")
        : cleanText(voterIdOrName || "", 80);
    return raw.toLowerCase();
  }

  function createPoll(question, options) {
    const q = cleanText(question, 180);
    const list = Array.isArray(options)
      ? options.map((opt) => cleanText(opt, 80)).filter(Boolean).slice(0, 6)
      : [];

    if (!q || list.length < 2) {
      return { ok: false, reason: "invalid_poll_input" };
    }

    if (state.currentPoll && state.currentPoll.isOpen) {
      state.currentPoll.isOpen = false;
      state.currentPoll.closedAt = Date.now();
      state.history.unshift(state.currentPoll);
      if (state.history.length > 30) state.history.length = 30;
    }

    const poll = {
      id: "poll_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      question: q,
      options: list.map((label, idx) => ({
        index: idx,
        label,
        votes: 0
      })),
      voters: new Map(),
      isOpen: true,
      createdAt: Date.now(),
      closedAt: null
    };

    state.currentPoll = poll;
    if (typeof window.ccNotify === "function") {
      window.ccNotify("تم فتح استطلاع جديد: " + q);
    }
    return { ok: true, poll: getResults() };
  }

  function vote(voterIdOrName, optionIndex) {
    const poll = state.currentPoll;
    if (!poll || !poll.isOpen) {
      return { ok: false, reason: "no_open_poll" };
    }

    const idx = Number(optionIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= poll.options.length) {
      return { ok: false, reason: "invalid_option" };
    }

    const key = voterKey(voterIdOrName || "guest");
    if (!key) {
      return { ok: false, reason: "invalid_voter" };
    }

    const prevIdx = poll.voters.get(key);
    if (prevIdx === idx) {
      return { ok: false, reason: "already_voted_same_option" };
    }

    if (typeof prevIdx === "number" && poll.options[prevIdx]) {
      poll.options[prevIdx].votes = Math.max(0, poll.options[prevIdx].votes - 1);
    }

    poll.options[idx].votes += 1;
    poll.voters.set(key, idx);

    return { ok: true, results: getResults() };
  }

  function closePoll() {
    const poll = state.currentPoll;
    if (!poll) return { ok: false, reason: "no_poll" };
    poll.isOpen = false;
    poll.closedAt = Date.now();
    state.history.unshift(poll);
    if (state.history.length > 30) state.history.length = 30;
    return { ok: true, results: getResults() };
  }

  function getResults() {
    const poll = state.currentPoll;
    if (!poll) return null;

    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
    return {
      id: poll.id,
      question: poll.question,
      isOpen: poll.isOpen,
      totalVotes,
      options: poll.options.map((opt) => ({
        index: opt.index,
        label: opt.label,
        votes: opt.votes,
        percentage: totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0
      }))
    };
  }

  window.RoomPollsGuard = {
    version: "1.0.0",
    createPoll,
    vote,
    closePoll,
    getResults,
    getHistoryCount: () => state.history.length
  };
})();
