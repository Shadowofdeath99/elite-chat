;(function __ccKeyboardShortcutsGuard() {
  if (window.KeyboardShortcutsGuard && window.KeyboardShortcutsGuard.version === "1.0.0") return;

  function focusMessageInput() {
    const input =
      document.getElementById("message-input") ||
      document.getElementById("chat-input") ||
      document.querySelector("textarea[placeholder*='اكتب'], input[placeholder*='اكتب'], textarea, input[type='text']");
    if (input && typeof input.focus === "function") {
      input.focus();
      return true;
    }
    return false;
  }

  function handleKeyDown(ev) {
    if (!ev) return;

    if (ev.key === "Escape") {
      const dd = document.getElementById("cc-smart-mention-dropdown");
      if (dd && dd.style.display !== "none") {
        dd.style.display = "none";
      }
      if (window.SearchFilterGuard && typeof window.SearchFilterGuard.getActiveQuery === "function") {
        if (window.SearchFilterGuard.getActiveQuery()) {
          window.SearchFilterGuard.clearMessageFilter();
          if (typeof window.ccNotify === "function") {
            window.ccNotify("تم مسح فلتر البحث");
          }
        }
      }
      return;
    }

    if (!ev.altKey || ev.ctrlKey || ev.metaKey) return;

    const key = String(ev.key || "").toLowerCase();
    if (key === "m") {
      ev.preventDefault();
      focusMessageInput();
    } else if (key === "j") {
      ev.preventDefault();
      if (window.RoomsLiveChatGuard && typeof window.RoomsLiveChatGuard.scrollToBottom === "function") {
        window.RoomsLiveChatGuard.scrollToBottom(true);
      }
    } else if (key === "b") {
      ev.preventDefault();
      if (typeof window.openSmartBotsPanel === "function") {
        window.openSmartBotsPanel();
      } else if (window.SmartBotEngineGuard && typeof window.SmartBotEngineGuard.openPanel === "function") {
        window.SmartBotEngineGuard.openPanel();
      }
    }
  }

  function init() {
    document.addEventListener("keydown", handleKeyDown);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.KeyboardShortcutsGuard = {
    version: "1.0.0",
    focusMessageInput
  };
})();
