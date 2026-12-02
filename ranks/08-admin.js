window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["admin"] = {
    key: "admin",
    level: 8,
    label: "مشرف غرفة",
    iconPath: "assets/ranks-icons/admin.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_5px_rgba(234,179,8,0.7)]\"><defs><linearGradient id=\"g_adm\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f8fafc\"/><stop offset=\"60%\" stop-color=\"#94a3b8\"/><stop offset=\"100%\" stop-color=\"#475569\"/></linearGradient></defs><path d=\"M14 12 L50 48 L46 52 L10 16 Z\" fill=\"url(#g_adm)\"/><path d=\"M50 12 L14 48 L18 52 L54 16 Z\" fill=\"url(#g_adm)\"/><path d=\"M10 42 L22 54 M54 42 L42 54\" stroke=\"#f59e0b\" stroke-width=\"4\" stroke-linecap=\"round\"/></svg>",
    group: "staff",
    defaultColor: "#eab308",
    freeRubyColor: false,
    permissions: ['mute', 'kick', 'delete'],
    description: "إدارة النظام داخل الغرف، طرد المخالفين من الغرفة، كتم مؤقت، وحذف الرسائل المخالفة.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="مشرف غرفة" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
