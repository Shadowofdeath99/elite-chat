window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["super_admin"] = {
    key: "super_admin",
    level: 9,
    label: "مشرف عام",
    iconPath: "assets/ranks-icons/super_admin.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_5px_rgba(245,158,11,0.75)]\"><defs><linearGradient id=\"g_sup\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"50%\" stop-color=\"#d97706\"/><stop offset=\"100%\" stop-color=\"#78350f\"/></linearGradient></defs><path d=\"M32 6 L54 15 L50 40 C48 50, 32 58, 32 58 C32 58, 16 50, 14 40 L10 15 Z\" fill=\"url(#g_sup)\" stroke=\"#fef3c7\" stroke-width=\"2\"/><polygon points=\"32,19 35,28 45,28 37,33 40,42 32,37 24,42 27,33 19,28 29,28\" fill=\"#ffffff\"/></svg>",
    group: "staff",
    defaultColor: "#f59e0b",
    freeRubyColor: false,
    permissions: ['ban', 'mute', 'kick', 'delete', 'wall_delete'],
    description: "إشراف عام على كافة الغرف، حظر المخالفين، كتم عام، وحذف الرسائل ومنشورات الحائط المسيئة.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="مشرف عام" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
