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
function ccSafeEscapeHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}


// دعم إكمال الدخول عبر Redirect تلقائياً إذا حظر المتصفح الـ Popup
if (typeof auth !== "undefined" && auth.getRedirectResult) {
    auth.getRedirectResult().then(async (res) => {
        if (res && res.user && typeof handleSocialAuthSuccess === "function") {
            await handleSocialAuthSuccess(res.user);
        }
    }).catch(() => {});
}


function switchAuthMode(mode) {
    ["guest", "login", "register", "recover"].forEach(m => {
        const formEl = document.getElementById("form-" + m);
        const tabEl = document.getElementById("auth-tab-" + m);
        if (formEl) {
            if (m === mode) formEl.classList.remove("hidden");
            else formEl.classList.add("hidden");
        }
        if (tabEl) {
            tabEl.className = (m === mode)
                ? "flex-1 py-2 rounded-lg text-[11px] font-bold bg-blue-600 text-white"
                : "flex-1 py-2 rounded-lg text-[11px] font-bold text-slate-400 hover:text-white";
        }
    });
}

let currentUser = null;
let currentRoom = "general";
function syncAppState(key, value) {
    if (window.CCState && typeof window.CCState.set === "function") {
        window.CCState.set(key, value);
    }
}

let allOnlineUsers = [];
let activePrivateUser = null;
let viewedProfileUser = null;
let soundEnabled = true;

// ملء قائمة الأعمار (5 إلى 99) عند تحميل الصفحة
window.addEventListener("DOMContentLoaded", () => {
    const ageSelect = document.getElementById("guest-age");
    if (ageSelect) {
        for (let i = 5; i <= 99; i++) {
            ageSelect.innerHTML += `<option value="${i}" ${i === 25 ? "selected" : ""}>${i} سنة</option>`;
        }
    }
    const regAge = document.getElementById("reg-age");
    if (regAge) {
        for (let i = 5; i <= 99; i++) {
            regAge.innerHTML += `<option value="${i}" ${i === 25 ? "selected" : ""}>${i} سنة</option>`;
        }
    }
    renderRoomsSidebar();
    AuthSecurityModule.initAutoSessionRestore();
    UiHelpers.bindShortcuts();
    const savedTheme = localStorage.getItem("elite_theme");
    if (savedTheme) ThemesManager.applyTheme(savedTheme);
});



// 1. دخول الزوار
async function handleGuestEntry(e) {
    e.preventDefault();
    if (await AuthSecurityModule.checkDeviceBan()) {
        return alert("تم حظر هذا الجهاز من دخول الشات نهائياً.");
    }
    const name = document.getElementById("guest-name").value.trim();
    const gender = document.getElementById("guest-gender").value;
    const age = document.getElementById("guest-age").value;

    try {
        const cred = await auth.signInAnonymously();
        const profSnap = await window.__ccRef(`profiles/${cred.user.uid}`).once("value");
        const saved = profSnap.val() || {};

        currentUser = {
            uid: cred.user.uid,
            name: name,
            gender: gender,
            age: age,
            rank: saved.rank || "guest",
            coins: saved.coins ?? 500,
            rubies: saved.rubies ?? 20,
            xp: saved.xp ?? 0,
            bio: saved.bio || "عضو في شات النخبة VIP ✨",
            mood: saved.mood || "متصل ومستعد للدردشة 💬",
            status: "online",
            pmPrivacy: saved.pmPrivacy || "all",
            customColor: saved.customColor || "",
            customGlow: saved.customGlow || false,
            avatarUrl: saved.avatarUrl || "",
            coverClass: saved.coverClass || "from-blue-600 via-indigo-600 to-purple-600",
            deviceFp: AuthSecurityModule.getDeviceFingerprint(),
            room: currentRoom
        };
        await window.__ccRef(`profiles/${currentUser.uid}`).update(currentUser);
        bootChatSession(true);
    } catch (err) {
        alert("خطأ في الدخول: " + err.message);
    }
}

// 2. تسجيل عضوية جديدة بسؤال أمان
async function handleMemberRegister(e) {
    e.preventDefault();
    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const pass = document.getElementById("reg-pass").value;
    const age = document.getElementById("reg-age").value;
    const gender = document.getElementById("reg-gender").value;
    const q = document.getElementById("reg-sec-q").value.trim();
    const a = document.getElementById("reg-sec-a").value.trim();

    try {
        currentUser = await AuthSecurityModule.registerMemberWithSecurity(email, pass, name, age, gender, q, a);
        currentUser.room = currentRoom;
        bootChatSession(true);
    } catch (err) {
        alert("خطأ في التسجيل: " + err.message);
    }
}

// 3. دخول الأعضاء والإدارة
async function handleMemberLogin(e) {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const pass = document.getElementById("login-pass").value;

    try {
        const cred = await auth.signInWithEmailAndPassword(email, pass);
        const isFounder = cred.user.uid === APP_CONFIG.FOUNDER_UID;
        const profSnap = await window.__ccRef(`profiles/${cred.user.uid}`).once("value");
        const saved = profSnap.val() || {};

        currentUser = {
            uid: cred.user.uid,
            name: saved.name || (isFounder ? "مؤسس الموقع" : email.split("@")[0]),
            gender: saved.gender || "male",
            age: saved.age || 30,
            rank: isFounder ? "founder" : (saved.rank || "member"),
            coins: isFounder ? 999999 : (saved.coins ?? 1000),
            rubies: isFounder ? 99999 : (saved.rubies ?? 50),
            xp: saved.xp ?? 500,
            bio: saved.bio || (isFounder ? "مؤسس الموقع والمدير الأعلى 👼" : "عضو مميز في شات النخبة"),
            mood: saved.mood || "إدارة ومتابعة 🛡️",
            status: "online",
            pmPrivacy: saved.pmPrivacy || "all",
            customColor: saved.customColor || (isFounder ? "#ff6b00" : ""),
            customGlow: saved.customGlow ?? isFounder,
            avatarUrl: saved.avatarUrl || "",
            coverClass: saved.coverClass || "from-orange-600 via-rose-600 to-purple-700",
            room: currentRoom
        };
        await window.__ccRef(`profiles/${currentUser.uid}`).update(currentUser);
        bootChatSession(false);
    } catch (err) {
        alert("خطأ في بيانات الدخول: " + err.message);
    }
}

async function handleGoogleLogin() {
    try {
        const res = await AuthSecurityModule.signInWithGoogle();
        const u = (res && res.user) ? res.user : res;
        if (!u || !u.uid) {
            throw new Error("لم يتم استلام معرف الحساب من Google.");
        }
        const profSnap = await window.__ccRef(`profiles/${u.uid}`).once("value");
        const saved = profSnap.val() || {};
        currentUser = {
            ...saved,
            ...u,
            uid: u.uid,
            name: saved.name || u.name || u.displayName || "عضو جوجل",
            rank: u.uid === APP_CONFIG.FOUNDER_UID ? "founder" : (saved.rank || u.rank || "member"),
            coins: saved.coins ?? u.coins ?? 1000,
            rubies: saved.rubies ?? u.rubies ?? 30,
            xp: saved.xp ?? u.xp ?? 100,
            avatarUrl: saved.avatarUrl || u.avatarUrl || u.photoURL || "",
            bio: saved.bio || u.bio || "مسجل عبر حساب Google ✨",
            status: "online",
            room: currentRoom
        };
        await window.__ccRef(`profiles/${currentUser.uid}`).update(currentUser);
        bootChatSession(true);
    } catch (err) {
        alert("تعذر الدخول بجوجل: " + err.message);
    }
}

// تشغيل الجلسة وربط كافة المراقبين اللحظيين
function bootChatSession(triggerBotWelcome) {
    document.getElementById("login-screen").classList.add("hidden");

    const presenceRef = window.__ccRef(`online_users/${currentUser.uid}`);
    presenceRef.set(currentUser);
    presenceRef.onDisconnect().remove();

    // مراقبة تحديثات البروفايل والرتبة والاشتراك الموقوت
    window.__ccRef(`profiles/${currentUser.uid}`).on("value", (snap) => {
        if (!snap.exists()) return;
        currentUser = { ...currentUser, ...snap.val() };
        syncAppState("currentUser", currentUser);
        if (currentUser.vipExpiresAt && currentUser.vipExpiresAt <= Date.now()) {
            window.__ccRef(`profiles/${currentUser.uid}`).update({ rank: "member", vipExpiresAt: null });
        }
        updateHeaderUserUI();
        window.__ccRef(`online_users/${currentUser.uid}`).update(currentUser);
    });

    UpdaterEngine.init();
    LevelsXpModule.startAutoEarnLoop();
    PrivateChatModule.initInboxListener();
    FriendsIgnoreModule.initFriendsListeners();
    WelcomeBotsModule.syncSettingsFromDB();
    loadCustomRoomsFromDB();
    PrivateChatModule.initInboxListener();
    FriendsIgnoreModule.initFriendsListeners();
    WelcomeBotsModule.syncSettingsFromDB();
    loadCustomRoomsFromDB();
    listenOnlineUsers();
    switchRoom("general", "الغرفة العامة الرئيسية 💬");
    listenStoriesBar();
    listenWallPosts();
    listenGlobalBroadcast();

    if (canUserDo(currentUser.rank, "all")) {
        document.getElementById("acp-nav-btn").classList.remove("hidden");
        AcpArchiveModule.autoPurgeSevenDaysLogs();
    }

    if (triggerBotWelcome) {
        WelcomeBotsModule.triggerWelcomeSequence(currentRoom, currentUser.name);
    }
}

