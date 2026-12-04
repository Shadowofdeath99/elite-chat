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
        WelcomeBotsModule.loadAiSettings();
        document.getElementById("acp-bots-enabled").checked = WelcomeBotsModule.enabled;
        document.getElementById("acp-bots-template").value = WelcomeBotsModule.customWelcomeTemplate;

        const botsTab = document.getElementById("acp-tab-bots");
        const grid = document.getElementById("acp-bots-grid");
        if (botsTab && !document.getElementById("acp-bots-ai-box")) {
            const box = document.createElement("div");
            box.id = "acp-bots-ai-box";
            box.className = "p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-xs";
            box.innerHTML = `
                <div class="font-bold text-emerald-400">إعدادات الذكاء الاصطناعي والمفاتيح:</div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input type="text" id="acp-bots-ai-endpoint" placeholder="رابط API..." class="bg-slate-800 rounded-lg px-2.5 py-1.5 text-white">
                    <input type="text" id="acp-bots-ai-model" placeholder="اسم الموديل (مثال: gpt-4o-mini)" class="bg-slate-800 rounded-lg px-2.5 py-1.5 text-white">
                    <input type="password" id="acp-bots-ai-global-key" placeholder="مفتاح عام احتياطي" class="bg-slate-800 rounded-lg px-2.5 py-1.5 text-white">
                </div>
            `;
            if (grid) botsTab.insertBefore(box, grid);
        }

        const epEl = document.getElementById("acp-bots-ai-endpoint");
        const modEl = document.getElementById("acp-bots-ai-model");
        const gKeyEl = document.getElementById("acp-bots-ai-global-key");
        if (epEl) epEl.value = WelcomeBotsModule.aiConfig.endpoint || "";
        if (modEl) modEl.value = WelcomeBotsModule.aiConfig.model || "gpt-4o-mini";
        if (gKeyEl) gKeyEl.value = WelcomeBotsModule.aiConfig.apiKey || "";

        if (!grid) return;
        grid.className = "grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2";
        grid.innerHTML = WelcomeBotsModule.bots.map(b => {
            const savedKey = WelcomeBotsModule.getKeyForBot(b);
            return `
                <div class="p-2.5 bg-slate-900 border border-slate-800 rounded-xl space-y-1.5 text-xs">
                    <div class="flex items-center gap-2">
                        <img src="${b.avatar}" class="w-8 h-8 rounded-full object-cover bg-slate-800 shrink-0">
                        <input type="text" id="acp-bot-name-${b.uid}" value="${String(b.name || "").replace(/"/g, "&quot;")}" placeholder="الاسم..." class="flex-1 bg-slate-800 rounded-lg px-2 py-1 text-white font-bold">
                    </div>
                    <input type="text" id="acp-bot-bio-${b.uid}" value="${String(b.bio || "").replace(/"/g, "&quot;")}" placeholder="النبذة..." class="w-full bg-slate-800 rounded-lg px-2 py-1 text-[11px] text-white">
                    <div class="grid grid-cols-2 gap-1.5">
                        <input type="text" id="acp-bot-avatar-${b.uid}" value="${String(b.avatar || "").replace(/"/g, "&quot;")}" placeholder="رابط صورة البروفايل..." class="bg-slate-800 rounded-lg px-2 py-1 text-[11px] text-white">
                        <input type="text" id="acp-bot-cover-${b.uid}" value="${String(b.cover || "").replace(/"/g, "&quot;")}" placeholder="رابط الغلاف..." class="bg-slate-800 rounded-lg px-2 py-1 text-[11px] text-white">
                    </div>
                    <div class="grid grid-cols-2 gap-1.5">
                        <input type="text" id="acp-bot-music-${b.uid}" value="${String(b.musicUrl || "").replace(/"/g, "&quot;")}" placeholder="رابط موسيقا البروفايل..." class="bg-slate-800 rounded-lg px-2 py-1 text-[11px] text-white">
                        <input type="text" id="acp-bot-key-${b.uid}" value="${savedKey.replace(/"/g, "&quot;")}" placeholder="مفتاح API خاص..." class="bg-slate-800 rounded-lg px-2 py-1 text-[11px] text-white">
                    </div>
                </div>
            `;
        }).join("");
    },

    async saveBotsConfig() {
        const enabled = document.getElementById("acp-bots-enabled").checked;
        const welcomeTemplate = document.getElementById("acp-bots-template").value.trim();
        const aiEndpoint = (document.getElementById("acp-bots-ai-endpoint")?.value || "").trim();
        const aiModel = (document.getElementById("acp-bots-ai-model")?.value || "gpt-4o-mini").trim();
        const aiApiKey = (document.getElementById("acp-bots-ai-global-key")?.value || "").trim();

        const botKeys = {};
        const botProfiles = {};
        WelcomeBotsModule.bots.forEach((b) => {
            const keyVal = (document.getElementById(`acp-bot-key-${b.uid}`)?.value || "").trim();
            botKeys[b.uid] = keyVal;
            try {
                if (keyVal) localStorage.setItem(`cc_bot_key_${b.uid}`, keyVal);
                else localStorage.removeItem(`cc_bot_key_${b.uid}`);
            } catch (_) {}

            const nameVal = (document.getElementById(`acp-bot-name-${b.uid}`)?.value || b.name).trim();
            const bioVal = (document.getElementById(`acp-bot-bio-${b.uid}`)?.value || b.bio || "").trim();
            const avatarVal = (document.getElementById(`acp-bot-avatar-${b.uid}`)?.value || b.avatar || "").trim();
            const coverVal = (document.getElementById(`acp-bot-cover-${b.uid}`)?.value || b.cover || "").trim();
            const musicVal = (document.getElementById(`acp-bot-music-${b.uid}`)?.value || b.musicUrl || "").trim();

            b.name = nameVal;
            b.bio = bioVal;
            b.avatar = avatarVal;
            b.cover = coverVal;
            b.musicUrl = musicVal;
            botProfiles[b.uid] = { name: nameVal, bio: bioVal, avatar: avatarVal, cover: coverVal, musicUrl: musicVal };
        });

        try {
            localStorage.setItem("cc_bots_ai_endpoint", aiEndpoint);
            localStorage.setItem("cc_bots_ai_model", aiModel);
            localStorage.setItem("cc_bots_ai_key", aiApiKey);
        } catch (_) {}
        WelcomeBotsModule.saveProfilesToStorage();

        WelcomeBotsModule.enabled = enabled;
        if (welcomeTemplate) WelcomeBotsModule.customWelcomeTemplate = welcomeTemplate;
        WelcomeBotsModule.aiConfig = { endpoint: aiEndpoint, model: aiModel, apiKey: aiApiKey };
        WelcomeBotsModule.botKeys = botKeys;

        await window.__ccRef("system/bots_config").set({
            enabled,
            welcomeTemplate,
            aiEndpoint,
            aiModel,
            aiApiKey,
            botKeys,
            botProfiles
        });
        alert("تم حفظ البروفيلات والمفاتيح والإعدادات بنجاح!");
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


window.openAcpPanel = function(tabName = "bots") {
  const modal = document.getElementById("acp-modal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }
  if (window.AcpArchiveModule && typeof AcpArchiveModule.switchAcpTab === "function") {
    AcpArchiveModule.switchAcpTab(tabName);
  } else if (window.AcpArchiveModule && typeof AcpArchiveModule.loadAcpBotsManager === "function") {
    AcpArchiveModule.loadAcpBotsManager();
  }
};

window.openAcpModal = function(tabName = "bots") {
  window.openAcpPanel(tabName);
};

(function ensureAcpNavVisibleOnce() {
  if (window.__ccAcpNavWired) return;
  window.__ccAcpNavWired = true;
  const wire = () => {
    const btn = document.getElementById("acp-nav-btn");
    if (btn) {
      btn.classList.remove("hidden");
      if (!btn.dataset.acpClickBound) {
        btn.dataset.acpClickBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          window.openAcpPanel("bots");
        });
      }
    }
    const closeBtn = document.getElementById("close-acp-modal") || document.querySelector("[data-close-acp]");
    if (closeBtn && !closeBtn.dataset.acpCloseBound) {
      closeBtn.dataset.acpCloseBound = "1";
      closeBtn.addEventListener("click", () => {
        const m = document.getElementById("acp-modal");
        if (m) {
          m.classList.add("hidden");
          m.style.display = "";
        }
      });
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire, { once: true });
  } else {
    wire();
  }
})();


