window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["vip_silver"] = {
    key: "vip_silver",
    level: 3,
    label: "VIP فضي",
    iconPath: "assets/ranks-icons/vip_silver.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_4px_rgba(203,213,225,0.7)]\"><defs><linearGradient id=\"g_vips\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#ffffff\"/><stop offset=\"50%\" stop-color=\"#94a3b8\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient></defs><circle cx=\"32\" cy=\"32\" r=\"22\" fill=\"url(#g_vips)\" stroke=\"#f1f5f9\" stroke-width=\"2\"/><polygon points=\"32,16 36,26 47,26 38,33 41,44 32,37 23,44 26,33 17,26 28,26\" fill=\"#ffffff\"/></svg>",
    group: "vip",
    defaultColor: "#cbd5e1",
    freeRubyColor: false,
    permissions: ['bio', 'mood'],
    description: "شارة VIP فضية مميزة، فتح تعديل النبذة الشخصية وحالة المزاج، وأولوية في قائمة المتواجدين.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="VIP فضي" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
