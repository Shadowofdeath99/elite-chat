;(function __ccMediaAudioGuard() {
  if (window.MediaAudioGuard && window.MediaAudioGuard.version === "1.0.0") return;

  function isSafeMediaUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return false;
    if (/^\s*javascript:/i.test(raw) || /^\s*vbscript:/i.test(raw)) return false;
    if (/^\s*data:image\/(png|jpeg|jpg|gif|webp);base64,/i.test(raw)) return true;
    return /^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(raw);
  }

  function normalizeMediaElements(rootEl) {
    const scope = rootEl || document.body;
    if (!scope) return;

    scope.querySelectorAll("img").forEach((img) => {
      if (img.closest("#cc-smart-mention-dropdown, #cc-smart-bots-admin-panel")) return;
      const src = img.getAttribute("src") || "";
      if (src && !isSafeMediaUrl(src)) {
        img.removeAttribute("src");
        return;
      }

      if (!img.style.maxWidth) img.style.maxWidth = "100%";
      if (!img.style.height) img.style.height = "auto";
      if (img.closest(".msg-item, .message-item, .chat-message, [class*='message']")) {
        if (!img.style.maxHeight) img.style.maxHeight = "260px";
        if (!img.style.objectFit) img.style.objectFit = "contain";
      }
    });

    scope.querySelectorAll("audio, video").forEach((media) => {
      if (!media.style.maxWidth) media.style.maxWidth = "100%";
    });
  }

  function init() {
    normalizeMediaElements();
    const observer = new MutationObserver(() => normalizeMediaElements());
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
    setInterval(() => normalizeMediaElements(), 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.MediaAudioGuard = {
    version: "1.0.0",
    isSafeMediaUrl,
    normalizeMediaElements
  };
})();
