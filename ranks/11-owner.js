window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["owner"] = {
    key: "owner",
    level: 11,
    label: "مالك (Owner)",
    iconPath: "assets/ranks-icons/owner.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_6px_rgba(239,68,68,0.8)]\"><defs><linearGradient id=\"g_own\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fde047\"/><stop offset=\"45%\" stop-color=\"#ef4444\"/><stop offset=\"100%\" stop-color=\"#7f1d1d\"/></linearGradient></defs><path d=\"M10 48 L8 20 L22 33 L32 14 L42 33 L56 20 L54 48 Z\" fill=\"url(#g_own)\" stroke=\"#fde047\" stroke-width=\"2\"/><rect x=\"10\" y=\"47\" width=\"44\" height=\"7\" rx=\"2\" fill=\"#f59e0b\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"32\" cy=\"12\" r=\"3.5\" fill=\"#fef08a\"/><circle cx=\"8\" cy=\"18\" r=\"3\" fill=\"#fef08a\"/><circle cx=\"56\" cy=\"18\" r=\"3\" fill=\"#fef08a\"/></svg>",
    group: "staff",
    defaultColor: "#ef4444",
    freeRubyColor: false,
    permissions: ['ban', 'mute', 'kick', 'delete', 'promote_mod', 'rooms_manage'],
    description: "إدارة الغرف والمشرفين، الحظر الشامل، الطرد والكتم، وإدارة المسابقات والفعاليات.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="مالك (Owner)" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
