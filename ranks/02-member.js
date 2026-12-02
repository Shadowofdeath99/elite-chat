window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["member"] = {
    key: "member",
    level: 2,
    label: "عضو مسجل",
    iconPath: "assets/ranks-icons/member.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle\"><defs><linearGradient id=\"g_mem\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#93c5fd\"/><stop offset=\"100%\" stop-color=\"#1d4ed8\"/></linearGradient></defs><polygon points=\"32,10 38,24 54,26 42,37 45,52 32,45 19,52 22,37 10,26 26,24\" fill=\"url(#g_mem)\" stroke=\"#dbeafe\" stroke-width=\"1.5\"/></svg>",
    group: "user",
    defaultColor: "#60a5fa",
    freeRubyColor: false,
    permissions: ['bio', 'wall', 'album', 'stories', 'friends'],
    description: "حفظ النقاط والذهب والروبي، نظام المستويات 1-105، إضافة الأصدقاء، ألبوم الصور، ونشر القصص والحائط.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="عضو مسجل" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
