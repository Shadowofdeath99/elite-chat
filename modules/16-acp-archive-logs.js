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
// وحدة لوحة تحكم الإدارة الشاملة (Full ACP): الإحصائيات، الغرف، البوتات، الأعضاء، البلاغات، والأرشيف
const AcpArchiveModule = {
    badWords: ["شتيمة1", "رابط_مخالف"],

    filterBadWords(text) {
        let clean = text;
        this.badWords.forEach(w => {
            if (w && w.trim()) clean = clean.replace(new RegExp(w.trim(), "gi"), "***");
        });
        return clean;
    },

    logConversation(type, senderUid, senderName, target, text) {
        window.__ccRef("admin_logs").push({
            type: type,
            senderUid: senderUid,
            senderName: senderName,
            target: target,
            text: text,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },

    async autoPurgeSevenDaysLogs() {
        const cutoff = Date.now() - APP_CONFIG.SEVEN_DAYS_MS;
        const snap = await window.__ccRef("admin_logs").orderByChild("timestamp").endAt(cutoff).once("value");
        if (!snap.exists()) return 0;
        const updates = {};
        let deleted = 0;
        snap.forEach(c => { updates[c.key] = null; deleted++; });
        await window.__ccRef("admin_logs").update(updates);
        return deleted;
    },

    async clearRoomMessages(roomId) {
        if (getRankObj(currentUser.rank).level < 8) return alert("هذه الصلاحية للمشرفين فأعلى.");
        if (!confirm("هل أنت متأكد من مسح جميع رسائل هذه الغرفة؟")) return;
        await window.__ccRef(`rooms/${roomId}/messages`).remove();
        window.__ccRef(`rooms/${roomId}/messages`).push({
            uid: "system",
            name: "النظام 🛡️",
            rank: "founder",
            text: `تم تنظيف ومسح محادثات الغرفة بواسطة (${currentUser.name}).`,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },

    async sendGlobalBroadcast(messageText) {
        if (!messageText.trim()) return;
        await window.__ccRef("system/broadcast").set({
            text: messageText.trim(),
            sender: currentUser.name,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        alert("تم إرسال التنبيه العام لجميع المتواجدين!");
    },

    async banUserDevice(targetUid, deviceFp, reason = "مخالفة القوانين") {
        if (deviceFp) {
            await window.__ccRef(`banned_devices/${deviceFp}`).set({
                uid: targetUid,
                reason: reason,
                bannedBy: currentUser.name,
                timestamp: firebase.database.ServerValue.TIMESTAMP
            });
        }
        await window.__ccRef(`online_users/${targetUid}`).remove();
        alert("تم حظر الجهاز وطرد العضو من الشات نهائياً!");
    },

    async rechargeUserBalance(targetUid, addCoins, addRubies) {
        await window.__ccRef(`profiles/${targetUid}`).update({
            coins: firebase.database.ServerValue.increment(Number(addCoins) || 0),
            rubies: firebase.database.ServerValue.increment(Number(addRubies) || 0)
        });
        alert("تم شحن الرصيد بنجاح!");
    },

    switchAcpTab(tabName) {
        ["logs", "users", "rooms", "bots", "reports", "system"].forEach(t => {
            const panel = document.getElementById(`acp-tab-${t}`);
            const btn = document.getElementById(`acp-btn-${t}`);
            if (panel) panel.classList.toggle("hidden", t !== tabName);
            if (btn) btn.className = t === tabName
                ? "px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white"
                : "px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700";
        });
        if (tabName === "users") this.loadAcpUsersList();
        if (tabName === "rooms") this.loadAcpRoomsManager();
        if (tabName === "bots") this.loadAcpBotsManager();
        if (tabName === "reports") this.loadAcpReportsList();
        this.refreshAcpStats();
    },

    async refreshAcpStats() {
        const profSnap = await window.__ccRef("profiles").once("value");
        const totalRegistered = profSnap.numChildren();
        const onlineCount = allOnlineUsers.length;
        const roomsCount = RoomsChatModule.defaultRooms.length;
        const statsEl = document.getElementById("acp-live-stats");
        if (statsEl) {
            statsEl.innerText = `📊 إحصائيات حية: الأعضاء المسجلون (${totalRegistered}) | المتصلون الآن (${onlineCount}) | الغرف (${roomsCount})`;
        }
    },

    async loadAcpUsersList() {
        const box = document.getElementById("acp-users-table");
        if (!box) return;
        const snap = await window.__ccRef("profiles").limitToLast(40).once("value");
        box.innerHTML = "";
        snap.forEach(c => {
            const u = c.val();
            const rObj = getRankObj(u.rank);
            box.innerHTML += `
                <div class="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
                    <div>
                        <div class="font-bold text-white">${rObj.getBadgeHTML()} ${escapeHTML(u.name)}</div>
                        <div class="text-[10px] text-slate-400">ذهب: ${u.coins || 0} | روبي: ${u.rubies || 0}</div>
                    </div>
                    <div class="flex gap-1.5">
                        <button onclick="AcpArchiveModule.rechargeUserBalance('${u.uid}', 5000, 100)" class="bg-amber-600/20 text-amber-400 px-2 py-1 rounded-lg font-bold">+شحن</button>
                        <button onclick="openProfileModal('${u.uid}')" class="bg-blue-600/20 text-blue-400 px-2 py-1 rounded-lg font-bold">تعديل</button>
                        <button onclick="AcpArchiveModule.banUserDevice('${u.uid}', '${u.deviceFp || ""}')" class="bg-rose-600/20 text-rose-400 px-2 py-1 rounded-lg font-bold">حظر</button>
                    </div>
                </div>`;
        });
    },

    loadAcpRoomsManager() {
        const box = document.getElementById("acp-rooms-list");
        if (!box) return;
        box.innerHTML = RoomsChatModule.defaultRooms.map(r => `
            <div class="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
                <div>
                    <div class="font-bold text-white">${escapeHTML(r.name)}</div>
                    <div class="text-[10px] text-slate-400">التصنيف: ${r.category} | أقل مستوى رتبة: ${r.minLevel}</div>
                </div>
                <button onclick="AcpArchiveModule.clearRoomMessages('${r.id}')" class="bg-amber-600/20 text-amber-400 px-2.5 py-1 rounded-lg font-bold">مسح الرسائل</button>
            </div>
        `).join("");
    },

    async createDynamicRoom() {
        const name = document.getElementById("acp-new-room-name").value.trim();
        const category = document.getElementById("acp-new-room-cat").value;
        const minLevel = parseInt(document.getElementById("acp-new-room-lvl").value) || 1;
        if (!name) return alert("يرجى كتابة اسم الغرفة.");
        const id = "room_" + Date.now();
        const newRoom = { id, name, category, minLevel };
        await window.__ccRef(`system/custom_rooms/${id}`).set(newRoom);
        RoomsChatModule.defaultRooms.push(newRoom);
        renderRoomsSidebar();
        this.loadAcpRoomsManager();
        document.getElementById("acp-new-room-name").value = "";
        alert("تم إنشاء الغرفة الجديدة بنجاح!");
    },

    loadAcpBotsManager() {
        document.getElementById("acp-bots-enabled").checked = WelcomeBotsModule.enabled;
        document.getElementById("acp-bots-template").value = WelcomeBotsModule.customWelcomeTemplate;
        const grid = document.getElementById("acp-bots-grid");
        grid.innerHTML = WelcomeBotsModule.bots.map(b => `
            <div class="p-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2 text-xs">
                <img src="${b.avatar}" class="w-7 h-7 rounded-full bg-slate-800">
                <span class="font-bold text-pink-300 truncate">${b.name}</span>
            </div>
        `).join("");
    },

    async saveBotsConfig() {
        const enabled = document.getElementById("acp-bots-enabled").checked;
        const welcomeTemplate = document.getElementById("acp-bots-template").value.trim();
        await window.__ccRef("system/bots_config").set({ enabled, welcomeTemplate });
        alert("تم حفظ إعدادات البوتات الذكية الـ 10 بنجاح!");
    },

    async loadAcpReportsList() {
        const box = document.getElementById("acp-reports-table");
        if (!box) return;
        const snap = await window.__ccRef("admin_reports").limitToLast(30).once("value");
        box.innerHTML = snap.exists() ? "" : `<div class="text-xs text-slate-500 text-center py-6">لا توجد بلاغات حالياً.</div>`;
        snap.forEach(c => {
            const r = c.val();
            box.innerHTML = `
                <div class="p-2.5 bg-slate-900 border border-amber-500/30 rounded-xl text-xs flex justify-between items-center">
                    <div>
                        <div><b class="text-amber-400">${escapeHTML(r.reporterName)}</b> بلّغ عن <b class="text-rose-400">${escapeHTML(r.targetName)}</b></div>
                        <div class="text-slate-400 text-[11px]">الرسالة: "${escapeHTML(r.snippet)}"</div>
                    </div>
                    <button onclick="closeAdminReport('${c.key}')" class="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">إغلاق</button>
                </div>` + box.innerHTML;
        });
    }
};

window.closeAdminReport = function(reportId) {
  if (!reportId || typeof db === "undefined") return;
  return window.__ccRef("admin_reports/" + reportId).remove().then(function() {
    if (window.AcpArchiveModule && typeof AcpArchiveModule.loadAcpReportsList === "function") {
      AcpArchiveModule.loadAcpReportsList();
    }
  });
};
