;(function __ccMoodStatusGuard() {
  if (window.MoodStatusGuard && window.MoodStatusGuard.version === "1.0.0") return;

  const STORAGE_KEY = "__cc_mood_status_v1";

  const MOOD_PRESETS = [
    { id: "chill", emoji: "☕", label: "مروّق ورايق" },
    { id: "work", emoji: "💻", label: "منشغل في شغل" },
    { id: "chat", emoji: "💬", label: "جاهز للدردشة" },
    { id: "creative", emoji: "✨", label: "في مود إبداعي" },
    { id: "quiet", emoji: "🌙", label: "متابعة هادئة" }
  ];

  const state = {
    moodId: "chat",
    customNote: "",
    focusMode: "normal"
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.moodId) state.moodId = String(parsed.moodId);
        if (typeof parsed.customNote === "string") {
          state.customNote = parsed.customNote.replace(/<[^>]*>/g, "").slice(0, 80).trim();
        }
        if (parsed.focusMode === "normal" || parsed.focusMode === "focus") {
          state.focusMode = parsed.focusMode;
        }
      }
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function setStatus(moodId, customNote = "") {
    const preset = MOOD_PRESETS.find((m) => m.id === moodId) || MOOD_PRESETS[2];
    state.moodId = preset.id;
    state.customNote = String(customNote || "").replace(/<[^>]*>/g, "").slice(0, 80).trim();
    saveState();

    const summary = `${preset.emoji} ${preset.label}${state.customNote ? " — " + state.customNote : ""}`;
    if (typeof window.ccNotify === "function") {
      window.ccNotify("تم تحديث الحالة: " + summary);
    }
    return getStatus();
  }

  function setFocusMode(mode) {
    state.focusMode = mode === "focus" ? "focus" : "normal";
    saveState();
    if (typeof window.ccNotify === "function") {
      window.ccNotify(state.focusMode === "focus" ? "تم تفعيل وضع التركيز" : "تم العودة للوضع العادي");
    }
    return state.focusMode;
  }

  function getStatus() {
    const preset = MOOD_PRESETS.find((m) => m.id === state.moodId) || MOOD_PRESETS[2];
    return {
      moodId: preset.id,
      emoji: preset.emoji,
      label: preset.label,
      customNote: state.customNote,
      focusMode: state.focusMode,
      formatted: `${preset.emoji} ${preset.label}${state.customNote ? " — " + state.customNote : ""}`
    };
  }

  function init() {
    loadState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.MoodStatusGuard = {
    version: "1.0.0",
    MOOD_PRESETS,
    setStatus,
    setFocusMode,
    getStatus
  };
})();
