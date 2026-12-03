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
const ExportLogsModule = {
    exportCurrentRoomToTXT() {
        const box = document.getElementById("messages-container");
        if (!box) return;
        const lines = [];
        lines.push(`=== سجل محادثات شات النخبة VIP | الغرفة: ${currentRoom} ===`);
        lines.push(`تاريخ التصدير: ${new Date().toLocaleString("ar-EG")}`);
        lines.push("==================================================\n");

        box.querySelectorAll("[id^='msg-']").forEach(el => {
            lines.push(el.innerText.replace(/\n+/g, " : "));
        });

        this.downloadFile(`elite-chat-${currentRoom}-${Date.now()}.txt`, lines.join("\n"), "text/plain;charset=utf-8");
    },

    async exportAdminArchiveToCSV() {
        if (!currentUser || currentUser.uid !== APP_CONFIG.FOUNDER_UID) return;
        const snap = await window.__ccRef("admin_logs").limitToLast(500).once("value");
        if (!snap.exists()) return alert("الأرشيف فارغ حالياً.");

        const rows = ["\uFEFFالنوع,المرسل,الوجهة,الرسالة,التوقيت"];
        snap.forEach(c => {
            const l = c.val();
            const dateStr = l.timestamp ? new Date(l.timestamp).toLocaleString("ar-EG") : "";
            const cleanText = String(l.text || "").replace(/"/g, '""').replace(/\n/g, " ");
            rows.push(`"${l.type === 'private' ? 'خاص' : 'عام'}","${l.senderName}","${l.target}","${cleanText}","${dateStr}"`);
        });

        this.downloadFile(`admin-archive-${Date.now()}.csv`, rows.join("\n"), "text/csv;charset=utf-8");
    },

    downloadFile(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
};
