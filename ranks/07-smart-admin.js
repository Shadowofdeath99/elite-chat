window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["smart_admin"] = {
    key: "smart_admin",
    level: 7,
    label: "إداري ذكي (Smart AI)",
    iconPath: "assets/ranks-icons/smart_admin.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_6px_rgba(236,72,153,0.85)]\"><defs><linearGradient id=\"g_bot\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f472b6\"/><stop offset=\"50%\" stop-color=\"#db2777\"/><stop offset=\"100%\" stop-color=\"#831843\"/></linearGradient></defs><line x1=\"32\" y1=\"6\" x2=\"32\" y2=\"16\" stroke=\"#38bdf8\" stroke-width=\"3\"/><circle cx=\"32\" cy=\"6\" r=\"3.5\" fill=\"#38bdf8\"/><rect x=\"12\" y=\"16\" width=\"40\" height=\"36\" rx=\"11\" fill=\"url(#g_bot)\" stroke=\"#fbcfe8\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"31\" r=\"4.5\" fill=\"#ffffff\"/><circle cx=\"40\" cy=\"31\" r=\"4.5\" fill=\"#ffffff\"/><path d=\"M24 42 Q32 47 40 42\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.5\" stroke-linecap=\"round\"/></svg>",
    group: "staff",
    defaultColor: "#ec4899",
    freeRubyColor: true,
    permissions: ['auto_welcome', 'auto_mute', 'delete', 'pm_disabled'],
    description: "نظام الذكاء الاصطناعي للترحيب التلقائي بالأعضاء الجدد، المراقبة الفورية للكلمات الممنوعة، والرد عند المنشن.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="إداري ذكي (Smart AI)" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
