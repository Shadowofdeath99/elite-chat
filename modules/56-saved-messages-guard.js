;(function __ccSavedMessagesGuard() {
  if (window.SavedMessagesGuard && window.SavedMessagesGuard.version === "1.0.0") return;

  const STORAGE_KEY = "__cc_saved_messages_v1";

  const state = {
    items: []
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function cleanText(val, maxLen = 500) {
    return String(val || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, maxLen)
      .trim();
  }

  function loadItems() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.items = parsed
          .map((item) => ({
            id: cleanText(item.id || "", 50),
            author: plainName(item.author || "عضو") || "عضو",
            text: cleanText(item.text || "", 500),
            savedAt: Number(item.savedAt) || Date.now()
          }))
          .filter((x) => x.id && x.text)
          .slice(0, 100);
      }
    } catch (_) {}
  }

  function saveItems() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch (_) {}
  }

  function saveMessage(text, authorName = "") {
    const cleanBody = cleanText(text, 500);
    if (!cleanBody) return { ok: false, reason: "empty_text" };

    const author = plainName(authorName || "عضو") || "عضو";
    const duplicate = state.items.find((item) => item.text === cleanBody && item.author === author);
    if (duplicate) {
      return { ok: true, duplicate: true, item: Object.assign({}, duplicate) };
    }

    const entry = {
      id: "saved_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      author,
      text: cleanBody,
      savedAt: Date.now()
    };

    state.items.unshift(entry);
    if (state.items.length > 100) {
      state.items.length = 100;
    }
    saveItems();

    if (typeof window.ccNotify === "function") {
      window.ccNotify("تم حفظ الرسالة في المفضلة");
    }

    return { ok: true, item: Object.assign({}, entry) };
  }

  function removeSavedMessage(id) {
    const target = String(id || "").trim();
    if (!target) return false;
    const before = state.items.length;
    state.items = state.items.filter((item) => item.id !== target);
    if (state.items.length !== before) {
      saveItems();
      return true;
    }
    return false;
  }

  function getSavedMessages(limit = 50) {
    const n = Math.max(1, Math.min(100, Number(limit) || 50));
    return state.items.slice(0, n).map((item) => Object.assign({}, item));
  }

  function searchSavedMessages(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return getSavedMessages(50);
    return state.items
      .filter((item) => {
        const hay = `${item.author} ${item.text}`.toLowerCase();
        return hay.includes(q);
      })
      .map((item) => Object.assign({}, item));
  }

  function init() {
    loadItems();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SavedMessagesGuard = {
    version: "1.0.0",
    saveMessage,
    removeSavedMessage,
    getSavedMessages,
    searchSavedMessages
  };
})();
