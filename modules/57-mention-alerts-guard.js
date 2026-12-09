;(function __ccMentionAlertsGuard() {
  if (window.MentionAlertsGuard && window.MentionAlertsGuard.version === "1.0.0") return;

  const STORAGE_KEY = "__cc_mention_alerts_v1";

  const state = {
    enabled: true,
    soundEnabled: true,
    lastAlertAt: 0
  };

  function plainName(val) {
    if (typeof window.ccPlainDisplayName === "function") {
      return window.ccPlainDisplayName(val || "");
    }
    return String(val || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.enabled === "boolean") state.enabled = parsed.enabled;
        if (typeof parsed.soundEnabled === "boolean") state.soundEnabled = parsed.soundEnabled;
      }
    } catch (_) {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        enabled: state.enabled,
        soundEnabled: state.soundEnabled
      }));
    } catch (_) {}
  }

  function getCurrentUserName() {
    const u = window.currentUser || window.__ccCurrentUser || null;
    const raw = (u && (u.name || u.displayName)) || "";
    return plainName(raw);
  }

  function isFocusMuted() {
    if (!window.MoodStatusGuard || typeof window.MoodStatusGuard.getStatus !== "function") {
      return false;
    }
    const st = window.MoodStatusGuard.getStatus();
    return Boolean(st && st.focusMode === "focus");
  }

  function playSoftChime() {
    if (!state.soundEnabled || isFocusMuted()) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.23);
      setTimeout(() => {
        if (ctx && typeof ctx.close === "function") ctx.close().catch(() => {});
      }, 350);
    } catch (_) {}
  }

  function checkMessageForMention(messageText, senderName = "") {
    if (!state.enabled) return { mentioned: false };
    const me = getCurrentUserName();
    const cleanMsg = String(messageText || "").trim();
    if (!me || me.length < 2 || !cleanMsg) return { mentioned: false };

    const sender = plainName(senderName || "");
    if (sender && sender.toLowerCase() === me.toLowerCase()) {
      return { mentioned: false, reason: "self_message" };
    }

    const lowerMsg = cleanMsg.toLowerCase();
    const lowerMe = me.toLowerCase();
    const matched = lowerMsg.includes("@" + lowerMe) || lowerMsg.includes(lowerMe);
    if (!matched) return { mentioned: false };

    const now = Date.now();
    if (now - state.lastAlertAt < 2500) {
      return { mentioned: true, throttled: true };
    }
    state.lastAlertAt = now;

    if (!isFocusMuted()) {
      playSoftChime();
      if (typeof window.ccNotify === "function") {
        window.ccNotify(`🔔 منشن لك من ${sender || "عضو"}: ${cleanMsg.slice(0, 80)}`);
      }
    }

    return {
      mentioned: true,
      sender: sender || "عضو",
      mutedByFocus: isFocusMuted()
    };
  }

  function setOptions(opts = {}) {
    if (typeof opts.enabled === "boolean") state.enabled = opts.enabled;
    if (typeof opts.soundEnabled === "boolean") state.soundEnabled = opts.soundEnabled;
    savePrefs();
    return { enabled: state.enabled, soundEnabled: state.soundEnabled };
  }

  function init() {
    loadPrefs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.MentionAlertsGuard = {
    version: "1.0.0",
    checkMessageForMention,
    playSoftChime,
    setOptions,
    getOptions: () => ({ enabled: state.enabled, soundEnabled: state.soundEnabled })
  };
})();
