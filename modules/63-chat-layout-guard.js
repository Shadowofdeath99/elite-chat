;(function __ccChatLayoutGuard() {
  if (window.ChatLayoutGuard && window.ChatLayoutGuard.version === "1.0.0") return;

  const STYLE_ID = "cc-chat-layout-guard-style";

  function applyLayoutStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      main,
      #chat-main,
      .chat-main,
      [class*="chat-area"] {
        display: flex !important;
        flex-direction: column !important;
        min-height: 0 !important;
        height: 100% !important;
      }

      #messages-container {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        width: 100% !important;
        padding-bottom: 10px !important;
        box-sizing: border-box !important;
      }

      #cc-img-controls-wrap {
        display: inline-flex !important;
        align-items: center !important;
        gap: 3px !important;
        flex-shrink: 0 !important;
      }

      #cc-img-mode-select,
      #cc-img-duration-select {
        height: 30px !important;
        max-width: 78px !important;
        font-size: 10.5px !important;
        padding: 0 4px !important;
        border-radius: 7px !important;
      }

      #chat-msg-input,
      #message-input {
        min-width: 110px !important;
        flex: 1 1 auto !important;
      }

      @media (max-width: 768px) {
        #cc-img-mode-select {
          max-width: 66px !important;
        }
        #cc-img-duration-select {
          max-width: 58px !important;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function tuneComposer() {
    const input = document.getElementById("chat-msg-input") || document.getElementById("message-input");
    const form = input ? input.closest("form") : null;
    if (form) {
      form.style.display = "flex";
      form.style.alignItems = "center";
      form.style.gap = "6px";
      form.style.flexWrap = "nowrap";
      form.style.width = "100%";
    }
    if (window.MediaEphemeralModule && typeof window.MediaEphemeralModule.ensureComposerControls === "function") {
      window.MediaEphemeralModule.ensureComposerControls();
    }
  }

  function init() {
    applyLayoutStyles();
    tuneComposer();

    if (document.body && typeof MutationObserver === "function") {
      const obs = new MutationObserver(() => {
        tuneComposer();
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  window.ChatLayoutGuard = {
    version: "1.0.0",
    tuneComposer
  };
})();
