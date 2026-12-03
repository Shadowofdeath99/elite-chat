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
const __ccRef = (path) => {
  if (window.CCDB && typeof window.CCDB.ref === "function") {
    const r = window.CCDB.ref(path);
    if (r) return r;
  }
  const baseDb = (typeof db !== "undefined" && db) ? db : ((typeof firebase !== "undefined" && firebase.database) ? firebase.database() : null);
  return baseDb ? (path ? baseDb.ref(path) : baseDb.ref()) : null;
};
const UpdaterEngine = {
    currentVersion: "3.1.0-modular",

    init() {
        if (typeof db === 'undefined') return;
        window.__ccRef('system/release').on('value', (snap) => {
            const data = snap.val();
            if (data && data.version && data.version !== this.currentVersion) {
                this.showUpdateModal(data.version, data.changelog || []);
            }
        });
    },

    async publishNewRelease(newVer, changelogText) {
        if (!currentUser || currentUser.uid !== APP_CONFIG.FOUNDER_UID) {
            return alert("هذه الصلاحية لمؤسس الموقع فقط.");
        }
        if (!newVer.trim()) return alert("يرجى كتابة رقم الإصدار الجديد.");
        const notes = changelogText.split("\n").map(l => l.trim()).filter(Boolean);

        await window.__ccRef('system/release').set({
            version: newVer.trim(),
            changelog: notes.length ? notes : ["تحسينات عامة في الأداء والاستقرار"],
            publishedBy: currentUser.name,
            updatedAt: firebase.database.ServerValue.TIMESTAMP
        });
        alert(`🚀 تم إطلاق الإصدار (${newVer}) لجميع المتواجدين بنجاح!`);
    },

    showUpdateModal(newVer, changelog) {
        if (document.getElementById('smart-update-modal')) return;
        const listHTML = changelog.map(item => `<li class="flex items-center gap-2"><span class="text-emerald-400">✔</span> ${escapeHTML(item)}</li>`).join("");
        const modal = document.createElement('div');
        modal.id = 'smart-update-modal';
        modal.className = 'fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-slate-900 border border-orange-500/50 rounded-3xl max-w-md w-full p-6 shadow-2xl text-center space-y-4">
                <div class="w-14 h-14 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center text-2xl mx-auto animate-bounce">
                    <i class="fa-solid fa-rocket"></i>
                </div>
                <h3 class="text-lg font-black text-white">تحديث جديد متاح (${escapeHTML(newVer)})</h3>
                <ul class="text-right text-xs text-slate-300 bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                    ${listHTML}
                </ul>
                <div class="text-[11px] text-amber-400 font-bold">سيتم تحديث الشات تلقائياً خلال 4 ثوانٍ...</div>
            </div>
        `;
        document.body.appendChild(modal);
        setTimeout(() => window.location.reload(true), 4000);
    }
};
