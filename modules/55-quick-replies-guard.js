;(function __ccQuickRepliesGuard() {
  if (window.QuickRepliesGuard && window.QuickRepliesGuard.version === "1.0.0") return;

  const STORAGE_KEY = "__cc_custom_replies_v1";

  const DEFAULT_TEMPLATES = [
    { id: "welcome", title: "ترحيب دافئ", text: "أهلاً بك يا غالي في شات النخبة VIP، نوّرت المكان 🌟" },
    { id: "cheers", title: "تحية وتقدير", text: "عاش يا بطل، حضورك وإضافتك دايماً مميزين 👏" },
    { id: "calm", title: "تذكرة بهدوء", text: "نرجو الالتزام بالهدوء والذوق العام ليستمتع الجميع بالجلسة ✨" },
    { id: "poll", title: "دعوة للمشاركة", text: "شاركونا برأيكم الآن في الاستطلاع أو التحدي الجاري 💬" },
    { id: "brb", title: "استراحة قصيرة", text: "راجعة لكم بعد قليل، خلوكم متابعين ☕" }
  ];

  const state = {
    customTemplates: []
  };

  function cleanText(val, maxLen = 240) {
    return String(val || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, maxLen)
      .trim();
  }

  function loadCustom() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.customTemplates = parsed
          .map((item) => ({
            id: cleanText(item.id || "", 40),
            title: cleanText(item.title || "", 50),
            text: cleanText(item.text || "", 240)
          }))
          .filter((x) => x.id && x.title && x.text)
          .slice(0, 30);
      }
    } catch (_) {}
  }

  function saveCustom() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.customTemplates));
    } catch (_) {}
  }

  function getAllTemplates() {
    return DEFAULT_TEMPLATES.concat(state.customTemplates);
  }

  function addCustomTemplate(title, text) {
    const cleanTitle = cleanText(title, 50);
    const cleanBody = cleanText(text, 240);
    if (!cleanTitle || !cleanBody) return { ok: false, reason: "invalid_template" };

    const entry = {
      id: "tpl_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5),
      title: cleanTitle,
      text: cleanBody
    };

    state.customTemplates.unshift(entry);
    if (state.customTemplates.length > 30) state.customTemplates.length = 30;
    saveCustom();

    if (typeof window.ccNotify === "function") {
      window.ccNotify("تم حفظ قالب الرد: " + cleanTitle);
    }
    return { ok: true, template: Object.assign({}, entry) };
  }

  function removeCustomTemplate(id) {
    const before = state.customTemplates.length;
    state.customTemplates = state.customTemplates.filter((t) => t.id !== id);
    if (state.customTemplates.length !== before) {
      saveCustom();
      return true;
    }
    return false;
  }

  function insertTemplateIntoInput(templateIdOrText, append = true) {
    const all = getAllTemplates();
    const matched = all.find((t) => t.id === templateIdOrText || t.title === templateIdOrText);
    const snippet = matched ? matched.text : cleanText(templateIdOrText, 240);
    if (!snippet) return false;

    const input =
      document.getElementById("message-input") ||
      document.getElementById("chat-input") ||
      document.querySelector("textarea[placeholder*='اكتب'], input[placeholder*='اكتب'], textarea, input[type='text']");
    if (!input) return false;

    const currentVal = String(input.value || "");
    if (append && currentVal.trim()) {
      input.value = currentVal.trimEnd() + " " + snippet;
    } else {
      input.value = snippet;
    }

    input.dispatchEvent(new Event("input", { bubbles: true }));
    if (typeof input.focus === "function") input.focus();
    return true;
  }

  function init() {
    loadCustom();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.QuickRepliesGuard = {
    version: "1.0.0",
    DEFAULT_TEMPLATES,
    getAllTemplates,
    addCustomTemplate,
    removeCustomTemplate,
    insertTemplateIntoInput
  };
})();
