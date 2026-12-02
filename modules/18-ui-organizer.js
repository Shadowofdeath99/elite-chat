const UIOrganizerModule = {
    init() {
        document.addEventListener("DOMContentLoaded", () => this.applyCleanLayout());
        if (document.readyState !== "loading") this.applyCleanLayout();
    },

    applyCleanLayout() {
        this.injectTopToggleBar();
        this.setupAccordions();
    },

    injectTopToggleBar() {
        const header = document.querySelector("header, .top-navbar, #top-bar");
        if (!header || document.getElementById("ui-organizer-controls")) return;

        const bar = document.createElement("div");
        bar.id = "ui-organizer-controls";
        bar.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;";
        bar.innerHTML = `
            <button class="drawer-toggle-btn" onclick="UIOrganizerModule.toggleDrawer('right')" title="طي/فتح قائمة الغرف والأعضاء">
                ☰ الغرف والأعضاء
            </button>
            <button class="drawer-toggle-btn" onclick="UIOrganizerModule.toggleDrawer('left')" title="طي/فتح قائمة الأدوات والمتجر">
                🎛️ الأدوات والميزات
            </button>
            <button class="drawer-toggle-btn" onclick="if(currentUser) ProfileSystemModule.openProfile(currentUser.uid)" style="border-color:rgba(212,175,55,0.4);color:#d4af37;">
                👤 بروفايلي
            </button>
        `;
        header.prepend(bar);
    },

    toggleDrawer(side) {
        const selectors = side === "right"
            ? [".right-sidebar", "#right-sidebar", ".users-sidebar", "#rooms-sidebar"]
            : [".left-sidebar", "#left-sidebar", ".tools-sidebar", "#features-sidebar"];

        selectors.forEach(sel => {
            const el = document.querySelector(sel);
            if (el) {
                el.classList.add("elite-drawer");
                el.classList.toggle("collapsed");
            }
        });
    },

    setupAccordions() {
        document.querySelectorAll(".elite-accordion-header").forEach(btn => {
            btn.onclick = () => btn.parentElement.classList.toggle("open");
        });
    },

    // أداة مساعدة لبناء أي قائمة قابلة للطي داخل الواجهة
    createCollapsibleSection(title, innerHtml, isOpen = false) {
        return `
            <div class="elite-accordion ${isOpen ? "open" : ""}">
                <button type="button" class="elite-accordion-header" onclick="this.parentElement.classList.toggle('open')">
                    <span>${title}</span>
                    <span class="arrow">▼</span>
                </button>
                <div class="elite-accordion-body">
                    ${innerHtml}
                </div>
            </div>
        `;
    }
};

UIOrganizerModule.init();