function updateHeaderUserUI() {
    const rankObj = getRankObj(currentUser.rank);
    const safeXp = Number(currentUser && currentUser.xp) || 0;
    const lvlInfo = (window.LevelsXpModule && typeof window.LevelsXpModule.getLevelInfo === "function")
        ? window.LevelsXpModule.getLevelInfo(safeXp)
        : { level: Math.max(1, Math.floor(safeXp / 100) + 1), nextLevelXp: 100, xp: safeXp };
    document.getElementById("my-header-name").innerHTML = renderStyledUserName(currentUser);
    document.getElementById("my-header-rank").innerHTML = `${rankObj.getBadgeHTML()} ${rankObj.label} • مستوى ${lvlInfo.level}`;
    document.getElementById("header-coins").innerText = currentUser.coins ?? 0;
    document.getElementById("header-rubies").innerText = currentUser.rubies ?? 0;
}

function renderStyledUserName(u) {
    const safe = escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(u.name) : (u.name || "")));
    const rankObj = getRankObj(u.rank);
    const color = u.customColor || rankObj.defaultColor;
    const glow = u.customGlow ? `text-shadow: 0 0 10px ${color};` : "";
    const font = u.customFont ? `font-family: '${u.customFont}', sans-serif;` : "";
    let gradStyle = "";
    if (u.equipped_gradient) {
        const gItem = ShopInventoryModule.catalog.find(x => x.id === u.equipped_gradient);
        if (gItem) gradStyle = gItem.css;
    }
    let badgeHtml = "";
    if (u.equipped_badge) {
        const bItem = ShopInventoryModule.catalog.find(x => x.id === u.equipped_badge);
        if (bItem) badgeHtml = ` <span title="${bItem.name}">${bItem.icon}</span>`;
    }
    return `<span class="font-bold" style="color:${color}; ${glow} ${font} ${gradStyle}">${safe}</span>${badgeHtml}`;
}

// الغرف والرسائل
function renderRoomsSidebar() {
    const box = document.getElementById("rooms-list-container");
    if (!box) return;
    box.innerHTML = RoomsChatModule.defaultRooms.map(r => `
        <button onclick="switchRoom('${r.id}', '${r.name}')" class="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-800 text-xs text-slate-200 transition">
            <span class="truncate">${r.name}</span>
            <span id="room-count-${r.id}" class="bg-slate-800 text-blue-400 px-1.5 py-0.5 rounded text-[10px] font-bold">0</span>
        </button>
    `).join("");
}

function switchRoom(roomId, roomName) {
    const roomMeta = RoomsChatModule.defaultRooms.find(r => r.id === roomId);
    if (roomMeta && getRankObj(currentUser.rank).level < roomMeta.minLevel) {
        return alert("هذه الغرفة مخصصة للإدارة والمشرفين فقط!");
    }
    currentRoom = roomId;
    syncAppState("currentRoom", currentRoom);
    document.getElementById("active-room-title").innerText = roomName;
    window.__ccRef(`online_users/${currentUser.uid}/room`).set(roomId);
    switchCenterView("chat");
    listenRoomMessages(roomId);
    listenRoomMics(roomId);
    listenRoomEnvelopes(roomId);
}

function listenRoomMessages(roomId) {
    const box = document.getElementById("messages-container");
    box.innerHTML = `<div class="text-center py-1"><button onclick="RoomsChatModule.loadOlderMessages('${ccSafeEscapeHtml(roomId)}')" class="bg-slate-800/80 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded-full text-[11px] border border-slate-700">⬆️ تحميل رسائل أقدم</button></div>`;
    RoomsChatModule.oldestLoadedTimestamp = null;
    window.__ccRef(`rooms/${roomId}/messages`).off();
    window.__ccRef(`rooms/${roomId}/messages`).limitToLast(50).on("child_added", (snap) => {
        const m = snap.val();
        if (m && m.timestamp && (!RoomsChatModule.oldestLoadedTimestamp || m.timestamp < RoomsChatModule.oldestLoadedTimestamp)) {
            RoomsChatModule.oldestLoadedTimestamp = m.timestamp;
        }
        const msg = snap.val();
        if (currentUser.ignoredUsers && currentUser.ignoredUsers[msg.uid]) return;
        if (msg.isWhisper && msg.uid !== currentUser.uid && msg.whisperToUid !== currentUser.uid) return;
        if (msg.isWhisper && msg.whisperToUid === currentUser.uid) VoiceMicsModule.playTone("pm");
        appendChatMessage(snap.key, msg);
    });
    window.__ccRef(`rooms/${roomId}/messages`).on("child_removed", (snap) => {
        const el = document.getElementById(`msg-${snap.key}`);
        if (el) el.remove();
    });
}

