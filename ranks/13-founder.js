window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["founder"] = {
    key: "founder",
    level: 13,
    label: "مؤسس الموقع (Founder)",
    iconPath: "assets/ranks-icons/founder.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_6px_rgba(255,107,0,0.85)]\"><defs><linearGradient id=\"g_fnd\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fde047\"/><stop offset=\"50%\" stop-color=\"#f97316\"/><stop offset=\"100%\" stop-color=\"#9a3412\"/></linearGradient></defs><ellipse cx=\"32\" cy=\"11\" rx=\"12\" ry=\"3.5\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"2.5\"/><path d=\"M26 32 C12 22, 4 14, 6 34 C12 38, 20 40, 26 42 Z\" fill=\"url(#g_fnd)\"/><path d=\"M38 32 C52 22, 60 14, 58 34 C52 38, 44 40, 38 42 Z\" fill=\"url(#g_fnd)\"/><circle cx=\"32\" cy=\"24\" r=\"7\" fill=\"url(#g_fnd)\" stroke=\"#fff7ed\" stroke-width=\"1\"/><path d=\"M23 34 L41 34 L46 56 L18 56 Z\" fill=\"url(#g_fnd)\" stroke=\"#fed7aa\" stroke-width=\"1\"/></svg>",
    group: "staff",
    defaultColor: "#ff6b00",
    freeRubyColor: true,
    permissions: ['all'],
    description: "السلطة العليا المطلقة لإدارة المنصة بالكامل، التحكم في قاعدة البيانات، إطلاق التحديثات، والوصول لأرشيف المحادثات.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="مؤسس الموقع (Founder)" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
