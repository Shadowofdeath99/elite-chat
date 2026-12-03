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
// وحدة نظام الصداقة المتكامل (إرسال/قبول/رفض/قائمة الأصدقاء) ونظام التجاهل والحظر الشخصي
const FriendsIgnoreModule = {
    pendingRequests: {},

    initFriendsListeners() {
        if (!currentUser) return;
        window.__ccRef(`friend_requests/${currentUser.uid}`).on("value", (snap) => {
            this.pendingRequests = snap.val() || {};
            const count = Object.keys(this.pendingRequests).length;
            const badge = document.getElementById("friends-req-badge");
            if (badge) {
                badge.innerText = count;
                badge.classList.toggle("hidden", count === 0);
            }
        });
    },

    async sendFriendRequest(targetUid) {
        if (targetUid === currentUser.uid) return;
        if (currentUser.friends && currentUser.friends[targetUid]) return alert("هذا العضو في قائمة أصدقائك بالفعل!");
        await window.__ccRef(`friend_requests/${targetUid}/${currentUser.uid}`).set({
            fromUid: currentUser.uid,
            fromName: currentUser.name,
            fromRank: currentUser.rank,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },

    async acceptFriendRequest(fromUid) {
        await window.__ccRef(`profiles/${currentUser.uid}/friends/${fromUid}`).set(true);
        await window.__ccRef(`profiles/${fromUid}/friends/${currentUser.uid}`).set(true);
        await window.__ccRef(`friend_requests/${currentUser.uid}/${fromUid}`).remove();
        this.openFriendsModal();
    },

    async rejectFriendRequest(fromUid) {
        await window.__ccRef(`friend_requests/${currentUser.uid}/${fromUid}`).remove();
        this.openFriendsModal();
    },

    async removeFriend(friendUid) {
        await window.__ccRef(`profiles/${currentUser.uid}/friends/${friendUid}`).remove();
        await window.__ccRef(`profiles/${friendUid}/friends/${currentUser.uid}`).remove();
        this.openFriendsModal();
    },

    async toggleIgnoreUser(targetUid) {
        const ref = window.__ccRef(`profiles/${currentUser.uid}/ignoredUsers/${targetUid}`);
        const snap = await ref.once("value");
        if (snap.exists()) {
            await ref.remove();
            return false;
        } else {
            await ref.set(true);
            return true;
        }
    },

    async openFriendsModal() {
        const reqBox = document.getElementById("friend-requests-list");
        const friendsBox = document.getElementById("my-friends-list");
        const ignoredBox = document.getElementById("my-ignored-list");

        // 1. الطلبات الواردة
        const reqs = Object.values(this.pendingRequests);
        reqBox.innerHTML = reqs.length ? reqs.map(r => `
            <div class="flex items-center justify-between p-2.5 bg-slate-950 border border-blue-500/30 rounded-xl text-xs">
                <span class="font-bold text-white">${escapeHTML(r.fromName)}</span>
                <div class="flex gap-1.5">
                    <button onclick="FriendsIgnoreModule.acceptFriendRequest('${r.fromUid}')" class="bg-emerald-600 text-white px-2.5 py-1 rounded-lg font-bold">قبول ✔</button>
                    <button onclick="FriendsIgnoreModule.rejectFriendRequest('${r.fromUid}')" class="bg-rose-600/20 text-rose-400 px-2.5 py-1 rounded-lg font-bold">رفض ✖</button>
                </div>
            </div>
        `).join("") : `<div class="text-[11px] text-slate-500">لا توجد طلبات صداقة معلقة.</div>`;

        // 2. قائمة الأصدقاء
        const friendUids = Object.keys(currentUser.friends || {});
        friendsBox.innerHTML = "";
        for (const fUid of friendUids) {
            const snap = await window.__ccRef(`profiles/${fUid}`).once("value");
            const fProf = snap.val() || { uid: fUid, name: "صديق" };
            const isOnline = allOnlineUsers.some(u => u.uid === fUid);
            friendsBox.innerHTML += `
                <div class="flex items-center justify-between p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs">
                    <div class="flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-slate-600'}"></span>
                        <span onclick="document.getElementById('friends-modal').classList.add('hidden'); openProfileModal('${fUid}')" class="font-bold cursor-pointer hover:underline">${escapeHTML(fProf.name)}</span>
                    </div>
                    <div class="flex gap-1.5">
                        <button onclick="document.getElementById('friends-modal').classList.add('hidden'); PrivateChatModule.openConversationFromInbox('${fUid}', '${escapeHTML(fProf.name)}')" class="bg-purple-600/20 text-purple-300 px-2 py-1 rounded-lg">خاص</button>
                        <button onclick="FriendsIgnoreModule.removeFriend('${fUid}')" class="text-rose-400 px-1.5" title="إزالة صديق"><i class="fa-solid fa-user-minus"></i></button>
                    </div>
                </div>`;
        }
        if (!friendUids.length) friendsBox.innerHTML = `<div class="text-[11px] text-slate-500">قائمة أصدقائك فارغة حالياً.</div>`;

        // 3. قائمة المتجاهلين
        const ignoredUids = Object.keys(currentUser.ignoredUsers || {});
        ignoredBox.innerHTML = "";
        for (const iUid of ignoredUids) {
            const snap = await window.__ccRef(`profiles/${iUid}/name`).once("value");
            const iName = snap.val() || iUid.slice(0, 8);
            ignoredBox.innerHTML += `
                <div class="flex items-center justify-between p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs">
                    <span class="text-slate-300">${escapeHTML(iName)}</span>
                    <button onclick="FriendsIgnoreModule.toggleIgnoreUser('${iUid}').then(()=>FriendsIgnoreModule.openFriendsModal())" class="bg-slate-800 text-amber-400 px-2 py-1 rounded-lg text-[11px]">إلغاء التجاهل</button>
                </div>`;
        }
        if (!ignoredUids.length) ignoredBox.innerHTML = `<div class="text-[11px] text-slate-500">لا يوجد أعضاء في قائمة التجاهل.</div>`;

        document.getElementById("friends-modal").classList.remove("hidden");
    }
};