function appendChatMessage(key, msg, prepend = false) {
    const box = document.getElementById("messages-container");
    const rankObj = getRankObj(msg.rank);
    const canDel = getRankObj(currentUser.rank).level >= 6;
    const ytId = MediaEphemeralModule.extractYouTubeId(msg.text || "");

    let quoteHTML = "";
    if (msg.replyTo) {
        const userBorderColor = (
            msg.replyBorderColor ||
            msg.replyColor ||
            (msg.uid === (currentUser && currentUser.uid) ? (localStorage.getItem("cc_reply_border_color") || "") : "") ||
            "#38bdf8"
        );
        quoteHTML = `<div class="cc-reply-box mt-1.5 mb-1.5 px-3 py-1.5 rounded-xl text-[11.5px] leading-relaxed shadow-sm" style="background-color:var(--bg-elevated, var(--bg-surface-solid)); color:var(--text-main); border:1.5px solid ${escapeHTML(String(userBorderColor))}; border-right-width:4px;">↩️ <b style="color:var(--text-main);">${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(msg.replyTo.name) : (msg.replyTo.name || "")))}:</b> <span style="color:var(--text-secondary);">${escapeHTML(msg.replyTo.text)}</span></div>`;
    }

    let bodyHTML = "";
    if (msg.mediaType === "normal_image") {
        const safeSrc = String(msg.imageData || "").startsWith("data:image/") ? msg.imageData : "";
        bodyHTML = safeSrc
            ? `<div class="mt-1.5"><img src="${safeSrc}" alt="صورة" data-normal-image="1" onclick="event.preventDefault(); event.stopPropagation(); if (typeof openNormalImage === 'function') { openNormalImage(this.src); } else if (typeof window.openNormalImage === 'function') { window.openNormalImage(this.src); }" style="max-height:260px;max-width:100%;border-radius:16px;border:1.5px solid rgba(212,175,55,0.45);box-shadow:0 8px 24px rgba(2,6,23,0.45),0 0 0 2px rgba(212,175,55,0.12);background:linear-gradient(145deg,#0f172a,#1e293b);padding:4px;cursor:pointer;object-fit:contain;" /></div>`
            : `<span class="text-[11px] text-rose-400 italic">تعذر عرض الصورة</span>`;
    } else if (msg.mediaType === "ephemeral_image") {
        const sec = [3, 5, 10].includes(Number(msg.selfDestructSec)) ? Number(msg.selfDestructSec) : 5;
        const hasImg = typeof msg.imageData === "string" && msg.imageData.startsWith("data:image/");
        if (!window.__ccEphemeralStore) window.__ccEphemeralStore = {};
        if (hasImg) window.__ccEphemeralStore[key] = msg.imageData;
        bodyHTML = `<button type="button" data-ephemeral-key="${key}" data-ephemeral-sec="${sec}" onclick="openEphemeralImage('${key}', this)" class="mt-1 bg-rose-500/20 border border-rose-500/40 text-rose-300 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2"><i class="fa-solid fa-eye"></i> اضغط للمشاهدة (${sec} ثوانٍ)</button>`;
    } else if (msg.mediaType === "voice_note") {
        bodyHTML = `<div class="mt-1.5"><audio controls src="${msg.audioData}" class="h-8 max-w-[230px] rounded-lg"></audio></div>`;
    } else if (msg.mediaType === "sticker") {
        bodyHTML = `<div class="mt-1 inline-block bg-slate-800/60 border border-slate-700 rounded-2xl px-4 py-2 text-center"><div class="text-3xl">${msg.stickerEmoji}</div><div class="text-[10px] text-amber-300 mt-1">${escapeHTML(msg.text)}</div></div>`;
    } else {
        const formatted = RoomsChatModule.formatMessageHTML(msg.text || "");
        const fWeight = msg.isBold ? "font-weight:900;" : "";
        const fStyle = msg.isItalic ? "font-style:italic;" : "";
        const fFamily = msg.fontFamily ? `font-family:'${msg.fontFamily}',sans-serif;` : "";
        const bgBox = msg.msgBg && msg.msgBg !== "transparent" ? `background:${msg.msgBg}; padding:4px 10px; border-radius:10px; display:inline-block;` : "";
        const fSize = msg.fontSize ? `font-size:${escapeHTML(String(msg.fontSize))};` : "font-size:var(--cc-msg-font, clamp(14.5px, 0.9vw + 11.2px, 17px));";
        bodyHTML = `${quoteHTML}<p class="mt-1 break-words" style="color:${msg.textColor || '#0f172a'}; ${fSize} line-height:1.7; ${fWeight} ${fStyle} ${fFamily} ${bgBox}">${formatted}</p>`;
        if (ytId) bodyHTML += MediaEphemeralModule.renderYouTubeEmbed(ytId);
    }

    const userCardBorder = (
        msg.msgBorderColor ||
        msg.replyBorderColor ||
        (msg.uid === (currentUser && currentUser.uid) ? (localStorage.getItem("cc_msg_box_border") || localStorage.getItem("cc_reply_border_color") || "") : "") ||
        "#38bdf8"
    );
    const div = document.createElement("div");
    div.id = `msg-${key}`;
    div.className = "cc-chat-bubble-card flex items-start gap-2.5 p-2.5 rounded-2xl shadow-sm";
    div.style.backgroundColor = "var(--bg-surface-solid)"; div.style.color = "var(--text-main)";
    div.style.color = "#0f172a";
    div.style.border = `1.5px solid ${String(userCardBorder)}`;
    div.innerHTML = `
        <div onclick="openProfileModal('${msg.uid}')" class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 cursor-pointer overflow-hidden">
            ${msg.avatarUrl ? `<img src="${escapeHTML(msg.avatarUrl)}" class="w-full h-full object-cover">` : rankObj.getBadgeHTML()}
        </div>
        <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 truncate">
                    ${rankObj.getBadgeHTML()}
                    <span onclick="openProfileModal('${msg.uid}')" class="text-xs cursor-pointer hover:underline">${renderStyledUserName(msg)}</span>
                    ${msg.isWhisper ? `<span class="text-[10px] bg-purple-600 text-white px-1.5 rounded">همس خاص لـ ${escapeHTML(msg.whisperToName)}</span>` : ""}
                </div>
                <div class="flex items-center gap-2 text-slate-500 text-xs">
                    <button onclick="RoomsChatModule.setReplyTo('${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(msg.name) : (msg.name || "")))}', '${escapeHTML(msg.text || "وسائط")}')" title="رد مقتبس"><i class="fa-solid fa-reply hover:text-blue-400"></i></button>
                    <button onclick="RoomsChatModule.setWhisperTo('${msg.uid}', '${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(msg.name) : (msg.name || "")))}')" title="همس خاص في الغرفة"><i class="fa-solid fa-user-secret hover:text-purple-400"></i></button>
                    <button onclick="mentionUser('${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(msg.name) : (msg.name || "")))}')" title="منشن"><i class="fa-solid fa-at"></i></button>
                    <button onclick="WhisperReportsModule.submitReport('${msg.uid}', '${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(msg.name) : (msg.name || "")))}', 'تبليغ سريع', '${escapeHTML(msg.text || "")}').then(()=>alert('تم إرسال البلاغ للإدارة'))" title="تبليغ"><i class="fa-solid fa-flag hover:text-amber-400"></i></button>
                    ${canDel ? `<button onclick="deleteRoomMessage('${currentRoom}', '${key}')" title="حذف"><i class="fa-solid fa-trash hover:text-rose-500"></i></button>` : ""}
                </div>
            </div>
            ${bodyHTML}
        </div>
    `;
    if (prepend && box.children.length > 1) { box.insertBefore(div, box.children[1]); } else { box.appendChild(div); box.scrollTop = box.scrollHeight; }
}

function sendChatMessage(e) {
    e.preventDefault();
    const input = document.getElementById("chat-msg-input");
    const rawText = input.value.trim();
    if (!rawText) return;
    if (!RoomsChatModule.canSendNow()) return alert("يرجى الانتظار ثانيتين بين كل رسالة وأخرى.");

    const cleanText = AcpArchiveModule.filterBadWords(rawText);
    const payload = {
        uid: currentUser.uid,
        name: currentUser.name,
        rank: currentUser.rank,
        avatarUrl: currentUser.avatarUrl || "",
        customColor: currentUser.customColor || "",
        customGlow: currentUser.customGlow || false,
        textColor: document.getElementById("msg-color-picker").value,
        isBold: RoomsChatModule.textFormat.bold,
        isItalic: RoomsChatModule.textFormat.italic,
        fontFamily: RoomsChatModule.textFormat.font,
        msgBg: RoomsChatModule.textFormat.bg,
        replyTo: RoomsChatModule.activeReply || null,
        isWhisper: !!RoomsChatModule.activeWhisperTarget,
        whisperToUid: RoomsChatModule.activeWhisperTarget?.uid || null,
        whisperToName: RoomsChatModule.activeWhisperTarget?.name || null,
        text: cleanText,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    };
    RoomsChatModule.clearComposerContext();
    window.__ccRef(`rooms/${currentRoom}/messages`).push(payload);
    AcpArchiveModule.logConversation("public", currentUser.uid, currentUser.name, currentRoom, cleanText);
    LevelsXpModule.awardChatActivity();
    WelcomeBotsModule.handleMentionReply(currentRoom, "", currentUser.name, cleanText);
    input.value = "";
}

function showViewerModal(modal, imgTag, src, labelText, mode) {
    modal.dataset.viewerMode = mode || "normal";
    modal.classList.remove("hidden");
    modal.style.setProperty("display", "flex", "important");
    modal.style.setProperty("position", "fixed", "important");
    modal.style.setProperty("inset", "0", "important");
    modal.style.setProperty("z-index", "99999", "important");
    modal.style.setProperty("opacity", "1", "important");
    modal.style.setProperty("visibility", "visible", "important");
    modal.style.setProperty("background", "rgba(0, 0, 0, 0.92)", "important");

    imgTag.classList.remove("hidden");
    imgTag.style.setProperty("display", "block", "important");
    imgTag.style.setProperty("opacity", "1", "important");
    imgTag.style.setProperty("visibility", "visible", "important");
    imgTag.style.setProperty("max-width", "100%", "important");
    imgTag.style.setProperty("max-height", "75vh", "important");
    imgTag.style.setProperty("margin", "0 auto", "important");
    imgTag.src = src;

    const headerTitle = modal.querySelector("span.text-amber-400");
    if (headerTitle && labelText) headerTitle.textContent = labelText;

    if (!window.__ccNormalViewerGuardBound) {
        window.__ccNormalViewerGuardBound = true;
        setInterval(() => {
            const m = document.getElementById("ephemeral-viewer-modal");
            const t = document.getElementById("ephemeral-img-tag");
            if (false && m && t && m.dataset.viewerMode === "normal") {
                if (m.classList.contains("hidden") || getComputedStyle(m).display === "none") {
                    m.classList.remove("hidden");
                    m.style.setProperty("display", "flex", "important");
                    m.style.setProperty("opacity", "1", "important");
                    m.style.setProperty("visibility", "visible", "important");
                }
            }
        }, 500);
    }
}

function hideViewerModal(modal, imgTag) {
    if (window.__ccEphemeralTimer) {
        clearInterval(window.__ccEphemeralTimer);
        window.__ccEphemeralTimer = null;
    }
    if (modal) {
        modal.dataset.viewerMode = "";
    }
    if (imgTag) {
        imgTag.onload = null;
        imgTag.onerror = null;
        imgTag.src = "";
    }
    const badge = document.getElementById("cc-ephemeral-countdown");
    if (badge) badge.textContent = "";
    if (modal) {
        modal.classList.add("hidden");
        modal.style.setProperty("display", "none", "important");
    }
}

function closeEliteViewerModal() {
    if (window.__ccEphemeralTimer) {
        clearInterval(window.__ccEphemeralTimer);
        window.__ccEphemeralTimer = null;
    }
    const modal = document.getElementById('cc-normal-viewer-modal');
    const imgEl = document.getElementById('cc-normal-viewer-img');
    if (imgEl) {
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = '';
    }
    if (modal) {
        modal.dataset.mode = '';
        modal.classList.add('hidden');
        modal.style.setProperty('display', 'none', 'important');
    }
}

window.ccHideEphemeralViewer = closeEliteViewerModal;

