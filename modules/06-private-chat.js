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
// وحدة المحادثات الخاصة المنبثقة، صندوق الوارد، عداد غير المقروء، ومؤشر جاري الكتابة
const PrivateChatModule = {
    unreadTotal: 0,
    conversations: {},
    typingTimeout: null,

    getChatId(uid1, uid2) {
        return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
    },

    formatTime(ts) {
        if (!ts) return "";
        try {
            const d = new Date(Number(ts));
            if (Number.isNaN(d.getTime())) return "";
            return d.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
        } catch (_) {
            return "";
        }
    },

    scrollMessagesToBottom() {
        const box = document.getElementById("pm-messages-box");
        if (!box) return;
        requestAnimationFrame(() => {
            box.scrollTop = box.scrollHeight;
        });
    },

    canReceivePM(targetProfile, senderUid) {
        if (!targetProfile) return { allowed: false, reason: "العضو غير موجود." };
        if (targetProfile.rank === "smart_admin") return { allowed: false, reason: "الرسائل الخاصة مغلقة لدى الإداري الذكي." };
        if (targetProfile.ignoredUsers && targetProfile.ignoredUsers[senderUid]) return { allowed: false, reason: "لا يمكنك مراسلة هذا العضو." };
        if (currentUser.ignoredUsers && currentUser.ignoredUsers[targetProfile.uid]) return { allowed: false, reason: "قمت بتجاهل هذا العضو، قم بإلغاء التجاهل أولاً." };
        const privacy = targetProfile.pmPrivacy || "all";
        if (privacy === "none") return { allowed: false, reason: "هذا العضو أغلق الرسائل الخاصة." };
        if (privacy === "friends" && (!targetProfile.friends || !targetProfile.friends[senderUid])) {
            return { allowed: false, reason: "هذا العضو يستقبل الرسائل الخاصة من الأصدقاء فقط." };
        }
        return { allowed: true };
    },

    initInboxListener() {
        if (!currentUser) return;
        window.__ccRef(`pm_inbox/${currentUser.uid}`).on("value", (snap) => {
            this.conversations = snap.val() || {};
            let total = 0;
            Object.values(this.conversations).forEach(c => {
                if (c && c.unread) total += Number(c.unread) || 0;
            });
            this.unreadTotal = total;
            const badge = document.getElementById("pm-unread-badge");
            if (badge) {
                badge.innerText = total;
                badge.classList.toggle("hidden", total === 0);
            }
            const inboxModal = document.getElementById("pm-inbox-modal");
            if (inboxModal && !inboxModal.classList.contains("hidden")) {
                this.renderInboxList();
            }
        });
    },

    renderInboxList() {
        const list = document.getElementById("pm-inbox-list");
        if (!list) return;
        const items = Object.values(this.conversations)
            .filter(c => c && c.partnerUid)
            .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

        list.innerHTML = items.length ? items.map(c => {
            const unreadNum = Number(c.unread) || 0;
            const timeStr = this.formatTime(c.timestamp);
            return `
            <div onclick="PrivateChatModule.openConversationFromInbox('${escapeHTML(c.partnerUid)}', '${escapeHTML(c.partnerName || "عضو")}')" class="flex items-center justify-between p-3 bg-slate-950 border ${unreadNum > 0 ? 'border-purple-500/70' : 'border-slate-800'} rounded-2xl cursor-pointer hover:bg-slate-800/90 transition">
                <div class="min-w-0 flex-1">
                    <div class="font-bold text-xs text-white flex items-center gap-2">
                        <span class="truncate">${escapeHTML(c.partnerName || "عضو")}</span>
                        ${unreadNum > 0 ? `<span class="bg-rose-600 text-white text-[10px] px-2 py-0.5 rounded-full shrink-0">${unreadNum} جديد</span>` : ""}
                    </div>
                    <div class="text-[11px] text-slate-400 truncate mt-0.5">${escapeHTML(c.lastMessage || "")}</div>
                </div>
                <div class="flex items-center gap-2 mr-2 shrink-0">
                    ${timeStr ? `<span class="text-[10px] text-slate-500">${escapeHTML(timeStr)}</span>` : ""}
                    <i class="fa-solid fa-chevron-left text-slate-500 text-xs"></i>
                </div>
            </div>`;
        }).join("") : `<div class="text-xs text-slate-500 text-center py-8">صندوق الرسائل الخاصة فارغ حالياً.</div>`;
    },

    openInboxModal() {
        this.renderInboxList();
        const modal = document.getElementById("pm-inbox-modal");
        if (modal) modal.classList.remove("hidden");
    },

    async markAllAsRead() {
        if (!currentUser) return;
        const updates = {};
        Object.keys(this.conversations || {}).forEach((partnerUid) => {
            if (this.conversations[partnerUid] && Number(this.conversations[partnerUid].unread) > 0) {
                updates[`pm_inbox/${currentUser.uid}/${partnerUid}/unread`] = 0;
            }
        });
        if (Object.keys(updates).length > 0) {
            await window.__ccRef().update(updates);
        }
        this.unreadTotal = 0;
        const badge = document.getElementById("pm-unread-badge");
        if (badge) {
            badge.innerText = "0";
            badge.classList.add("hidden");
        }
        this.renderInboxList();
    },

    openConversationFromInbox(partnerUid, partnerName) {
        const modal = document.getElementById("pm-inbox-modal");
        if (modal) modal.classList.add("hidden");
        viewedProfileUser = { uid: partnerUid, name: partnerName };
        if (typeof startPrivateWithViewed === "function") {
            startPrivateWithViewed();
        }
        this.markChatAsRead(partnerUid);
        this.scrollMessagesToBottom();
    },

    markChatAsRead(partnerUid) {
        if (!currentUser || !partnerUid) return;
        window.__ccRef(`pm_inbox/${currentUser.uid}/${partnerUid}/unread`).set(0);
    },

    notifyTyping(partnerUid) {
        if (!currentUser || !partnerUid) return;
        const chatId = this.getChatId(currentUser.uid, partnerUid);
        window.__ccRef(`pm_typing/${chatId}/${currentUser.uid}`).set(true);
        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            window.__ccRef(`pm_typing/${chatId}/${currentUser.uid}`).remove();
        }, 2000);
    },

    async clearPrivateHistory(targetUid) {
        if (!currentUser || !targetUid) return;
        const chatId = this.getChatId(currentUser.uid, targetUid);
        await window.__ccRef(`private_chats/${chatId}`).remove();
        await window.__ccRef(`pm_inbox/${currentUser.uid}/${targetUid}`).remove();
        const box = document.getElementById("pm-messages-box");
        if (box) {
            box.innerHTML = `<div class="text-[11px] text-slate-500 text-center py-4">تم مسح سجل المحادثة.</div>`;
        }
    }
};
