// إدارة الـ 9 سمات اللونية، الوضع الليلي/النهاري، وتغيير اللغة والاتجاه (RTL/LTR)
const ThemesManager = {
    themes: {
        obsidian: { name: "الليلي الملكي", bg: "#0b1120", panel: "#0f172a" },
        emerald:  { name: "الزمردي الداكن", bg: "#022c22", panel: "#064e3b" },
        crimson:  { name: "الياقوتي", bg: "#1f0910", panel: "#3b0d1b" },
        royal:    { name: "البنفسجي الفاخر", bg: "#130924", panel: "#231142" },
        ocean:    { name: "أزرق المحيط", bg: "#081b29", panel: "#0e2f47" },
        gold:     { name: "الذهبي الداكن", bg: "#1c1608", panel: "#2e240d" },
        slate:    { name: "الرمادي العصري", bg: "#111827", panel: "#1f2937" },
        midnight: { name: "منتصف الليل", bg: "#030712", panel: "#111827" },
        light:    { name: "الوضع النهاري الفاتح", bg: "#f1f5f9", panel: "#ffffff" }
    },
    applyTheme(themeKey) {
        const t = this.themes[themeKey] || this.themes.obsidian;
        document.body.style.backgroundColor = t.bg;
        document.body.classList.toggle("light-mode", themeKey === "light");
        localStorage.setItem("elite_theme", themeKey);
    },
    setDirection(lang) {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    }
};
