// وحدة المحادثات الخاصة المنبثقة، صندوق الوارد، عداد غير المقروء، ومؤشر جاري الكتابة
const PrivateChatModule = {
    unreadTotal: 0,
    conversations: {},
    typingTimeout: null,

    getChatId(uid1, uid2) {
        return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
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
        db.ref(`pm_inbox/${currentUser.uid}`).on("value", (snap) => {
            this.conversations = snap.val() || {};
            let total = 0;
            Object.values(this.conversations).forEach(c => {
                if (c.unread) total += c.unread;
            });
            this.unreadTotal = total;
            const badge = document.getElementById("pm-unread-badge");
            if (badge) {
                badge.innerText = total;
                badge.classList.toggle("hidden", total === 0);
            }
        });
    },

    openInboxModal() {
        const list = document.getElementById("pm-inbox-list");
        if (!list) return;
        const items = Object.values(this.conversations).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        list.innerHTML = items.length ? items.map(c => `
            <div onclick="PrivateChatModule.openConversationFromInbox('${c.partnerUid}', '${escapeHTML(c.partnerName)}')" class="flex items-center justify-between p-3 bg-slate-950 border ${c.unread ? 'border-purple-500/60' : 'border-slate-800'} rounded-2xl cursor-pointer hover:bg-slate-800">
                <div class="min-w-0">
                    <div class="font-bold text-xs text-white flex items-center gap-2">
                        <span>${escapeHTML(c.partnerName)}</span>
                        ${c.unread ? `<span class="bg-rose-600 text-white text-[10px] px-1.5 rounded-full">${c.unread} جديد</span>` : ""}
                    </div>
                    <div class="text-[11px] text-slate-400 truncate mt-0.5">${escapeHTML(c.lastMessage || "")}</div>
                </div>
                <i class="fa-solid fa-chevron-left text-slate-500 text-xs"></i>
            </div>
        `).join("") : `<div class="text-xs text-slate-500 text-center py-8">صندوق الرسائل الخاصة فارغ حالياً.</div>`;
        document.getElementById("pm-inbox-modal").classList.remove("hidden");
    },

    openConversationFromInbox(partnerUid, partnerName) {
        document.getElementById("pm-inbox-modal").classList.add("hidden");
        viewedProfileUser = { uid: partnerUid, name: partnerName };
        startPrivateWithViewed();
    },

    markChatAsRead(partnerUid) {
        if (!currentUser || !partnerUid) return;
        db.ref(`pm_inbox/${currentUser.uid}/${partnerUid}/unread`).set(0);
    },

    notifyTyping(partnerUid) {
        if (!currentUser || !partnerUid) return;
        const chatId = this.getChatId(currentUser.uid, partnerUid);
        db.ref(`pm_typing/${chatId}/${currentUser.uid}`).set(true);
        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            db.ref(`pm_typing/${chatId}/${currentUser.uid}`).remove();
        }, 2000);
    },

    async clearPrivateHistory(targetUid) {
        const chatId = this.getChatId(currentUser.uid, targetUid);
        await db.ref(`private_chats/${chatId}`).remove();
        await db.ref(`pm_inbox/${currentUser.uid}/${targetUid}`).remove();
        document.getElementById("pm-messages-box").innerHTML = `<div class="text-[11px] text-slate-500 text-center py-4">تم مسح سجل المحادثة.</div>`;
    }
};
