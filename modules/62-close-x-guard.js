;(function __ccCloseXGuard() {
  if (window.CloseXGuard && window.CloseXGuard.version === "1.0.0") return;

  const STYLE_ID = "cc-close-x-guard-style";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .cc-close-x-btn {
        width: 30px;
        height: 30px;
        border-radius: 9px;
        border: 1px solid rgba(212, 175, 55, 0.35);
        background: rgba(20, 23, 30, 0.9);
        color: #f5c542;
        font-size: 17px;
        font-weight: 700;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: transform 0.16s ease, background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }
      .cc-close-x-btn:hover {
        background: rgba(212, 175, 55, 0.18);
        border-color: #f5c542;
        color: #fff3c4;
        transform: scale(1.05);
      }
      .cc-close-x-btn:active {
        transform: scale(0.95);
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(239, 68, 68, 0.7);
        color: #fca5a5;
      }
      .cc-close-x-btn:focus-visible {
        outline: 2px solid #f5c542;
        outline-offset: 2px;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function closeTarget(targetEl) {
    if (!targetEl) return;
    const closeBtn = targetEl.querySelector("[data-close], .close, .modal-close, .btn-close");
    if (closeBtn && !closeBtn.classList.contains("cc-close-x-btn")) {
      closeBtn.click();
      return;
    }
    targetEl.classList.add("hidden");
    targetEl.classList.remove("open", "show", "active");
    if (getComputedStyle(targetEl).display !== "none" && targetEl.classList.contains("hidden")) {
      targetEl.style.display = "none";
    }
  }

  function attachCloseX(targetEl, onClose) {
    if (!targetEl || !(targetEl instanceof Element)) return;
    if (targetEl.querySelector(".cc-close-x-btn")) return;

    injectStyles();

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cc-close-x-btn";
    btn.setAttribute("aria-label", "إغلاق");
    btn.setAttribute("title", "إغلاق");
    btn.innerHTML = "&times;";

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof onClose === "function") {
        onClose(targetEl);
      } else {
        closeTarget(targetEl);
      }
    });

    const header = targetEl.querySelector(":scope > .modal-header, :scope > .panel-header, :scope > header");
    (header || targetEl).appendChild(btn);
  }

  function scanAndAttach() {
    const candidates = new Set();

    document.querySelectorAll(".modal, [role='dialog'], [data-closable]").forEach((el) => {
      candidates.add(el);
    });

    document.querySelectorAll("div, section, aside").forEach((el) => {
      if (el.id === "root" || el.id === "app" || el.children.length > 15) return;
      const txt = (el.textContent || "").trim();
      if (txt.includes("راديو النخبة") || txt.includes("بدء البث من زر DJ")) {
        const bar = el.closest("[class*='radio'], [class*='bar'], [class*='banner']") || el;
        candidates.add(bar);
      }
    });

    candidates.forEach((el) => attachCloseX(el));
  }

  function init() {
    injectStyles();
    scanAndAttach();

    if (document.body && typeof MutationObserver === "function") {
      const obs = new MutationObserver(() => {
        scanAndAttach();
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  window.CloseXGuard = {
    version: "1.0.0",
    attachCloseX,
    scanAndAttach
  };
})();
