window.RANK_MODULES = window.RANK_MODULES || {};
window.RANK_MODULES["guest"] = {
    key: "guest",
    level: 1,
    label: "زائر (Guest)",
    iconPath: "assets/ranks-icons/guest.png",
    metallicSVG: "<svg viewBox=\"0 0 64 64\" class=\"w-5 h-5 inline-block align-middle\"><circle cx=\"32\" cy=\"22\" r=\"11\" fill=\"#38bdf8\"/><path d=\"M14 52 C14 38, 50 38, 50 52 Z\" fill=\"#0284c7\"/></svg>",
    group: "user",
    defaultColor: "#38bdf8",
    freeRubyColor: false,
    permissions: ['chat', 'pm', 'spin_wheel'],
    description: "الدخول الفوري بدون تسجيل، الدردشة العامة والخاصة، تجميع الذهب التلقائي، وعجلة الحظ اليومية.",
    hasPermission(perm) {
        return this.permissions.includes("all") || this.permissions.includes(perm);
    },
    getBadgeHTML() {
        return `<span title="زائر (Guest)" class="inline-flex items-center ml-1">${this.metallicSVG}</span>`;
    }
};
