if (typeof window.__ccRef !== "function") {
  window.__ccRef = (path) => {
    if (window.CCDB && typeof window.CCDB.ref === "function") {
      const r = window.CCDB.ref(path);
      if (r) return r;
    }
    const baseDb = (typeof db !== "undefined" && db) ? db : ((typeof firebase !== "undefined" && firebase.database) ? firebase.database() : null);
    return baseDb ? (path ? baseDb.ref(path) : baseDb.ref()) : null;
  };
}

// وحدة الوسائط (الوضع العادي، الوضع الذاتي 3/5/10 ثواني، يوتيوب، الملصقات، والصوتيات)
const MediaEphemeralModule = {
    maxUploadBytes: 8 * 1024 * 1024, // 8 MB حد أقصى للملف الأصلي
    selectedMode: "normal",          // "normal" | "ephemeral"
    selectedDurationSec: 5,        // 3 | 5 | 10 ثوانٍ

    setSendMode(mode) {
        this.selectedMode = (mode === "ephemeral") ? "ephemeral" : "normal";
        this.syncModeUi();
    },

    setDuration(sec) {
        const allowed = [3, 5, 10];
        this.selectedDurationSec = allowed.includes(Number(sec)) ? Number(sec) : 5;
        this.syncModeUi();
    },

    syncModeUi() {
        const modeSel = document.getElementById("cc-img-mode-select");
        const durSel = document.getElementById("cc-img-duration-select");
        if (modeSel && modeSel.value !== this.selectedMode) modeSel.value = this.selectedMode;
        if (durSel) {
            if (String(durSel.value) !== String(this.selectedDurationSec)) {
                durSel.value = String(this.selectedDurationSec);
            }
            durSel.style.display = this.selectedMode === "ephemeral" ? "inline-block" : "none";
        }
    },

    ensureComposerControls() {
        const fileInput = document.getElementById("ephemeral-image-input");
        if (!fileInput || !fileInput.parentElement) return;
        const labelEl = fileInput.parentElement;
        if (document.getElementById("cc-img-mode-select")) {
            this.syncModeUi();
            return;
        }

        const wrap = document.createElement("div");
        wrap.id = "cc-img-controls-wrap";
        wrap.style.cssText = "display:inline-flex;align-items:center;gap:4px;margin-inline-start:2px;";

        const modeSel = document.createElement("select");
        modeSel.id = "cc-img-mode-select";
        modeSel.title = "اختر وضع الصورة";
        modeSel.style.cssText = "height:32px;border-radius:8px;background:#1e293b;color:#f8fafc;border:1px solid rgba(212,175,55,0.35);font-size:11px;padding:0 6px;cursor:pointer;";
        modeSel.innerHTML = `
            <option value="normal">صورة عادية</option>
            <option value="ephemeral">ذاتي الاختفاء</option>
        `;
        modeSel.value = this.selectedMode;
        modeSel.addEventListener("change", (e) => this.setSendMode(e.target.value));

        const durSel = document.createElement("select");
        durSel.id = "cc-img-duration-select";
        durSel.title = "مدة الاختفاء الذاتي";
        durSel.style.cssText = "height:32px;border-radius:8px;background:#1e293b;color:#fbbf24;border:1px solid rgba(251,191,36,0.45);font-size:11px;padding:0 6px;cursor:pointer;display:none;";
        durSel.innerHTML = `
            <option value="3">3 ثواني</option>
            <option value="5" selected>5 ثواني</option>
            <option value="10">10 ثواني</option>
        `;
        durSel.value = String(this.selectedDurationSec);
        durSel.addEventListener("change", (e) => this.setDuration(e.target.value));

        wrap.appendChild(modeSel);
        wrap.appendChild(durSel);
        labelEl.insertAdjacentElement("afterend", wrap);
    },

    validateFile(file) {
        if (!file) return { ok: false, reason: "لم يتم اختيار صورة." };
        if (!file.type || !file.type.startsWith("image/")) {
            return { ok: false, reason: "يرجى اختيار ملف صورة صالح فقط." };
        }
        if (file.size > this.maxUploadBytes) {
            return { ok: false, reason: "حجم الصورة كبير جداً (الحد الأقصى 8 ميجابايت)." };
        }
        return { ok: true };
    },

    extractYouTubeId(url) {
        const match = String(url || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        return match ? match[1] : null;
    },

    renderYouTubeEmbed(videoId) {
        return `<div class="mt-2 rounded-xl overflow-hidden border border-slate-700 max-w-xs"><iframe class="w-full h-44" src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`;
    },

    async compressImageToBase64(file, maxWidth = 800, quality = 0.75) {
        const check = this.validateFile(file);
        if (!check.ok) {
            alert(check.reason);
            return null;
        }
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement("canvas");
                    const scale = Math.min(1, maxWidth / (img.width || maxWidth));
                    canvas.width = Math.max(1, Math.round((img.width || maxWidth) * scale));
                    canvas.height = Math.max(1, Math.round((img.height || maxWidth) * scale));
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", quality));
                };
                img.onerror = () => resolve(null);
                img.src = e.target.result;
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    },

    sendNormalImage(roomId, base64Data) {
        if (!base64Data) return;
        const msgRef = window.__ccRef(`rooms/${roomId}/messages`);
        if (!msgRef) return;
        msgRef.push({
            uid: currentUser.uid,
            name: currentUser.name,
            rank: currentUser.rank,
            mediaType: "normal_image",
            imageData: base64Data,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },

    sendEphemeralImage(roomId, base64Data, durationSec) {
        if (!base64Data) return;
        const sec = [3, 5, 10].includes(Number(durationSec)) ? Number(durationSec) : this.selectedDurationSec;
        const msgRef = window.__ccRef(`rooms/${roomId}/messages`);
        if (!msgRef) return;
        msgRef.push({
            uid: currentUser.uid,
            name: currentUser.name,
            rank: currentUser.rank,
            mediaType: "ephemeral_image",
            selfDestructSec: sec,
            imageData: base64Data,
            viewedBy: {},
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    }
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => MediaEphemeralModule.ensureComposerControls(), { once: true });
} else {
    MediaEphemeralModule.ensureComposerControls();
}
