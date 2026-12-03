function ccSafeEscapeHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let currentUser = null;
let currentRoom = 'general';
let userCoins = 500;
let soundEnabled = true;
let activePrivateUser = null;
let currentUserFilter = 'all';
let allOnlineUsers = [];

// صوت تنبيه خفيف
function playBeep(freq = 600) {
    if (!soundEnabled) return;
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
    } catch (e) {}
}

function switchLoginTab(tab) {
    document.getElementById('guest-form').classList.toggle('hidden', tab !== 'guest');
    document.getElementById('member-form').classList.toggle('hidden', tab !== 'member');
    document.getElementById('tab-guest').className = tab === 'guest' ? 'flex-1 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white transition' : 'flex-1 py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition';
    document.getElementById('tab-member').className = tab === 'member' ? 'flex-1 py-2 rounded-lg text-xs font-bold bg-purple-600 text-white transition' : 'flex-1 py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition';
}

// 1. دخول الزوار الحقيقي عبر Firebase Anonymous Auth
async function handleGuestLogin(e) {
    e.preventDefault();
    const name = document.getElementById('guest-name').value.trim();
    const gender = document.getElementById('guest-gender').value;
    const roomSelect = document.getElementById('guest-room');
    currentRoom = roomSelect.value;

    try {
        const cred = await auth.signInAnonymously();
        currentUser = {
            uid: cred.user.uid,
            name: name,
            rank: 'guest',
            badge: gender === 'male' ? '👨' : '👩',
            type: 'guest',
            room: currentRoom
        };
        registerPresence();
        enterChat(roomSelect.options[roomSelect.selectedIndex].text);
    } catch (err) {
        alert("تأكد من تفعيل Anonymous في Firebase Authentication!\n" + err.message);
    }
}

// 2. دخول الإدارة والأعضاء عبر Email/Password
async function handleMemberLogin(e) {
    e.preventDefault();
    const email = document.getElementById('member-email').value.trim();
    const pass = document.getElementById('member-pass').value;

    try {
        const cred = await auth.signInWithEmailAndPassword(email, pass);
        currentUser = {
            uid: cred.user.uid,
            name: email.split('@')[0],
            rank: 'owner',
            badge: '👑',
            type: 'staff',
            room: 'general'
        };
        registerPresence();
        enterChat('الغرفة العامة 💬');
    } catch (err) {
        alert("خطأ في بيانات الدخول: " + err.message);
    }
}

// تسجيل التواجد اللحظي وحذفه تلقائياً عند إغلاق المتصفح
function registerPresence() {
    const userRef = db.ref(`online_users/${currentUser.uid}`);
    userRef.set(currentUser);
    userRef.onDisconnect().remove();
}

function enterChat(roomName) {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('current-room-badge').innerText = roomName;
    document.getElementById('my-avatar').innerText = currentUser.badge;
    document.getElementById('my-display-name').innerText = currentUser.name;
    document.getElementById('my-rank-label').innerText = currentUser.rank === 'owner' ? 'مدير عام 👑' : 'عضو زائر';

    listenToOnlineUsers();
    listenToRoomMessages(currentRoom);
    listenToWallPosts();
    listenToPrivateMessages();
    playBeep(750);
}

// الاستماع لقائمة المتواجدين لحظياً
function listenToOnlineUsers() {
    db.ref('online_users').on('value', (snap) => {
        const data = snap.val() || {};
        allOnlineUsers = Object.values(data);
        renderUsers();
    });
}

function renderUsers() {
    const list = document.getElementById('users-list');
    list.innerHTML = '';
    document.getElementById('online-count').innerText = allOnlineUsers.length;
    document.getElementById('mobile-online-count').innerText = allOnlineUsers.length;

    const filtered = allOnlineUsers.filter(u => {
        if (currentUserFilter === 'all') return true;
        return u.type === currentUserFilter;
    });

    filtered.forEach(u => {
        const isMe = u.uid === currentUser.uid;
        const item = document.createElement('div');
        item.className = 'user-item flex items-center justify-between p-2 rounded-xl hover:bg-slate-800 cursor-pointer transition';
        item.onclick = () => !isMe && openPrivateChat(u);
        item.innerHTML = `
            <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm shrink-0">${u.badge}</div>
                <div class="truncate">
                    <div class="text-xs rank-${u.rank} truncate">${escapeHTML(u.name)}</div>
                    <div class="text-[9px] text-slate-500">${u.rank.toUpperCase()}</div>
                </div>
            </div>
            ${!isMe ? '<i class="fa-regular fa-comment-dots text-slate-500 hover:text-blue-400 text-xs"></i>' : '<span class="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">أنت</span>'}
        `;
        list.appendChild(item);
    });
}

