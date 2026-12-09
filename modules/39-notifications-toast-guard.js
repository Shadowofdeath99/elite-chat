;(function __ccNotificationsToastGuard() {
  if (window.NotificationsToastGuard && window.NotificationsToastGuard.version === "1.0.0") return;

  const state = {
    recentToasts: new Map(),
    fallbackBox: null
  };

  function ensureFallbackBox() {
    if (state.fallbackBox) return state.fallbackBox;
    const box = document.createElement("div");
    box.id = "cc-toast-fallback-box";
    box.style.cssText = [
      "position:fixed",
      "top:18px",
      "left:50%",
      "transform:translateX(-50%)",
      "z-index:10010",
      "display:none",
      "max-width:90vw",
      "padding:10px 16px",
      "border-radius:12px",
      "background:#0f172a",
      "color:#fde68a",
      "border:1px solid rgba(245,158,11,0.55)",
      "box-shadow:0 12px 30px rgba(0,0,0,0.65)",
      "font-size:12px",
      "font-weight:700",
      "direction:rtl",
      "text-align:center"
    ].join(";");
    document.body.appendChild(box);
    state.fallbackBox = box;
    return box;
  }

  function showFallbackToast(msg) {
    const box = ensureFallbackBox();
    box.textContent = String(msg || "");
    box.style.display = "block";
    clearTimeout(box.__hideTimer);
    box.__hideTimer = setTimeout(() => {
      box.style.display = "none";
    }, 3200);
  }

  function notify(message, cooldownMs = 2500) {
    const clean = String(message || "").trim();
    if (!clean) return false;

    const now = Date.now();
    const last = state.recentToasts.get(clean) || 0;
    if (now - last < cooldownMs) return false;
    state.recentToasts.set(clean, now);

    if (typeof window.showToast === "function") {
      window.showToast(clean);
    } else {
      showFallbackToast(clean);
    }
    return true;
  }

  function hookExistingShowToast() {
    if (typeof window.showToast !== "function" || window.showToast.__ccToastGuarded) return;
    const orig = window.showToast.bind(window);
    const wrapped = function guardedShowToast(msg, ...rest) {
      const clean = String(msg || "").trim();
      if (!clean) return;
      const now = Date.now();
      const last = state.recentToasts.get(clean) || 0;
      if (now - last < 1800) return;
      state.recentToasts.set(clean, now);
      return orig(msg, ...rest);
    };
    wrapped.__ccToastGuarded = true;
    window.showToast = wrapped;
  }

  function init() {
    hookExistingShowToast();
    setInterval(hookExistingShowToast, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.ccNotify = notify;
  window.NotificationsToastGuard = {
    version: "1.0.0",
    notify
  };
})();
