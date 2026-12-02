window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["co_owner"] = {
    key: "co_owner",
    level: 10,
    label: "نائب المالك",
    iconPath: "assets/ranks-icons/co_owner.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_5px_rgba(249,115,22,0.75)]\"><defs><linearGradient id=\"g_co\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fed7aa\"/><stop offset=\"50%\" stop-color=\"#f97316\"/><stop offset=\"100%\" stop-color=\"#7c2d12\"/></linearGradient></defs><rect x=\"30\" y=\"16\" width=\"4\" height=\"42\" rx=\"2\" fill=\"url(#g_co)\"/><polygon points=\"32,6 26,18 38,18\" fill=\"#fde047\"/><path d=\"M18 14 C16 28, 22 32, 30 32 L30 28 C24 28, 22 24, 22 14 Z\" fill=\"url(#g_co)\"/><path d=\"M46 14 C48 28, 42 32, 34 32 L34 28 C40 28, 42 24, 42 14 Z\" fill=\"url(#g_co)\"/></svg>",
    group: "staff",
    defaultColor: "#f97316",
    freeRubyColor: false,
    permissions: ['ban', 'mute', 'kick', 'delete', 'promote_mod'],
    description: "معاونة المالك في إدارة الغرف، تعيين المراقبين، وتنفيذ العقوبات الإدارية.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="نائب المالك" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
