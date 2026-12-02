window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["honor_owner"] = {
    key: "honor_owner",
    level: 12,
    label: "مالك موقع شرفي",
    iconPath: "assets/ranks-icons/honor_owner.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_6px_rgba(16,185,129,0.8)]\"><defs><linearGradient id=\"g_hon\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#6ee7b7\"/><stop offset=\"50%\" stop-color=\"#10b981\"/><stop offset=\"100%\" stop-color=\"#064e3b\"/></linearGradient></defs><path d=\"M32 6 L14 20 L18 46 L32 58 L46 46 L50 20 Z\" fill=\"url(#g_hon)\" stroke=\"#a7f3d0\" stroke-width=\"2\"/><path d=\"M18 10 L26 22 L15 24 Z M46 10 L38 22 L49 24 Z\" fill=\"#34d399\"/><polygon points=\"22,30 29,34 22,37\" fill=\"#fef08a\"/><polygon points=\"42,30 35,34 42,37\" fill=\"#fef08a\"/><path d=\"M27 45 L32 39 L37 45 L32 52 Z\" fill=\"#ef4444\"/></svg>",
    group: "staff",
    defaultColor: "#10b981",
    freeRubyColor: true,
    permissions: ['ban', 'mute', 'kick', 'delete', 'promote_staff', 'broadcast', 'invisible'],
    description: "رتبة شرفية عليا بشارة التنين الزمردي، صلاحيات إدارية شاملة وتعيين المشرفين وبالتة الـ 16 مليون لون مجاناً.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="مالك موقع شرفي" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