// إرسال واستقبال رسائل الغرفة لحظياً
function sendMessage(e) {
    e.preventDefault();
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    if (!text || !currentUser) return;

    db.ref(`rooms/${currentRoom}/messages`).push({
        uid: currentUser.uid,
        name: currentUser.name,
        rank: currentUser.rank,
        badge: currentUser.badge,
        text: text,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    input.value = '';
}

function listenToRoomMessages(roomId) {
    const container = document.getElementById('messages-container');
    container.innerHTML = `<div class="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center text-xs text-slate-400">أهلاً بك في الغرفة! المحادثة متصلة الآن لحظياً.</div>`;

    db.ref(`rooms/${roomId}/messages`).off();
    db.ref(`rooms/${roomId}/messages`).limitToLast(50).on('child_added', (snap) => {
        const msg = snap.val();
        appendMessage(msg);
        if (msg.uid !== currentUser.uid) playBeep(550);
    });
}

function appendMessage(msg) {
    const container = document.getElementById('messages-container');
    const time = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : 'الآن';
    const div = document.createElement('div');
    div.className = 'anim-up flex items-start gap-3 bg-slate-900/60 hover:bg-slate-900 p-2.5 rounded-2xl border border-slate-800/60';
    div.innerHTML = `
        <div class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-base shrink-0 mt-0.5">${msg.badge || '👤'}</div>
        <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
                <span onclick="mentionUser('${escapeHTML(msg.name)}')" class="text-xs rank-${msg.rank} cursor-pointer hover:underline">${escapeHTML(msg.name)}</span>
                <span class="text-[10px] text-slate-500">${time}</span>
            </div>
            <p class="text-sm text-slate-200 mt-1 break-words leading-relaxed">${escapeHTML(msg.text)}</p>
        </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

// حائط المنشورات اللحظي
function publishPost(e) {
    e.preventDefault();
    const content = document.getElementById('post-content').value.trim();
    if (!content || !currentUser) return;

    db.ref('wall_posts').push({
        name: currentUser.name,
        rank: currentUser.rank,
        badge: currentUser.badge,
        content: content,
        likes: 0,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    document.getElementById('post-content').value = '';
    playBeep(700);
}

function listenToWallPosts() {
    const list = document.getElementById('wall-posts-list');
    db.ref('wall_posts').limitToLast(20).on('child_added', (snap) => {
        const p = snap.val();
        const post = document.createElement('div');
        post.className = 'bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 anim-up';
        post.innerHTML = `
            <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center">${p.badge}</span>
                <div>
                    <div class="text-xs rank-${p.rank}">${escapeHTML(p.name)}</div>
                    <div class="text-[10px] text-slate-500">منشور عام</div>
                </div>
            </div>
            <p class="text-sm text-slate-200 leading-relaxed">${escapeHTML(p.content)}</p>
            <div class="pt-2 border-t border-slate-800/80 flex items-center gap-4 text-xs text-slate-400">
                <button onclick="likeWallPost('${snap.key}')" class="hover:text-rose-500 flex items-center gap-1 transition">
                    <i class="fa-solid fa-heart text-rose-500"></i> <span>${p.likes || 0}</span> إعجاب
                </button>
            </div>
        `;
        list.prepend(post);
    });
}

// الشات الخاص اللحظي بين أي عضوين
function getChatId(uid1, uid2) {
    return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
}

function openPrivateChat(user) {
    activePrivateUser = user;
    document.getElementById('private-target-name').innerText = user.name;
    document.getElementById('private-messages').innerHTML = '';
    document.getElementById('private-modal').classList.remove('hidden');
    document.getElementById('private-input').focus();

    const chatId = getChatId(currentUser.uid, user.uid);
    db.ref(`private_chats/${chatId}`).off();
    db.ref(`private_chats/${chatId}`).limitToLast(30).on('child_added', (snap) => {
        const m = snap.val();
        const box = document.getElementById('private-messages');
        const isMe = m.senderUid === currentUser.uid;
        box.innerHTML += `<div class="${isMe ? 'bg-purple-600/20 border-purple-500/30 mr-4' : 'bg-slate-800 border-slate-700 ml-4'} border text-slate-200 p-2 rounded-xl"><b>${escapeHTML(m.senderName)}:</b> ${escapeHTML(m.text)}</div>`;
        box.scrollTop = box.scrollHeight;
    });
}

function sendPrivateMessage(e) {
    e.preventDefault();
    const input = document.getElementById('private-input');
    const text = input.value.trim();
    if (!text || !activePrivateUser) return;

    const chatId = getChatId(currentUser.uid, activePrivateUser.uid);
    db.ref(`private_chats/${chatId}`).push({
        senderUid: currentUser.uid,
        senderName: currentUser.name,
        text: text,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    input.value = '';
    playBeep(680);
}

function listenToPrivateMessages() {
    // تنبيه صوتي عند وصول رسالة خاصة
    db.ref('private_chats').on('child_changed', (snap) => {
        if (snap.key.includes(currentUser.uid)) playBeep(800);
    });
}

// باقي دوال الواجهة
function switchMainView(viewName) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    document.getElementById(`view-${viewName}`).classList.remove('hidden');
    document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white');
        btn.classList.add('text-slate-400');
    });
    const activeBtn = document.getElementById(`nav-${viewName}`);
    activeBtn.classList.add('bg-blue-600', 'text-white');
    activeBtn.classList.remove('text-slate-400');
}

function changeRoom(roomId, roomName) {
    currentRoom = roomId;
    switchMainView('chat');
    document.getElementById('current-room-badge').innerText = roomName;
    listenToRoomMessages(roomId);
}

function filterUserTab(type) {
    currentUserFilter = type;
    ['all', 'vip', 'staff'].forEach(t => {
        const btn = document.getElementById(`utab-${t}`);
        btn.className = t === type ? 'flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-slate-800 text-emerald-400' : 'flex-1 py-1.5 rounded-lg text-[11px] font-bold text-slate-400 hover:text-white';
    });
    renderUsers();
}

function closePrivateModal() { document.getElementById('private-modal').classList.add('hidden'); activePrivateUser = null; }
function toggleEmojiBar() { document.getElementById('emoji-bar').classList.toggle('hidden'); }
function addEmoji(emoji) { const input = document.getElementById('message-input'); input.value += emoji; input.focus(); }
function mentionUser(name) { const input = document.getElementById('message-input'); input.value += `@${name} `; input.focus(); }
function toggleSidebar(id) {
    const el = document.getElementById(id);
    if (id === 'left-nav-sidebar') el.classList.toggle('translate-x-full');
    else el.classList.toggle('-translate-x-full');
}
function toggleSound() {
    soundEnabled = !soundEnabled;
    document.getElementById('sound-btn').innerHTML = soundEnabled ? '<i class="fa-solid fa-volume-high"></i>' : '<i class="fa-solid fa-volume-xmark text-rose-400"></i>';
}
function filterUsers() {
    const q = document.getElementById('search-user').value.toLowerCase();
    document.querySelectorAll('.user-item').forEach(el => {
        el.style.display = el.innerText.toLowerCase().includes(q) ? 'flex' : 'none';
    });
}
function openGiftsModal() { document.getElementById('gifts-modal').classList.remove('hidden'); }
function closeGiftsModal() { document.getElementById('gifts-modal').classList.add('hidden'); }
function sendGift(giftName, cost) {
    if (userCoins < cost) { alert('رصيدك غير كافٍ!'); return; }
    userCoins -= cost;
    document.getElementById('user-coins').innerText = userCoins;
    closeGiftsModal();
    db.ref(`rooms/${currentRoom}/messages`).push({
        uid: 'system',
        name: 'نظام الهدايا 🎁',
        rank: 'owner',
        badge: '🎁',
        text: `أرسل ${currentUser.name} هدية (${giftName}) لجميع المتواجدين!`,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
}
function subscribeVip(planName, cost) {
    if (userCoins < cost) { alert('رصيدك غير كافٍ!'); return; }
    userCoins -= cost;
    document.getElementById('user-coins').innerText = userCoins;
    currentUser.rank = 'vip';
    currentUser.badge = '👑';
    db.ref(`online_users/${currentUser.uid}`).update({ rank: 'vip', badge: '👑', type: 'vip' });
    switchMainView('chat');
}
function escapeHTML(str) {
    return String(str).replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag]));
}
function logout() {
    if (currentUser) db.ref(`online_users/${currentUser.uid}`).remove();
    auth.signOut().then(() => location.reload());
}

window.likeWallPost = function(postId) {
  if (!postId || typeof db === "undefined") return;
  return db.ref("wall_posts/" + postId + "/likes").set(firebase.database.ServerValue.increment(1));
};
