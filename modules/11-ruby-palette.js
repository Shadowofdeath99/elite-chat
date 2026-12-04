/**
 * الوحدة 11: لوحة ألوان الروبي وتخصيص الخط والخلفية في الدردشة
 */
(function () {
  const DEFAULT_TEXT_COLOR = "#0f172a";
  if (!localStorage.getItem("cc_chat_text_color")) { localStorage.setItem("cc_chat_text_color", DEFAULT_TEXT_COLOR); }
  const RUBY_COLORS = [
    "#0f172a", "#1d4ed8", "#0369a1", "#047857", "#b45309",
    "#be123c", "#7e22ce", "#c026d3", "#dc2626", "#ea580c"
  ];

  function applyTextFormatting() {
    const input = document.getElementById("chat-msg-input");
    if (!input) return;

    const savedColor = localStorage.getItem("cc_chat_text_color") || DEFAULT_TEXT_COLOR;
    const savedFont = localStorage.getItem("cc_chat_font_family");
    const savedBg = localStorage.getItem("cc_chat_msg_bg");

    if (savedColor && !document.body.classList.contains("dark-theme")) {
      input.style.setProperty("color", savedColor, "important");
    }
    if (savedFont) {
      input.style.setProperty("font-family", savedFont, "important");
    }
    if (savedBg && savedBg !== "none" && !document.body.classList.contains("dark-theme")) {
      input.style.setProperty("background-color", savedBg, "important");
    }
  }

  function bindStyleControls() {
    const centerChat = document.getElementById("center-chat") || document.body;
    const selects = centerChat.querySelectorAll("select");
    selects.forEach((sel) => {
      if (sel.dataset.ccPaletteBound) return;
      sel.dataset.ccPaletteBound = "1";
      sel.addEventListener("change", () => {
        const val = sel.value;
        if (!val) return;
        if (val.includes("Cairo") || val.includes("Tajawal") || val.includes("Amiri") || val.includes("Changa") || sel.innerHTML.includes("Cairo")) {
          localStorage.setItem("cc_chat_font_family", val);
        } else if (val.startsWith("#") || val.startsWith("rgb")) {
          localStorage.setItem("cc_chat_msg_bg", val);
        }
        applyTextFormatting();
      });
    });

    const colorInputs = centerChat.querySelectorAll("input[type='color']");
    colorInputs.forEach((ci) => {
      if (ci.dataset.ccColorBound) return;
      ci.dataset.ccColorBound = "1";
      ci.addEventListener("input", () => {
        localStorage.setItem("cc_chat_text_color", ci.value);
        applyTextFormatting();
      });
    });
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", () => { bindStyleControls(); applyTextFormatting(); }, { once: true }); } else { bindStyleControls(); applyTextFormatting(); }

  window.RubyPaletteModule = {
    RUBY_COLORS,
    setTextColor(hex) {
      localStorage.setItem("cc_chat_text_color", hex);
      applyTextFormatting();
    }
  };
})();