window.launchFullAcp = function(tabName = "bots") {
  if (typeof window.openFullAdminControlPanel === "function") {
    try { window.openFullAdminControlPanel(); } catch (_) {}
  }
  const modal = document.getElementById("acp-modal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }
  if (window.AcpArchiveModule) {
    if (typeof AcpArchiveModule.switchAcpTab === "function") {
      try { AcpArchiveModule.switchAcpTab(tabName); } catch (_) {}
    } else if (typeof AcpArchiveModule.loadAcpBotsManager === "function") {
      try { AcpArchiveModule.loadAcpBotsManager(); } catch (_) {}
    }
  }
};

window.openAcpPanel = function(tabName = "bots") {
  window.launchFullAcp(tabName);
};

window.openAcpModal = function(tabName = "bots") {
  window.launchFullAcp(tabName);
};

(function bindMasterAcpButtonOnce() {
  if (window.__ccMasterAcpBound) return;
  window.__ccMasterAcpBound = true;
  document.addEventListener("click", function(e) {
    const btn = e.target && e.target.closest ? e.target.closest("#acp-nav-btn, [data-acp-trigger]") : null;
    if (!btn) return;
    e.preventDefault();
    window.launchFullAcp("bots");
  });
})();


window.launchFullAcp = function(tabName = "bots") {
  if (typeof window.openFullAdminControlPanel === "function") {
    try { window.openFullAdminControlPanel(); } catch (err) { console.error(err); }
  }
  const proOverlay = document.getElementById("cc-full-acp-overlay");
  if (proOverlay) {
    proOverlay.style.display = "flex";
    proOverlay.classList.remove("hidden");
  }
  const modal = document.getElementById("acp-modal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }
  if (window.AcpArchiveModule) {
    if (typeof AcpArchiveModule.switchAcpTab === "function") {
      try { AcpArchiveModule.switchAcpTab(tabName); } catch (_) {}
    } else if (typeof AcpArchiveModule.loadAcpBotsManager === "function") {
      try { AcpArchiveModule.loadAcpBotsManager(); } catch (_) {}
    }
  }
};
window.openAcpPanel = window.launchFullAcp;
window.openAcpModal = window.launchFullAcp;
