window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["vip_royal"] = {
    key: "vip_royal",
    level: 5,
    label: "VIP ملكي",
    iconPath: "assets/ranks-icons/vip_royal.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_6px_rgba(217,70,239,0.85)]\"><defs><linearGradient id=\"g_vipr\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f5d0fe\"/><stop offset=\"50%\" stop-color=\"#c026d3\"/><stop offset=\"100%\" stop-color=\"#581c87\"/></linearGradient></defs><polygon points=\"18,12 46,12 58,26 32,54 6,26\" fill=\"url(#g_vipr)\" stroke=\"#fae8ff\" stroke-width=\"2\"/><polygon points=\"18,12 32,26 46,12\" fill=\"#f0abfc\" opacity=\"0.6\"/></svg>",
    group: "vip",
    defaultColor: "#d946ef",
    freeRubyColor: false,
    permissions: ['anti_kick', 'invisible', 'cover', 'avatar', 'ruby_palette', 'join_effect'],
    description: "أعلى باقة VIP: حصانة ضد الطرد، وضع التخفي، غلاف وصورة شخصية، إطار متحرك، وتخصيص الاسم بالروبي.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="VIP ملكي" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