function ensureEliteViewerModal(mode, titleText, footerHtml) {
    mode = mode || 'normal';
    titleText = titleText || 'شات النخبة • معرض الصور';
    footerHtml = footerHtml || '<span style="color:#fbbf24;">●</span><span>وضع العرض العادي — تبقى الصورة ظاهرة ولا تُمسح نهائياً</span>';
    let modal = document.getElementById('cc-normal-viewer-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'cc-normal-viewer-modal';
        modal.style.cssText = [
            'position:fixed',
            'inset:0',
            'z-index:2147483647',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'padding:18px',
            'background:radial-gradient(circle at center,rgba(15,23,42,0.9),rgba(2,6,23,0.97))',
            'backdrop-filter:blur(6px)'
        ].join(';');

        const frame = document.createElement('div');
        frame.id = 'cc-normal-chat-frame';
        frame.style.cssText = [
            'position:relative',
            'background:linear-gradient(160deg,#0b1120 0%,#111827 55%,#090d16 100%)',
            'border:1.5px solid rgba(212,175,55,0.55)',
            'border-radius:24px',
            'max-width:740px',
            'width:100%',
            'padding:16px 18px 18px',
            'text-align:center',
            'box-shadow:0 24px 64px rgba(0,0,0,0.85),0 0 28px rgba(212,175,55,0.16)'
        ].join(';');

        const topBar = document.createElement('div');
        topBar.style.cssText = [
            'display:flex',
            'justify-content:space-between',
            'align-items:center',
            'gap:10px',
            'padding-bottom:12px',
            'margin-bottom:14px',
            'border-bottom:1px solid rgba(212,175,55,0.22)'
        ].join(';');

        const brandBadge = document.createElement('div');
        brandBadge.id = 'cc-elite-viewer-title-wrap';
        brandBadge.style.cssText = 'display:flex;align-items:center;gap:8px;';
        brandBadge.innerHTML = [
            '<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:10px;background:rgba(212,175,55,0.14);border:1px solid rgba(212,175,55,0.45);color:#fbbf24;font-size:13px;">✦</span>',
            '<span id="cc-elite-viewer-title" style="font-size:13px;font-weight:800;color:#fbbf24;letter-spacing:0.2px;"></span>'
        ].join('');

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = '✕';
        closeBtn.title = 'إغلاق';
        closeBtn.style.cssText = [
            'background:rgba(30,41,59,0.9)',
            'color:#f8fafc',
            'border:1px solid rgba(212,175,55,0.35)',
            'border-radius:12px',
            'padding:5px 12px',
            'font-size:13px',
            'font-weight:800',
            'cursor:pointer',
            'transition:all 0.2s ease'
        ].join(';');
        closeBtn.onclick = closeEliteViewerModal;

        const imgWrapper = document.createElement('div');
        imgWrapper.style.cssText = [
            'position:relative',
            'padding:8px',
            'border-radius:18px',
            'background:rgba(2,6,23,0.75)',
            'border:1px solid rgba(148,163,184,0.18)',
            'box-shadow:inset 0 0 24px rgba(0,0,0,0.65)'
        ].join(';');

        const imgEl = document.createElement('img');
        imgEl.id = 'cc-normal-viewer-img';
        imgEl.alt = 'معاينة الصورة';
        imgEl.style.cssText = [
            'display:block',
            'max-width:100%',
            'max-height:72vh',
            'margin:0 auto',
            'border-radius:14px',
            'object-fit:contain'
        ].join(';');

        const footerHint = document.createElement('div');
        footerHint.id = 'cc-elite-viewer-footer';
        footerHint.style.cssText = [
            'margin-top:12px',
            'font-size:11.5px',
            'color:#cbd5e1',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'gap:6px'
        ].join(';');

        imgWrapper.appendChild(imgEl);
        topBar.appendChild(brandBadge);
        topBar.appendChild(closeBtn);
        frame.appendChild(topBar);
        frame.appendChild(imgWrapper);
        frame.appendChild(footerHint);
        modal.appendChild(frame);
        document.body.appendChild(modal);

        modal.addEventListener('click', (ev) => {
            if (ev.target === modal && modal.dataset.mode !== 'ephemeral') {
                closeEliteViewerModal();
            }
        });
    }

    modal.dataset.mode = mode;
    const titleEl = document.getElementById('cc-elite-viewer-title');
    if (titleEl) titleEl.textContent = titleText;
    const footerEl = document.getElementById('cc-elite-viewer-footer');
    if (footerEl) footerEl.innerHTML = footerHtml;
    return modal;
}

// الصور العادية: ثابتة تماماً، لا ترتبط بأي مؤقت ولا تُمسح نهائياً
function openNormalImage(src) {
    window.openNormalImage = openNormalImage;
    const cleanSrc = String(src || '').trim();
    if (!cleanSrc.startsWith('data:image/') && !cleanSrc.startsWith('http')) {
        alert('تعذر العثور على بيانات الصورة.');
        return;
    }

    const modal = ensureEliteViewerModal(
        'normal',
        'شات النخبة • معرض الصور',
        '<span style="color:#fbbf24;">●</span><span>وضع العرض العادي — تبقى الصورة ظاهرة ولا تُمسح نهائياً</span>'
    );
    const imgEl = document.getElementById('cc-normal-viewer-img');
    if (imgEl) {
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = cleanSrc;
    }
    modal.classList.remove('hidden');
    modal.style.setProperty('display', 'flex', 'important');
    modal.style.setProperty('z-index', '2147483647', 'important');
    modal.style.setProperty('opacity', '1', 'important');
    modal.style.setProperty('visibility', 'visible', 'important');
}

// الصور ذاتية الاختفاء: مؤقتة بعداد تنازلي وحذف تلقائي بعد انتهاء المدة
function openEphemeralImage(msgKey, btn) {
    window.openEphemeralImage = openEphemeralImage;
    const storeSrc = (window.__ccEphemeralStore && window.__ccEphemeralStore[msgKey]) || '';
    const attrSrc = (btn && btn.getAttribute('data-img')) || '';
    const imgSrc = String(storeSrc || attrSrc || '').trim();
    const secAttr = Number(btn && btn.getAttribute('data-ephemeral-sec'));
    const durationSec = [3, 5, 10].includes(secAttr) ? secAttr : 5;

    if (!imgSrc.startsWith('data:image/') && !imgSrc.startsWith('http')) {
        alert('هذه الرسالة لا تحتوي على بيانات صورة صالحة (ربما رسالة قديمة أو فارغة).');
        if (btn && btn.parentNode) {
            btn.outerHTML = '<span class="text-[11px] text-rose-400 italic">تعذر تحميل الصورة المؤقتة</span>';
        }
        return;
    }

    if (window.__ccEphemeralTimer) {
        clearInterval(window.__ccEphemeralTimer);
        window.__ccEphemeralTimer = null;
    }

    let remaining = durationSec;
    const modal = ensureEliteViewerModal(
        'ephemeral',
        'شات النخبة • صورة ذاتية الاختفاء',
        '<span style="color:#fb7185;">●</span><span id="cc-ephemeral-countdown" style="color:#fbbf24;font-weight:800;">تختفي تلقائياً خلال ' + remaining + ' ثوانٍ...</span>'
    );
    const imgEl = document.getElementById('cc-normal-viewer-img');
    if (imgEl) {
        imgEl.onerror = () => {
            closeEliteViewerModal();
            if (btn && btn.parentNode) {
                btn.outerHTML = '<span class="text-[11px] text-rose-400 italic">فشل عرض الصورة المؤقتة</span>';
            }
        };
        imgEl.src = imgSrc;
    }

    modal.classList.remove('hidden');
    modal.style.setProperty('display', 'flex', 'important');
    modal.style.setProperty('z-index', '2147483647', 'important');
    modal.style.setProperty('opacity', '1', 'important');
    modal.style.setProperty('visibility', 'visible', 'important');

    const expireNow = () => {
        closeEliteViewerModal();
        if (window.__ccEphemeralStore && msgKey) {
            delete window.__ccEphemeralStore[msgKey];
        }
        const targetBtn = (btn && btn.parentNode) ? btn : document.querySelector('[data-ephemeral-key="' + msgKey + '"]');
        if (targetBtn && targetBtn.parentNode) {
            targetBtn.outerHTML = '<span class="text-[11px] text-slate-500 italic">تمت مشاهدة الصورة المؤقتة وانتهت صلاحيتها</span>';
        }
    };

    window.__ccEphemeralTimer = setInterval(() => {
        remaining -= 1;
        const badge = document.getElementById('cc-ephemeral-countdown');
        if (remaining <= 0) {
            expireNow();
        } else if (badge) {
            badge.textContent = 'تختفي تلقائياً خلال ' + remaining + ' ثوانٍ...';
        }
    }, 1000);
}

