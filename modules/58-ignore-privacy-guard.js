;(function __ccIgnorePrivacyGuard() {
  if (window.IgnorePrivacyGuard && window.IgnorePrivacyGuard.version === "1.0.0") return;

  const STORAGE_KEY = "__cc_ignored_users_v1";

  const state = {
    ignored: new Set(),
    observer: null
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function normKey(val) {
    return plainName(val || "").toLowerCase();
  }

  function getCurrentUserKey() {
    const u = window.currentUser || window.__ccCurrentUser || null;
    const raw = (u && (u.name || u.displayName)) || "";
    return normKey(raw);
  }

  function loadList() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        state.ignored.clear();
        arr.slice(0, 200).forEach((item) => {
          const clean = plainName(item);
          if (clean) state.ignored.add(clean);
        });
      }
    } catch (_) {}
  }

  function saveList() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(state.ignored)));
    } catch (_) {}
  }

  function isIgnored(targetName) {
    const key = normKey(targetName);
    if (!key) return false;
    for (const entry of state.ignored) {
      if (normKey(entry) === key) return true;
    }
    return false;
  }

  function ignoreUser(targetName) {
    const clean = plainName(targetName);
    const key = normKey(clean);
    if (!clean || !key) return { ok: false, reason: "invalid_name" };

    const meKey = getCurrentUserKey();
    if (meKey && meKey === key) {
      return { ok: false, reason: "cannot_ignore_self" };
    }

    if (isIgnored(clean)) {
      return { ok: true, duplicate: true, name: clean };
    }

    state.ignored.add(clean);
    saveList();
    applyIgnoreFilter();

    if (typeof window.ccNotify === "function") {
      window.ccNotify("تمت إضافة " + clean + " إلى قائمة التجاهل");
    }

    return { ok: true, name: clean };
  }

  function unignoreUser(targetName) {
    const key = normKey(targetName);
    if (!key) return false;

    let removedName = "";
    for (const entry of Array.from(state.ignored)) {
      if (normKey(entry) === key) {
        removedName = entry;
        state.ignored.delete(entry);
      }
    }

    if (!removedName) return false;
    saveList();
    applyIgnoreFilter();

    if (typeof window.ccNotify === "function") {
      window.ccNotify("تمت إزالة " + removedName + " من قائمة التجاهل");
    }
    return true;
  }

  function getIgnoredList() {
    return Array.from(state.ignored);
  }

  function getMessagesContainer() {
    return (
      document.getElementById("messages-container") ||
      document.getElementById("room-messages") ||
      document.querySelector("[id*='messages'][class*='overflow'], [class*='messages-list']")
    );
  }

  function applyIgnoreFilter() {
    const container = getMessagesContainer();
    if (!container) return 0;

    const keys = Array.from(state.ignored).map((x) => normKey(x)).filter(Boolean);
    const nodes = container.querySelectorAll(".msg-item, .message-item, .chat-message, :scope > div");
    let hiddenCount = 0;

    nodes.forEach((el) => {
      const senderAttr = el.getAttribute("data-sender") || el.getAttribute("data-author") || el.getAttribute("data-user") || "";
      const authorEl = el.querySelector(".msg-author, .message-author, .sender-name, [class*='author'], [class*='sender']");
      const candidateText = senderAttr || (authorEl ? authorEl.textContent : "") || "";
      const candidateKey = normKey(candidateText);

      const shouldHide = candidateKey && keys.some((k) => candidateKey === k || candidateKey.includes(k));
      if (shouldHide) {
        if (el.dataset.ccHiddenByIgnore !== "1") {
          el.dataset.ccPrevDisplay = el.style.display || "";
          el.dataset.ccHiddenByIgnore = "1";
          el.style.display = "none";
        }
        hiddenCount += 1;
      } else if (el.dataset.ccHiddenByIgnore === "1") {
        el.style.display = el.dataset.ccPrevDisplay || "";
        delete el.dataset.ccHiddenByIgnore;
        delete el.dataset.ccPrevDisplay;
      }
    });

    return hiddenCount;
  }

  function startObserver() {
    const container = getMessagesContainer();
    if (!container || typeof MutationObserver !== "function") return;
    if (state.observer) state.observer.disconnect();

    state.observer = new MutationObserver(() => {
      if (state.ignored.size > 0) {
        applyIgnoreFilter();
      }
    });

    state.observer.observe(container, { childList: true, subtree: true });
  }

  function init() {
    loadList();
    applyIgnoreFilter();
    startObserver();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.IgnorePrivacyGuard = {
    version: "1.0.0",
    ignoreUser,
    unignoreUser,
    isIgnored,
    getIgnoredList,
    applyIgnoreFilter
  };
})();
