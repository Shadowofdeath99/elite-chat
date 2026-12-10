// إدارة موحدة للثيمات الثلاثة عبر EliteThemeSwitcher بدون خلفيات صلبة قديمة
const ThemesManager = {
    themes: {
        "soft-glass": { name: "زجاجي ناعم" },
        "sleek-dark": { name: "داكن عصري" },
        "warm-gold":  { name: "ذهبي دافئ" },
        obsidian:     { name: "داكن عصري" },
        emerald:      { name: "داكن عصري" },
        crimson:      { name: "داكن عصري" },
        royal:        { name: "داكن عصري" },
        ocean:        { name: "داكن عصري" },
        gold:         { name: "ذهبي دافئ" },
        slate:        { name: "داكن عصري" },
        midnight:     { name: "داكن عصري" },
        light:        { name: "زجاجي ناعم" }
    },
    mapToModernTheme(themeKey) {
        if (themeKey === "soft-glass" || themeKey === "sleek-dark" || themeKey === "warm-gold") return themeKey;
        if (themeKey === "gold") return "warm-gold";
        if (themeKey === "light") return "soft-glass";
        return "sleek-dark";
    },
    applyTheme(themeKey) {
        const mapped = this.mapToModernTheme(themeKey);
        document.body.classList.remove("light-mode");
        document.body.style.removeProperty("background-color");
        if (window.EliteThemeSwitcher && typeof window.EliteThemeSwitcher.apply === "function") {
            return window.EliteThemeSwitcher.apply(mapped, true);
        }
        document.body.setAttribute("data-theme", mapped);
        document.body.classList.toggle("dark-theme", mapped === "sleek-dark");
        document.body.classList.toggle("light-theme", mapped === "warm-gold");
        try { localStorage.setItem("elite_chat_theme_v1", mapped); } catch (_) {}
        return mapped;
    },
    cycleTheme() {
        const order = ["soft-glass", "sleek-dark", "warm-gold"];
        const current = (window.EliteThemeSwitcher && typeof window.EliteThemeSwitcher.getCurrent === "function")
            ? window.EliteThemeSwitcher.getCurrent()
            : (document.body.getAttribute("data-theme") || "soft-glass");
        const idx = order.indexOf(current);
        const next = order[(idx + 1) % order.length];
        return this.applyTheme(next);
    },
    setDirection(lang) {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    }
};
window.ThemesManager = ThemesManager;

document.addEventListener("click", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest("button, [role='button'], a") : null;
    if (!btn) return;
    if (btn.closest("[data-theme-choice]") || btn.hasAttribute("data-theme-choice")) return;
    const txt = (btn.textContent || "").trim();
    const idOrClass = `${btn.id || ""} ${btn.className || ""}`.toLowerCase();
    if (txt.includes("السمات") || idOrClass.includes("theme-toggle") || idOrClass.includes("themes-btn")) {
        e.preventDefault();
        e.stopPropagation();
        ThemesManager.cycleTheme();
    }
}, true);