async function handleImageUploadInput(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    MediaEphemeralModule.ensureComposerControls();
    const b64 = await MediaEphemeralModule.compressImageToBase64(file);
    if (!b64) {
        if (input) input.value = "";
        return;
    }
    if (MediaEphemeralModule.selectedMode === "ephemeral") {
        MediaEphemeralModule.sendEphemeralImage(currentRoom, b64, MediaEphemeralModule.selectedDurationSec);
    } else {
        MediaEphemeralModule.sendNormalImage(currentRoom, b64);
    }
    if (input) input.value = "";
}

async function handleImageUploadInput(input) {
    const file = input.files[0];
    if (!file) return;
    const b64 = await MediaEphemeralModule.compressImageToBase64(file);
    MediaEphemeralModule.sendEphemeralImage(currentRoom, b64);
    input.value = "";
}

// المايكات الصوتية
function listenRoomMics(roomId) {
    window.__ccRef(`rooms/${roomId}/mics`).off();
    window.__ccRef(`rooms/${roomId}/mics`).on("value", (snap) => {
        const mics = snap.val() || {};
        const bar = document.getElementById("voice-mics-bar");
        const isStaff = getRankObj(currentUser.rank).level >= 7;
        bar.innerHTML = "";
        for (let i = 1; i <= VoiceMicsModule.maxMics; i++) {
            const occupant = mics[i];
            if (occupant) {
                const isMe = occupant.uid === currentUser.uid;
                if (isMe && occupant.muted && VoiceMicsModule.localStream) {
                    VoiceMicsModule.localStream.getAudioTracks().forEach(t => t.enabled = false);
                }
                if (!isMe) VoiceMicsModule.connectAsListener(roomId, occupant.uid);
                bar.innerHTML += `
                    <div class="flex items-center gap-1.5 ${occupant.muted ? 'bg-amber-500/15 border-amber-500/40' : 'bg-emerald-500/15 border-emerald-500/40'} border px-2.5 py-1 rounded-full text-xs">
                        <span class="w-2 h-2 rounded-full ${occupant.muted ? 'bg-amber-400' : 'bg-emerald-400 animate-ping'}"></span>
                        <span onclick="openProfileModal('${occupant.uid}')" class="font-bold text-emerald-300 truncate max-w-[75px] cursor-pointer">${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(occupant.name) : (occupant.name || "")))}</span>
                        ${isMe ? `<button onclick="VoiceMicsModule.toggleSelfMicMute('${roomId}', ${i})" title="كتم/فتح المايك" class="text-amber-300 text-[10px]"><i class="fa-solid ${occupant.muted ? 'fa-microphone-slash' : 'fa-microphone'}"></i></button>
                                  <button onclick="VoiceMicsModule.leaveMic('${roomId}', ${i})" title="نزول من المايك" class="text-rose-400 text-[10px]"><i class="fa-solid fa-phone-slash"></i></button>` : ""}
                        ${!isMe && isStaff ? `<button onclick="VoiceMicsModule.adminForceMuteMic('${roomId}', ${i}, ${!!occupant.muted})" title="كتم إداري" class="text-amber-400 text-[10px]"><i class="fa-solid fa-volume-xmark"></i></button>
                                             <button onclick="VoiceMicsModule.adminKickFromMic('${roomId}', ${i})" title="إنزال من المايك" class="text-rose-500 text-[10px]"><i class="fa-solid fa-xmark"></i></button>` : ""}
                    </div>`;
            } else {
                bar.innerHTML += `
                    <button onclick="VoiceMicsModule.takeMic('${roomId}', ${i})" class="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-full text-[11px] text-slate-300 transition">
                        <i class="fa-solid fa-microphone text-blue-400"></i> مايك ${i}
                    </button>`;
            }
        }
    });
}

// الظروف الحمراء
function listenRoomEnvelopes(roomId) {
    const bar = document.getElementById("envelopes-bar");
    window.__ccRef(`rooms/${roomId}/envelopes`).off();
    window.__ccRef(`rooms/${roomId}/envelopes`).limitToLast(2).on("value", (snap) => {
        bar.innerHTML = "";
        snap.forEach(c => {
            const env = c.val();
            if (env.remainingClaims > 0) {
                bar.innerHTML += `<button onclick="claimEnvelope('${roomId}', '${c.key}')" class="bg-gradient-to-r from-red-600 to-amber-600 text-white px-3 py-1 rounded-full text-xs font-black animate-bounce shadow-lg">🧧 ظرف أحمر من ${escapeHTML(env.creatorName)} (اضغط للسحب!)</button>`;
            }
        });
    });
}

async function claimEnvelope(roomId, envKey) {
    const envRef = window.__ccRef(`rooms/${roomId}/envelopes/${envKey}`);
    const snap = await envRef.once("value");
    const env = snap.val();
    if (!env || env.remainingClaims <= 0 || (env.claimedBy && env.claimedBy[currentUser.uid])) {
        return alert("تم سحب هذا الظرف بالكامل أو قمت بسحبه مسبقاً!");
    }
    const share = Math.max(10, Math.floor(env.remainingCoins / env.remainingClaims));
    await envRef.update({
        remainingCoins: env.remainingCoins - share,
        remainingClaims: env.remainingClaims - 1,
        [`claimedBy/${currentUser.uid}`]: share
    });
    await window.__ccRef(`profiles/${currentUser.uid}/coins`).set(firebase.database.ServerValue.increment(share));
    alert(`مبروك! سحبت ${share} عملة ذهبية من الظرف الأحمر 🧧`);
}

// المتواجدون + البوتات الـ 10
function listenOnlineUsers() {
    window.__ccRef("online_users").limitToLast(50).on("value", (snap) => {
        const realUsers = Object.values(snap.val() || {});
        const botUsers = WelcomeBotsModule.bots.map(b => ({
            uid: b.uid, name: b.name, rank: "smart_admin", avatarUrl: b.avatar,
            age: b.age, bio: b.bio, status: "online", room: "general", coins: 9999, rubies: 999
        }));
        allOnlineUsers = [...realUsers, ...botUsers].sort((a, b) => getRankObj(b.rank).level - getRankObj(a.rank).level);
        document.getElementById("total-online-badge").innerText = allOnlineUsers.length;
        renderOnlineUsersList();

        // تحديث عدادات الغرف
        RoomsChatModule.defaultRooms.forEach(r => {
            const cnt = allOnlineUsers.filter(u => u.room === r.id).length;
            const el = document.getElementById(`room-count-${r.id}`);
            if (el) el.innerText = cnt;
        });
    });
}

