window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["vip_gold"] = {
    key: "vip_gold",
    level: 4,
    label: "VIP ذهبي",
    iconPath: "assets/ranks-icons/vip_gold.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]\"><defs><linearGradient id=\"g_vipg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"50%\" stop-color=\"#eab308\"/><stop offset=\"100%\" stop-color=\"#854d0e\"/></linearGradient></defs><polygon points=\"32,6 40,22 58,25 45,38 48,56 32,47 16,56 19,38 6,25 24,22\" fill=\"url(#g_vipg)\" stroke=\"#fef9c3\" stroke-width=\"2\"/></svg>",
    group: "vip",
    defaultColor: "#fbbf24",
    freeRubyColor: false,
    permissions: ['cover', 'avatar', 'profile_mp3'],
    description: "تغيير الصورة الشخصية والغلاف، تشغيل موسيقى MP3 في البروفايل، والظهور في قائمة كبار الشخصيات.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="VIP ذهبي" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
