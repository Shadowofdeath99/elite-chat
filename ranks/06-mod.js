window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["mod"] = {
    key: "mod",
    level: 6,
    label: "مراقب (Moderator)",
    iconPath: "assets/ranks-icons/mod.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_4px_rgba(20,184,166,0.7)]\"><defs><linearGradient id=\"g_mod\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#5eead4\"/><stop offset=\"100%\" stop-color=\"#0f766e\"/></linearGradient></defs><polygon points=\"32,8 52,20 52,44 32,56 12,44 12,20\" fill=\"url(#g_mod)\" stroke=\"#ccfbf1\" stroke-width=\"2\"/><path d=\"M22 33 L29 40 L43 25\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    group: "staff",
    defaultColor: "#14b8a6",
    freeRubyColor: false,
    permissions: ['delete', 'warn'],
    description: "مراقبة الدردشة العامة، تنبيه الأعضاء، وحذف الرسائل المخالفة للقوانين.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="مراقب (Moderator)" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
