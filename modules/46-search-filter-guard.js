;(function __ccSearchFilterGuard() {
  if (window.SearchFilterGuard && window.SearchFilterGuard.version === "1.0.0") return;

  const state = {
    activeQuery: ""
  };

  function getMessagesContainer() {
    return (
      document.getElementById("messages-container") ||
      document.getElementById("room-messages") ||
      document.querySelector("[id*='messages'][class*='overflow'], [class*='messages-list']")
    );
  }

  function getMessageItems(container) {
    if (!container) return [];
    const items = container.querySelectorAll(".msg-item, .message-item, .chat-message, [class*='message'], > div");
    return Array.from(items).filter((el) => el.parentElement === container || el.matches(".msg-item, .message-item, .chat-message"));
  }

  function applyMessageFilter(query) {
    const q = String(query || "").trim().toLowerCase();
    state.activeQuery = q;

    const container = getMessagesContainer();
    const items = getMessageItems(container);
    let matchedCount = 0;

    items.forEach((el) => {
      if (!q) {
        el.style.display = "";
        el.style.outline = "";
        matchedCount += 1;
        return;
      }

      const text = (el.textContent || "").toLowerCase();
      const isMatch = text.includes(q);
      el.style.display = isMatch ? "" : "none";
      el.style.outline = isMatch ? "1px solid rgba(245,158,11,0.55)" : "";
      if (isMatch) matchedCount += 1;
    });

    return {
      query: q,
      total: items.length,
      matchedCount
    };
  }

  function clearMessageFilter() {
    return applyMessageFilter("");
  }

  function filterOnlineUsers(query) {
    const q = String(query || "").trim().toLowerCase();
    const list = Array.isArray(window.__ccOnlineUsers)
      ? window.__ccOnlineUsers
      : (Array.isArray(window.allOnlineUsers) ? window.allOnlineUsers : []);

    if (!q) return list.slice();
    return list.filter((u) => {
      if (!u) return false;
      const name = String(u.name || u.displayName || "").toLowerCase();
      const rank = String(u.rank || "").toLowerCase();
      const status = String(u.status || "").toLowerCase();
      return name.includes(q) || rank.includes(q) || status.includes(q);
    });
  }

  window.SearchFilterGuard = {
    version: "1.0.0",
    applyMessageFilter,
    clearMessageFilter,
    filterOnlineUsers,
    getActiveQuery: () => state.activeQuery
  };
})();