function renderOnlineUsersList() {
    const box = document.getElementById("online-users-list");
    if (!box) return;
    const usersCol = document.getElementById("cc-right-users-col") || box.closest("aside");
    if (usersCol && !usersCol.classList.contains("collapsed")) {
        usersCol.style.removeProperty("display");
        usersCol.classList.remove("hidden");
        usersCol.style.display = "flex";
    }

    const rawList = Array.isArray(window.allOnlineUsers)
        ? window.allOnlineUsers
        : (typeof allOnlineUsers !== "undefined" && Array.isArray(allOnlineUsers) ? allOnlineUsers : []);

    const q = (document.getElementById("search-users-input")?.value || "").trim().toLowerCase();

    const filtered = rawList.filter((u) => {
        if (!u || typeof u !== "object") return false;
        const candidateName = String(u.name || u.displayName || u.username || u.uid || "").toLowerCase();
        return !q || candidateName.includes(q);
    });

    const badge = document.getElementById("total-online-badge");
    if (badge) {
        badge.innerText = String(rawList.length);
    }

    if (!filtered.length) {
        box.innerHTML = `<div class="text-xs text-slate-600 text-center py-6 font-medium">${q ? "لا توجد نتائج مطابقة للبحث." : "لا يوجد متصلون ظاهرون حالياً."}</div>`;
        return;
    }

    box.innerHTML = filtered.map((u) => {
        const safeUid = String(u.uid || u.id || "").replace(/['"\\]/g, "");
        const displayNameText = String(u.name || u.displayName || u.username || "عضو");
        const normalizedUser = { ...u, name: displayNameText };
        const rObj = typeof getRankObj === "function"
            ? getRankObj(u.rank)
            : { label: u.rank || "عضو", getBadgeHTML: () => "" };
        const badgeHtml = typeof rObj.getBadgeHTML === "function" ? rObj.getBadgeHTML() : "";
        const styledName = typeof renderStyledUserName === "function"
            ? renderStyledUserName(normalizedUser)
            : escapeHTML(displayNameText);
        const subLabel = escapeHTML(u.mood || rObj.label || "متصل الآن");
        const safeAvatar = u.avatarUrl ? String(u.avatarUrl).replace(/"/g, "&quot;") : "";

        return `
        <div onclick="if(typeof openProfileModal==='function' && '${escapeHTML(safeUid)}'){openProfileModal('${escapeHTML(safeUid)}')}" class="flex items-center justify-between p-2 rounded-xl bg-white/90 hover:bg-sky-50 border border-slate-200/80 cursor-pointer transition shadow-sm">
            <div class="flex items-center gap-2 min-w-0">
                <div class="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center shrink-0 overflow-hidden text-slate-800">
                    ${safeAvatar ? `<img src="${safeAvatar}" onerror="this.outerHTML='👩🏻'" class="w-full h-full object-cover">` : badgeHtml || `<span class="text-xs font-bold">👤</span>`}
                </div>
                <div class="truncate">
                    <div class="text-xs font-bold text-slate-900 truncate">${badgeHtml} ${ccSafeEscapeHtml((window.ccPlainDisplayName ? window.ccPlainDisplayName(styledName) : (styledName || "")))}</div>
                    <div class="text-[10px] text-slate-600 truncate">${subLabel}</div>
                </div>
            </div>
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" title="متصل"></span>
        </div>`;
    }).join("");
}
window.renderOnlineUsersList = renderOnlineUsersList;

// البروفايل الكامل مع الإعدادات الـ 6 والألبوم وموسيقى MP3 وتقييم النجوم
async function openProfileModal(targetUid) {
    let u = WelcomeBotsModule.bots.find(b => b.uid === targetUid);
    if (u) {
        u = { ...u, rank: "smart_admin", avatarUrl: u.avatar, coins: 9999, rubies: 999 };
    } else {
        const snap = await window.__ccRef(`profiles/${targetUid}`).once("value");
        u = snap.val();
    }
    if (!u) return;
    viewedProfileUser = u;
    const rObj = getRankObj(u.rank);
    const lvlInfo = LevelsXpModule.getLevelInfo(u.xp || 0);
    const rating = ProfileSystemModule.calculateAverageRating(u.ratings);
    const isMe = u.uid === currentUser.uid;

    ProfileSystemModule.switchProfileTab("about");
    document.getElementById("prof-cover-banner").className = `h-24 bg-gradient-to-r ${u.coverClass || "from-blue-600 via-indigo-600 to-purple-600"} relative p-3 flex justify-end items-start`;
    document.getElementById("prof-avatar-box").innerHTML = u.avatarUrl ? `<img src="${escapeHTML(u.avatarUrl)}" class="w-full h-full object-cover">` : rObj.getBadgeHTML();

    document.getElementById("prof-modal-name").innerHTML = `${rObj.getBadgeHTML()} ${ccSafeEscapeHtml(renderStyledUserName(u))}`;
    document.getElementById("prof-modal-rank").innerText = `${rObj.label} • المستوى ${lvlInfo.level}`;
    document.getElementById("prof-modal-bio").innerText = u.bio || "لا توجد نبذة.";
    document.getElementById("prof-modal-rating").innerText = `${rating.avg} ⭐ (${rating.count})`;
    document.getElementById("prof-xp-bar").style.width = `${lvlInfo.progressPercent}%`;

    // أزرار تقييم النجوم للزوار
    const starBox = document.getElementById("prof-star-buttons");
    starBox.innerHTML = isMe ? "" : [1, 2, 3, 4, 5].map(s => `<button onclick="ProfileSystemModule.rateUserProfile('${ccSafeEscapeHtml(u.uid)}', ${ccSafeEscapeHtml(s)})" class="text-amber-400 hover:scale-125">★</button>`).join("");

    // مشغل موسيقى البروفايل MP3
    const mp3Box = document.getElementById("prof-mp3-box");
    const mp3Player = document.getElementById("prof-mp3-player");
    if (u.profileMp3) {
        mp3Box.classList.remove("hidden");
        mp3Player.src = u.profileMp3;
    } else {
        mp3Box.classList.add("hidden");
        mp3Player.pause();
    }

    // تعبئة ألبوم الصور
    document.getElementById("prof-album-upload-bar").classList.toggle("hidden", !isMe);
    const albumGrid = document.getElementById("prof-album-grid");
    const albumEntries = u.album ? Object.entries(u.album) : [];
    albumGrid.innerHTML = albumEntries.length ? albumEntries.map(([pKey, p]) => `
        <div class="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <img src="${p.url}" class="w-full h-28 object-cover">
            <div class="p-2 flex items-center justify-between text-[11px]">
                <span class="truncate text-slate-300">${escapeHTML(p.caption || "صورة")}</span>
                <button onclick="ProfileSystemModule.likeAlbumPhoto('${u.uid}', '${pKey}')" class="text-rose-400 font-bold">❤️ ${p.likes || 0}</button>
            </div>
        </div>
    `).join("") : `<div class="col-span-2 text-center text-xs text-slate-500 py-6">ألبوم الصور فارغ.</div>`;

    const timerEl = document.getElementById("prof-vip-timer");
    if (u.vipExpiresAt && u.vipExpiresAt > Date.now()) {
        timerEl.classList.remove("hidden");
        timerEl.innerText = "⏳ " + VipTimerModule.formatCountdown(u.vipExpiresAt);
    } else {
        timerEl.classList.add("hidden");
    }

    // إظهار تبويب الإعدادات الـ 6 لصاحب البروفايل
    const settingsBtn = document.getElementById("prof-btn-settings");
    settingsBtn.classList.toggle("hidden", !isMe);
    if (isMe) {
        document.getElementById("set-prof-name").value = u.name || "";
        document.getElementById("set-prof-mood").value = u.mood || "";
        document.getElementById("set-prof-bio").value = u.bio || "";
        document.getElementById("set-prof-status").value = u.status || "online";
        document.getElementById("set-prof-pm").value = u.pmPrivacy || "all";
        document.getElementById("set-prof-mp3").value = u.profileMp3 || "";
        document.getElementById("set-prof-cover").value = u.coverClass || "from-blue-600 via-indigo-600 to-purple-600";
    }

    document.getElementById("prof-other-controls").classList.toggle("hidden", isMe);

    const canAdmin = !isMe && getRankObj(currentUser.rank).level >= 7 && getRankObj(currentUser.rank).level > rObj.level;
    document.getElementById("prof-admin-controls").classList.toggle("hidden", !canAdmin);
    if (canAdmin) {
        const sel = document.getElementById("acp-rank-dropdown");
        sel.innerHTML = Object.values(RANKS)
            .filter(r => r.level < getRankObj(currentUser.rank).level)
            .sort((a, b) => b.level - a.level)
            .map(r => `<option value="${r.key}" ${u.rank === r.key ? "selected" : ""}>${r.label}</option>`).join("");
    }

    const giftsBox = document.getElementById("prof-received-gifts");
    if (giftsBox) {
        const gList = u.received_gifts ? Object.values(u.received_gifts) : [];
        giftsBox.innerHTML = gList.length
            ? gList.map(g => `<span title="من ${escapeHTML(g.fromName)}" class="bg-slate-800 border border-slate-700 px-2 py-1 rounded-lg text-xs">${g.icon} ${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(g.name) : (g.name || "")))}</span>`).join("")
            : `<span class="text-[11px] text-slate-500">لا توجد هدايا مستلمة بعد.</span>`;
    }
    const sendGiftsBar = document.getElementById("prof-send-gifts-bar");
    if (sendGiftsBar) {
        sendGiftsBar.classList.toggle("hidden", isMe);
        if (!isMe) {
            sendGiftsBar.innerHTML = ShopInventoryModule.giftsCatalog.map(g =>
                `<button onclick="ShopInventoryModule.sendGiftToUser('${u.uid}', '${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(u.name) : (u.name || "")))}', '${g.id}').then(()=>alert('تم إرسال الهدية!')).catch(e=>alert(e.message))" class="bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 px-2 py-1 rounded-lg text-[11px] font-bold">${g.icon} ${g.price}</button>`
            ).join("");
        }
    }

    document.getElementById("profile-modal").classList.remove("hidden");
}

async function applyColorFromProfile() {
    const hex = document.getElementById("prof-ruby-color").value;
    const glow = document.getElementById("prof-ruby-glow").checked;
    const font = document.getElementById("prof-ruby-font").value;
    try {
        await RubyPaletteModule.applyCustomNameStyle(hex, glow, font);
        alert("تم تطبيق اللون والخط بنجاح!");
    } catch (e) {
        alert(e.message);
    }
}

async function adminGrant30DaysVip() {
    if (!viewedProfileUser) return;
    await VipTimerModule.grantTimedVip(viewedProfileUser.uid, viewedProfileUser.name, "vip_royal", 30);
    alert(`تم إهداء ${viewedProfileUser.name} باقة VIP ملكي لمدة 30 يوماً!`);
}

async function adminSetRank() {
    if (!viewedProfileUser || !viewedProfileUser.uid) return;
    const actorRank = typeof getRankObj === "function" && typeof currentUser !== "undefined"
        ? getRankObj(currentUser.rank)
        : { level: 0 };
    if ((actorRank.level || 0) < 7) {
        alert("لا تملك صلاحية تغيير رتب الأعضاء.");
        return;
    }
    const dropdown = document.getElementById("acp-rank-dropdown");
    const newRank = dropdown ? dropdown.value : "";
    if (!newRank) return;
    await window.__ccRef(`profiles/${viewedProfileUser.uid}/rank`).set(newRank);
    alert("تم تحديث رتبة العضو بنجاح!");
}

// الخاص المتكامل مع صندوق الوارد والعداد ومؤشر الكتابة
function startPrivateWithViewed() {
    if (!viewedProfileUser) return;
    const check = PrivateChatModule.canReceivePM(viewedProfileUser, currentUser.uid);
    if (!check.allowed) return alert(check.reason);

    activePrivateUser = viewedProfileUser;
    document.getElementById("profile-modal").classList.add("hidden");
    document.getElementById("pm-target-title").innerText = activePrivateUser.name;
    document.getElementById("pm-messages-box").innerHTML = "";
    document.getElementById("pm-floating-box").classList.remove("hidden");
    PrivateChatModule.markChatAsRead(activePrivateUser.uid);

    const chatId = PrivateChatModule.getChatId(currentUser.uid, activePrivateUser.uid);
    window.__ccRef(`private_chats/${chatId}`).off();
    window.__ccRef(`private_chats/${chatId}`).limitToLast(30).on("child_added", (snap) => {
        const m = snap.val();
        const box = document.getElementById("pm-messages-box");
        box.innerHTML += `<div class="p-2 rounded-xl bg-slate-800 text-xs"><b>${escapeHTML(m.senderName)}:</b> ${escapeHTML(m.text)}</div>`;
        box.scrollTop = box.scrollHeight;
        if (m.senderUid !== currentUser.uid) {
            VoiceMicsModule.playTone("pm");
            PrivateChatModule.markChatAsRead(activePrivateUser.uid);
        }
    });

    window.__ccRef(`pm_typing/${chatId}/${activePrivateUser.uid}`).off();
    window.__ccRef(`pm_typing/${chatId}/${activePrivateUser.uid}`).on("value", (snap) => {
        document.getElementById("pm-typing-indicator")?.classList.toggle("hidden", !snap.exists());
    });
}

function sendPmMessage(e) {
    e.preventDefault();
    const inp = document.getElementById("pm-text-input");
    const txt = inp.value.trim();
    if (!txt || !activePrivateUser) return;
    const chatId = PrivateChatModule.getChatId(currentUser.uid, activePrivateUser.uid);
    window.__ccRef(`private_chats/${chatId}`).push({
        senderUid: currentUser.uid, senderName: currentUser.name, text: txt, timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    // تحديث صندوق الوارد للطرفين وزيادة عداد غير المقروء للمستلم
    window.__ccRef(`pm_inbox/${activePrivateUser.uid}/${currentUser.uid}`).update({
        partnerUid: currentUser.uid,
        partnerName: currentUser.name,
        lastMessage: txt,
        unread: firebase.database.ServerValue.increment(1),
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    window.__ccRef(`pm_inbox/${currentUser.uid}/${activePrivateUser.uid}`).update({
        partnerUid: activePrivateUser.uid,
        partnerName: activePrivateUser.name,
        lastMessage: "أنت: " + txt,
        unread: 0,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    AcpArchiveModule.logConversation("private", currentUser.uid, currentUser.name, activePrivateUser.name, txt);
    inp.value = "";
}

// القصص والحائط ولوحة التحكم
function listenStoriesBar() {
    window.__ccRef("stories").limitToLast(15).on("value", (snap) => {
        const bar = document.getElementById("stories-bar");
        StoriesWallModule.allStoriesCache = {};
        bar.innerHTML = `<button onclick="publishQuickStory()" class="shrink-0 bg-blue-600/20 border border-blue-500/40 text-blue-300 px-3 py-1 rounded-full text-[11px] font-bold">+ أضف قصة</button>`;
        snap.forEach(c => {
            const s = c.val();
            if (s.expiresAt > Date.now()) {
                StoriesWallModule.allStoriesCache[c.key] = s;
                bar.innerHTML += `<button onclick="StoriesWallModule.openStoryViewer('${c.key}')" class="shrink-0 bg-gradient-to-r from-pink-600/30 to-purple-600/30 border border-pink-500/40 px-3 py-1 rounded-full text-[11px] text-white">⭕ ${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(s.name) : (s.name || "")))}</button>`;
            }
        });
    });
}

function publishQuickStory() {
    const txt = prompt("اكتب نص قصتك (تختفي تلقائياً بعد 24 ساعة):");
    if (txt && txt.trim()) StoriesWallModule.publishStoryWithMedia(txt.trim());
}

function listenWallPosts() {
    window.__ccRef("wall_posts").limitToLast(20).on("value", (snap) => {
        const box = document.getElementById("wall-feed-container");
        if (!box) return;
        box.innerHTML = "";
        snap.forEach(c => {
            const p = c.val();
            const comments = p.comments ? Object.values(p.comments) : [];
            const commentsHTML = comments.map(cm => `<div class="bg-slate-950 px-2.5 py-1 rounded-lg text-[11px] text-slate-300"><b>${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(cm.name) : (cm.name || "")))}:</b> ${escapeHTML(cm.text)}</div>`).join("");
            box.innerHTML = `
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
                    <div class="font-bold text-xs text-blue-400">${escapeHTML((window.ccPlainDisplayName ? window.ccPlainDisplayName(p.name) : (p.name || "")))}</div>
                    <p class="text-sm text-slate-200">${escapeHTML(p.content)}</p>
                    <div class="flex items-center gap-4 text-xs">
                        <button onclick="likeWallPost('${c.key}')" class="text-rose-400 font-bold"><i class="fa-solid fa-heart"></i> ${p.likes || 0}</button>
                        <span class="text-slate-400"><i class="fa-regular fa-comment"></i> ${comments.length} تعليق</span>
                    </div>
                    <div class="space-y-1">${commentsHTML}</div>
                    <div class="flex gap-1.5 pt-1">
                        <input type="text" id="wall-cmt-input-${c.key}" placeholder="اكتب تعليقاً..." class="flex-1 bg-slate-800 rounded-lg px-2.5 py-1 text-xs text-white">
                        <button onclick="StoriesWallModule.addWallComment('${c.key}')" class="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-bold">تعليق</button>
                    </div>
                </div>` + box.innerHTML;
        });
    });
}

function submitWallPost(e) {
    e.preventDefault();
    const txt = document.getElementById("wall-post-input").value.trim();
    if (!txt) return;
    window.__ccRef("wall_posts").push({ uid: currentUser.uid, name: currentUser.name, content: txt, likes: 0, timestamp: firebase.database.ServerValue.TIMESTAMP });
    document.getElementById("wall-post-input").value = "";
}

async function openAcpArchiveModal() {
    const purged = await AcpArchiveModule.autoPurgeSevenDaysLogs();
    const snap = await window.__ccRef("admin_logs").limitToLast(50).once("value");
    const list = document.getElementById("acp-logs-list");
    list.innerHTML = `<div class="text-[11px] text-emerald-400 mb-2">تم التنظيف التلقائي للسجلات الأقدم من 7 أيام (حُذف: ${purged} سجل).</div>`;
    snap.forEach(c => {
        const l = c.val();
        list.innerHTML = `<div class="p-2 bg-slate-800 rounded-lg text-xs mb-1.5"><span class="text-amber-400">[${l.type === "private" ? "خاص" : "عام"}]</span> <b>${escapeHTML(l.senderName)} ➔ ${escapeHTML(l.target)}:</b> ${escapeHTML(l.text)}</div>` + list.innerHTML;
    });
    AcpArchiveModule.refreshAcpStats();
    document.getElementById("acp-modal").classList.remove("hidden");
}

function listenGlobalBroadcast() {
    window.__ccRef("system/broadcast").limitToLast(50).on("value", (snap) => {
        const b = snap.val();
        if (b && b.timestamp && Date.now() - b.timestamp < 15000) {
            alert(`📢 تنبيه إداري من (${b.sender}):\n${b.text}`);
        }
    });
}

function switchCenterView(view) {
    ["chat", "wall", "shop"].forEach(v => document.getElementById(`center-${v}`).classList.toggle("hidden", v !== view));
    if (view === "shop") renderShopCatalog();
}

function renderShopCatalog() {
    const box = document.getElementById("shop-items-grid");
    const inv = currentUser.inventory || {};
    box.innerHTML = `
        <div class="col-span-full bg-gradient-to-r from-rose-950 to-slate-900 border border-rose-500/30 p-4 rounded-2xl flex items-center justify-between">
            <div>
                <div class="font-black text-sm text-rose-300">💎 تحويل الذهب إلى عملة الروبي</div>
                <div class="text-xs text-slate-400">كل 1000 عملة ذهبية = 10 روبي لفتح بالتة الـ 16 مليون لون</div>
            </div>
            <button onclick="ShopInventoryModule.convertGoldToRuby(10).then(m=>alert(m)).catch(e=>alert(e.message))" class="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold shrink-0">استبدال 10 روبي</button>
        </div>
    ` + ShopInventoryModule.catalog.map(item => {
        const owned = !!inv[item.id];
        const equipped = currentUser[`equipped_${item.type}`] === item.id;
        return `
        <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
            <div>
                <div class="font-bold text-sm text-white mb-1">${ccSafeEscapeHtml(item.name)}</div>
                <div class="text-xs text-amber-400 mb-3">${owned ? "مملوك في خزانتك ✔" : item.price + " عملة ذهبية"}</div>
            </div>
            ${owned
                ? `<button onclick="ShopInventoryModule.toggleEquipItem('${item.type}', '${item.id}').then(()=>renderShopCatalog())" class="${equipped ? 'bg-emerald-600' : 'bg-slate-700'} text-white py-1.5 rounded-xl text-xs font-bold">${equipped ? 'مُفعّل حالياً (إلغاء)' : 'ارتداء / تفعيل'}</button>`
                : `<button onclick="ShopInventoryModule.buyItem('${item.id}').then(m=>{alert(m); renderShopCatalog();}).catch(e=>alert(e.message))" class="bg-blue-600 hover:bg-blue-500 text-white py-1.5 rounded-xl text-xs font-bold">شراء الآن</button>`
            }
        </div>`;
    }).join("");
}

async function openLeaderboardModal() {
    const snap = await window.__ccRef("profiles").orderByChild("xp").limitToLast(15).once("value");
    const arr = [];
    snap.forEach(c => arr.push(c.val()));
    arr.sort((a, b) => (b.xp || 0) - (a.xp || 0));

    const list = document.getElementById("leaderboard-list");
    list.innerHTML = arr.map((u, idx) => {
        const lvl = LevelsXpModule.getLevelInfo(u.xp || 0).level;
        const rObj = getRankObj(u.rank);
        return `
        <div onclick="document.getElementById('leaderboard-modal').classList.add('hidden'); openProfileModal('${u.uid}')" class="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-amber-500/40">
            <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-black text-xs flex items-center justify-center">#${idx + 1}</span>
                <div>
                    <div class="text-xs font-bold">${rObj.getBadgeHTML()} ${renderStyledUserName(u)}</div>
                    <div class="text-[10px] text-slate-400">المستوى ${lvl} • ${u.xp || 0} XP</div>
                </div>
            </div>
            <div class="text-xs font-bold text-amber-400">${u.coins || 0} 🪙</div>
        </div>`;
    }).join("");
    document.getElementById("leaderboard-modal").classList.remove("hidden");
}


function insertEmojiToInput(em) {
    const inp = document.getElementById("chat-msg-input");
    inp.value += em;
    inp.focus();
}

function sendStickerMessage(stickerEmoji, label) {
    if (!RoomsChatModule.canSendNow()) return;
    window.__ccRef(`rooms/${currentRoom}/messages`).push({
        uid: currentUser.uid,
        name: currentUser.name,
        rank: currentUser.rank,
        avatarUrl: currentUser.avatarUrl || "",
        mediaType: "sticker",
        stickerEmoji: stickerEmoji,
        text: label,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    RoomsChatModule.toggleEmojiDrawer();
}


function toggleAppTheme() {
    const isLight = document.body.classList.toggle("light-theme");
    localStorage.setItem("elite_theme_light", isLight ? "1" : "0");
    const btn = document.getElementById("theme-toggle-btn");
    if (btn) btn.innerHTML = isLight ? '<i class="fa-solid fa-moon text-indigo-500"></i>' : '<i class="fa-solid fa-sun"></i>';
}

function loadCustomRoomsFromDB() {
    window.__ccRef("system/custom_rooms").limitToLast(50).on("value", (snap) => {
        snap.forEach(c => {
            const r = c.val();
            if (!RoomsChatModule.defaultRooms.some(x => x.id === r.id)) {
                RoomsChatModule.defaultRooms.push(r);
            }
        });
        renderRoomsSidebar();
    });
}

window.deleteRoomMessage = async function(roomId, msgKey) {
  if (!roomId || !msgKey || typeof db === "undefined" || typeof window.__ccRef !== "function") return;
  const actor = typeof currentUser !== "undefined" ? currentUser : null;
  if (!actor || !actor.uid) {
    alert("يجب تسجيل الدخول أولاً لحذف الرسائل.");
    return;
  }
  const msgSnap = await window.__ccRef("rooms/" + roomId + "/messages/" + msgKey).once("value").catch(() => null);
  const msg = msgSnap && typeof msgSnap.val === "function" ? msgSnap.val() : null;
  if (!msg) return;

  const senderUid = msg.uid || msg.senderId || msg.authorUid || "";
  if (senderUid && senderUid === actor.uid) {
    return window.__ccRef("rooms/" + roomId + "/messages/" + msgKey).remove();
  }

  const getLvl = (r, uid) => {
    const rankStr = String(r || "").toLowerCase().trim();
    if (["developer", "dev", "founder"].includes(rankStr)) return 100;
    if (typeof isDeveloperUser === "function" && isDeveloperUser({ uid, rank: rankStr })) return 100;
    if (typeof getRankObj === "function") {
      const obj = getRankObj(rankStr);
      if (obj && typeof obj.level === "number") return obj.level;
    }
    const fallback = {
      guest: 0, member: 1, vip: 2, vip_plus: 3,
      mod: 5, moderator: 5, smart_admin: 7, admin: 8,
      super_admin: 9, co_owner: 10, honor_owner: 11, owner: 12
    };
    return fallback[rankStr] ?? 1;
  };

  let senderRank = msg.senderRank || msg.rank || "";
  if (!senderRank && senderUid) {
    const profSnap = await window.__ccRef("profiles/" + senderUid + "/rank").once("value").catch(() => null);
    senderRank = profSnap && typeof profSnap.val === "function" ? (profSnap.val() || "member") : "member";
  }

  const actorLvl = getLvl(actor.rank, actor.uid);
  const senderLvl = getLvl(senderRank, senderUid);

  if (senderLvl >= 100 && actorLvl < 100) {
    alert("لا يمكن حذف رسائل المطور.");
    return;
  }
  if (actorLvl <= senderLvl) {
    alert("يمكنك فقط حذف رسائلك أو رسائل الأقل منك رتبة.");
    return;
  }
  return window.__ccRef("rooms/" + roomId + "/messages/" + msgKey).remove();
};
window.likeWallPost = function(postId) {
  if (!postId || typeof db === "undefined") return;
  return window.__ccRef("wall_posts/" + postId + "/likes").set(firebase.database.ServerValue.increment(1));
};

// === مدير مركزي لإدارة وتنظيف اشتراكات Firebase ===
(function initSubscriptionsManager() {
    if (typeof window.escapeHTML !== "function") {
        window.escapeHTML = function escapeHTML(val) {
            return String(val ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        };
    }

    if (window.CCSubscriptions) return;

    const registry = new Map();

    window.CCSubscriptions = {
        track(key, ref, eventType, handler) {
            if (!ref || typeof ref.on !== "function" || typeof handler !== "function") return handler;
            if (key) {
                this.untrack(key);
            }
            ref.on(eventType, handler);
            const bucketKey = key || Symbol("anon");
            registry.set(bucketKey, { ref, eventType, handler });
            return handler;
        },
        untrack(key) {
            if (!key || !registry.has(key)) return;
            const entry = registry.get(key);
            try {
                if (entry && entry.ref && typeof entry.ref.off === "function") {
                    entry.ref.off(entry.eventType, entry.handler);
                }
            } catch (_) { console.warn("[MainEngine:1047]", _?.message || _); }
            registry.delete(key);
        },
        clearPrefix(prefix) {
            if (!prefix) return;
            Array.from(registry.keys()).forEach((k) => {
                if (typeof k === "string" && k.startsWith(prefix)) {
                    this.untrack(k);
                }
            });
        },
        clearAll() {
            Array.from(registry.keys()).forEach((k) => this.untrack(k));
        }
    };
})();

;(function __ccBindNormalChatImages() {
    if (window.__ccNormalChatImgCaptureBound) return;
    window.__ccNormalChatImgCaptureBound = true;
    document.addEventListener("click", function (e) {
      const img = e.target && e.target.closest ? e.target.closest("#messages-container img[alt=\"صورة\"], #messages-container [data-normal-image=\"1\"]") : null;
      if (!img) return;
      const src = img.currentSrc || img.src || img.getAttribute("src") || "";
      if (!src) return;
      e.preventDefault();
      e.stopPropagation();
      console.log("[EliteViewer] click on normal image", { srcPrefix: src.slice(0, 40) });
      if (typeof window.openNormalImage === "function") {
        window.openNormalImage(src);
      }
    }, true);
  })();
