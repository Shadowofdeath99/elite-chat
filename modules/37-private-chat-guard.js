;(function __ccPrivateChatGuard() {
  if (window.PrivateChatGuard && window.PrivateChatGuard.version === "1.0.0") return;

  const state = {
    lastDmText: "",
    lastDmAt: 0
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function buildThreadKey(uidA, uidB) {
    const a = String(uidA || "").trim();
    const b = String(uidB || "").trim();
    if (!a || !b) return "";
    return [a, b].sort().join("__");
  }

  function canSendPrivateMessage(text) {
    const cleanText = String(text || "").trim();
    if (!cleanText) return { ok: false, reason: "empty" };

    const now = Date.now();
    if (cleanText === state.lastDmText && now - state.lastDmAt < 1800) {
      return { ok: false, reason: "duplicate" };
    }

    state.lastDmText = cleanText;
    state.lastDmAt = now;
    return { ok: true, text: cleanText };
  }

  function hookPrivateChatSend() {
    const targetObj = window.PrivateChatModule || window.DmModule;
    if (!targetObj || typeof targetObj.sendMessage !== "function" || targetObj.__ccDmGuardHooked) return;

    const origSend = targetObj.sendMessage.bind(targetObj);
    targetObj.sendMessage = async function guardedDmSend(text, ...rest) {
      const check = canSendPrivateMessage(text);
      if (!check.ok) {
        if (check.reason === "duplicate" && typeof window.showToast === "function") {
          window.showToast("⏳ تم منع تكرار نفس الرسالة الخاصة سريعاً");
        }
        return;
      }
      return origSend(text, ...rest);
    };
    targetObj.__ccDmGuardHooked = true;
  }

  function init() {
    hookPrivateChatSend();
    setInterval(hookPrivateChatSend, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.PrivateChatGuard = {
    version: "1.0.0",
    buildThreadKey,
    canSendPrivateMessage,
    plainName
  };
})();
