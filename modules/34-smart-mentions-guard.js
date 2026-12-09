;(function __ccSmartMentionsGuard() {
  if (window.SmartMentionsGuard && window.SmartMentionsGuard.version === "1.0.0") return;

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function escapeHtml(str) {
    if (typeof window.escapeHTML === "function") return window.escapeHTML(str);
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMentionTokenHtml(rawText) {
    const safe = escapeHtml(String(rawText || ""));
    const myClean = plainName(
      (window.currentUser && (window.currentUser.name || window.currentUser.displayName)) || ""
    );

    return safe.replace(/(^|\s)(@[^\s@<]+)/g, (full, lead, token) => {
      const cleanTarget = plainName(token.slice(1));
      const targetLower = cleanTarget.toLowerCase();
      const isSelf = Boolean(
        myClean &&
          targetLower &&
          (myClean.toLowerCase() === targetLower || myClean.toLowerCase().startsWith(targetLower + " "))
      );
      const bg = isSelf ? "rgba(245,158,11,0.3)" : "rgba(56,189,248,0.18)";
      const color = isSelf ? "#fde68a" : "#7dd3fc";
      const border = isSelf ? "rgba(245,158,11,0.65)" : "rgba(56,189,248,0.45)";
      const safeAttr = escapeHtml(cleanTarget);
      return `${lead}<span data-cc-mention-target="${safeAttr}" style="display:inline-block;padding:1px 7px;margin:0 1px;border-radius:999px;background:${bg};color:${color};border:1px solid ${border};font-weight:700;font-size:0.92em;cursor:pointer;">${token}</span>`;
    });
  }

  function refreshMentionChips(rootEl) {
    const scope =
      rootEl ||
      document.getElementById("messages-container") ||
      document.getElementById("room-messages") ||
      document.body;
    if (!scope) return;

    const nodes = scope.querySelectorAll(".msg-text, .message-text, [class*='message'] p, [class*='msg'] span, [data-msg-text]");
    nodes.forEach((el) => {
      if (el.closest("#cc-smart-mention-dropdown, #cc-smart-bots-admin-panel")) return;
      if (el.getAttribute("data-cc-mention-chip-ready") === "1") return;
      const txt = el.textContent || "";
      if (!txt.includes("@")) return;
      el.innerHTML = formatMentionTokenHtml(txt);
      el.setAttribute("data-cc-mention-chip-ready", "1");
    });
  }

  function repositionDropdownOnResize() {
    const dd = document.getElementById("cc-smart-mention-dropdown");
    if (!dd || dd.style.display === "none") return;
    const activeInput = document.activeElement;
    if (!activeInput || !activeInput.getBoundingClientRect) return;
    const rect = activeInput.getBoundingClientRect();
    const top = Math.max(8, rect.top - Math.min(250, dd.scrollHeight || 190) - 8);
    const left = Math.max(8, Math.min(window.innerWidth - 270, rect.left));
    dd.style.top = top + "px";
    dd.style.left = left + "px";
  }

  function init() {
    window.addEventListener("resize", repositionDropdownOnResize, { passive: true });
    refreshMentionChips();

    const observer = new MutationObserver(() => {
      refreshMentionChips();
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    setInterval(() => {
      refreshMentionChips();
      repositionDropdownOnResize();
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SmartMentionsGuard = {
    version: "1.0.0",
    formatMentionTokenHtml,
    refreshMentionChips
  };
})();
