;(function __ccRoomsLiveChatGuard() {
  if (window.RoomsLiveChatGuard && window.RoomsLiveChatGuard.version === "1.0.0") return;

  const state = {
    lastSentText: "",
    lastSentAt: 0,
    newMsgsWhileScrolledUp: 0,
    jumpBtnEl: null
  };

  function getMessagesContainer() {
    return (
      document.getElementById("messages-container") ||
      document.getElementById("room-messages") ||
      document.querySelector("[id*='messages'][class*='overflow'], [class*='messages-list']")
    );
  }

  function isNearBottom(container, threshold = 140) {
    if (!container) return true;
    return container.scrollHeight - container.scrollTop - container.clientHeight <= threshold;
  }

  function scrollToBottom(smooth = true) {
    const container = getMessagesContainer();
    if (!container) return;
    try {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: smooth ? "smooth" : "auto"
      });
    } catch (_) {
      container.scrollTop = container.scrollHeight;
    }
    state.newMsgsWhileScrolledUp = 0;
    updateJumpButton();
  }

  function ensureJumpButton() {
    if (state.jumpBtnEl) return state.jumpBtnEl;
    const btn = document.createElement("button");
    btn.id = "cc-jump-latest-btn";
    btn.type = "button";
    btn.style.cssText = [
      "position:fixed",
      "bottom:84px",
      "left:20px",
      "z-index:9995",
      "display:none",
      "align-items:center",
      "gap:6px",
      "padding:7px 14px",
      "border-radius:999px",
      "border:1px solid rgba(245,158,11,0.55)",
      "background:#0f172a",
      "color:#fbbf24",
      "font-size:12px",
      "font-weight:800",
      "cursor:pointer",
      "box-shadow:0 8px 24px rgba(0,0,0,0.55)",
      "direction:rtl"
    ].join(";");
    btn.textContent = "↓ آخر الرسائل";
    btn.addEventListener("click", () => scrollToBottom(true));
    document.body.appendChild(btn);
    state.jumpBtnEl = btn;
    return btn;
  }

  function updateJumpButton() {
    const btn = ensureJumpButton();
    const container = getMessagesContainer();
    if (!container) {
      btn.style.display = "none";
      return;
    }

    if (isNearBottom(container)) {
      state.newMsgsWhileScrolledUp = 0;
      btn.style.display = "none";
    } else {
      btn.textContent = state.newMsgsWhileScrolledUp > 0
        ? `↓ رسائل جديدة (${state.newMsgsWhileScrolledUp})`
        : "↓ آخر الرسائل";
      btn.style.display = "inline-flex";
    }
  }

  function hookRoomSendGuard() {
    if (!window.RoomsChatModule || typeof window.RoomsChatModule.sendMessage !== "function") return;
    if (window.RoomsChatModule.__ccRoomsLiveGuardHooked) return;

    const origSend = window.RoomsChatModule.sendMessage.bind(window.RoomsChatModule);
    window.RoomsChatModule.sendMessage = async function guardedSendMessage(text, ...rest) {
      const normalized = String(text || "").trim();
      if (!normalized) {
        return;
      }

      const now = Date.now();
      if (normalized === state.lastSentText && now - state.lastSentAt < 1800) {
        if (typeof window.showToast === "function") {
          window.showToast("⏳ تم منع إرسال نفس الرسالة بشكل مكرر");
        }
        return;
      }

      state.lastSentText = normalized;
      state.lastSentAt = now;

      const result = await origSend(text, ...rest);
      setTimeout(() => scrollToBottom(true), 100);
      return result;
    };

    window.RoomsChatModule.__ccRoomsLiveGuardHooked = true;
  }

  function observeNewMessages() {
    const container = getMessagesContainer();
    if (!container || container.getAttribute("data-cc-live-observer") === "1") return;
    container.setAttribute("data-cc-live-observer", "1");

    container.addEventListener("scroll", updateJumpButton, { passive: true });

    const observer = new MutationObserver((mutations) => {
      let added = 0;
      mutations.forEach((m) => {
        if (m.addedNodes && m.addedNodes.length) added += m.addedNodes.length;
      });
      if (!added) return;

      if (isNearBottom(container)) {
        state.newMsgsWhileScrolledUp = 0;
        setTimeout(() => scrollToBottom(false), 60);
      } else {
        state.newMsgsWhileScrolledUp += added;
        updateJumpButton();
      }
    });

    observer.observe(container, { childList: true, subtree: false });
  }

  function init() {
    hookRoomSendGuard();
    observeNewMessages();
    updateJumpButton();

    setInterval(() => {
      hookRoomSendGuard();
      observeNewMessages();
      updateJumpButton();
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.RoomsLiveChatGuard = {
    version: "1.0.0",
    scrollToBottom,
    updateJumpButton
  };
})();
