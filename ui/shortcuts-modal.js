// اختصارات لوحة المفاتيح والتحكم في حجم خط المحادثات
const UiHelpers = {
    chatFontSize: 14,
    changeFontSize(delta) {
        this.chatFontSize = Math.min(22, Math.max(12, this.chatFontSize + delta));
        const box = document.getElementById("messages-container");
        if (box) box.style.fontSize = this.chatFontSize + "px";
    },
    bindShortcuts() {
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                document.querySelectorAll(".modal-box").forEach(m => m.classList.add("hidden"));
            }
        });
    }
};
