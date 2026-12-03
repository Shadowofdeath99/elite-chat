<!-- PAGE 1 -->
### صفحة 1

# تقرير الفحص الشامل لنقاط الضعف والاستقرار — شات النخبة VIP
- **تاريخ الفحص:** 2026-12-03 14:55:44
- **إجمالي الملفات المفحوصة:** 57
- **إجمالي الأسطر المفحوصة:** 10247
- **إجمالي النتائج المرصودة:** 567 (CRITICAL: 0 | HIGH: 215 | MEDIUM: 352)
- **رموز عامة (`window.*`) معرفة في أكثر من ملف:** 2

## أولاً: تعارضات الرموز العامة (`window.*`) المكررة عبر الملفات
- `window.RANK_MODULES` معرّف في: ranks/01-guest.js, ranks/02-member.js, ranks/03-vip-silver.js, ranks/04-vip-gold.js, ranks/05-vip-royal.js, ranks/06-mod.js, ranks/07-smart-admin.js, ranks/08-admin.js, ranks/09-super-admin.js, ranks/10-co-owner.js, ranks/11-owner.js, ranks/12-honor-owner.js, ranks/13-founder.js
- `window.openExtendedProfile` معرّف في: modules/25-live-notifications-wall.js, modules/26-complete-ui-bridge.js

## ثانياً: الفحص التفصيلي ملفاً بملف وسطر بسطر

### ملف: `PROJECT_BLUEPRINT.md` (212 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `README.md` (0 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `index.html` (784 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `version.json` (12 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ui/shortcuts-modal.js` (16 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ui/themes-manager.js` (24 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `assets/js/app.js` (367 سطر | 34 نتيجة)
- **الدوال المكتشفة:** `addEmoji`, `appendMessage`, `ccSafeEscapeHtml`, `changeRoom`, `closeGiftsModal`, `closePrivateModal`, `enterChat`, `escapeHTML`, `filterUserTab`, `filterUsers`, `getChatId`, `handleGuestLogin`, `handleMemberLogin`, `listenToOnlineUsers`, `listenToPrivateMessages`, `listenToRoomMessages`, `listenToWallPosts`, `logout`, `mentionUser`, `openGiftsModal`, `openPrivateChat`, `playBeep`, `publishPost`, `registerPresence`, `renderUsers`, `sendGift`, `sendMessage`, `sendPrivateMessage`, `subscribeVip`, `switchLoginTab`

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **92**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     90 | function registerPresence() {
     91 |     const userRef = db.ref(`online_users/${currentUser.uid}`);
>>   92 |     userRef.set(currentUser);
     93 |     userRef.onDisconnect().remove();
     94 | }
     95 | 
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **93**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     91 |     const userRef = db.ref(`online_users/${currentUser.uid}`);
     92 |     userRef.set(currentUser);
>>   93 |     userRef.onDisconnect().remove();
     94 | }
     95 | 
     96 | function enterChat(roomName) {
```

#### [3] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **101**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     99 |     document.getElementById('my-avatar').innerText = currentUser.badge;
    100 |     document.getElementById('my-display-name').innerText = currentUser.name;
>>  101 |     document.getElementById('my-rank-label').innerText = currentUser.rank === 'owner' ? 'مدير عام 👑' : 'عضو زائر';
    102 | 
    103 |     listenToOnlineUsers();
    104 |     listenToRoomMessages(currentRoom);
```

#### [4] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **112**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    110 | // الاستماع لقائمة المتواجدين لحظياً
    111 | function listenToOnlineUsers() {
>>  112 |     db.ref('online_users').on('value', (snap) => {
    113 |         const data = snap.val() || {};
    114 |         allOnlineUsers = Object.values(data);
    115 |         renderUsers();
```

#### [5] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **121**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    119 | function renderUsers() {
    120 |     const list = document.getElementById('users-list');
>>  121 |     list.innerHTML = '';
    122 |     document.getElementById('online-count').innerText = allOnlineUsers.length;
    123 |     document.getElementById('mobile-online-count').innerText = allOnlineUsers.length;
    124 | 
```

#### [6] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **135**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    133 |         item.className = 'user-item flex items-center justify-between p-2 rounded-xl hover:bg-slate-800 cursor-pointer transition';
    134 |         item.onclick = () => !isMe && openPrivateChat(u);
>>  135 |         item.innerHTML = `
    136 |             <div class="flex items-center gap-2.5 min-w-0">
    137 |                 <div class="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm shrink-0">${u.badge}</div>
    138 |                 <div class="truncate">
```

#### [7] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **139**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    137 |                 <div class="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm shrink-0">${u.badge}</div>
    138 |                 <div class="truncate">
>>  139 |                     <div class="text-xs rank-${u.rank} truncate">${escapeHTML(u.name)}</div>
    140 |                     <div class="text-[9px] text-slate-500">${u.rank.toUpperCase()}</div>
    141 |                 </div>
    142 |             </div>
```

#### [8] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **140**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    138 |                 <div class="truncate">
    139 |                     <div class="text-xs rank-${u.rank} truncate">${escapeHTML(u.name)}</div>
>>  140 |                     <div class="text-[9px] text-slate-500">${u.rank.toUpperCase()}</div>
    141 |                 </div>
    142 |             </div>
    143 |             ${!isMe ? '<i class="fa-regular fa-comment-dots text-slate-500 hover:text-blue-400 text-xs"></i>' : '<span class="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">أنت</span>'}
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **156**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    154 |     if (!text || !currentUser) return;
    155 | 
>>  156 |     db.ref(`rooms/${currentRoom}/messages`).push({
    157 |         uid: currentUser.uid,
    158 |         name: currentUser.name,
    159 |         rank: currentUser.rank,
```

#### [10] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **159**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    157 |         uid: currentUser.uid,
    158 |         name: currentUser.name,
>>  159 |         rank: currentUser.rank,
    160 |         badge: currentUser.badge,
    161 |         text: text,
    162 |         timestamp: firebase.database.ServerValue.TIMESTAMP
```

#### [11] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **169**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    167 | function listenToRoomMessages(roomId) {
    168 |     const container = document.getElementById('messages-container');
>>  169 |     container.innerHTML = `<div class="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center text-xs text-slate-400">أهلاً بك في الغرفة! المحادثة متصلة الآن لحظياً.</div>`;
    170 | 
    171 |     db.ref(`rooms/${roomId}/messages`).off();
    172 |     db.ref(`rooms/${roomId}/messages`).limitToLast(50).on('child_added', (snap) => {
```

#### [12] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **172**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    170 | 
    171 |     db.ref(`rooms/${roomId}/messages`).off();
>>  172 |     db.ref(`rooms/${roomId}/messages`).limitToLast(50).on('child_added', (snap) => {
    173 |         const msg = snap.val();
    174 |         appendMessage(msg);
    175 |         if (msg.uid !== currentUser.uid) playBeep(550);
```

#### [13] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **184**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    182 |     const div = document.createElement('div');
    183 |     div.className = 'anim-up flex items-start gap-3 bg-slate-900/60 hover:bg-slate-900 p-2.5 rounded-2xl border border-slate-800/60';
>>  184 |     div.innerHTML = `
    185 |         <div class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-base shrink-0 mt-0.5">${msg.badge || '👤'}</div>
    186 |         <div class="flex-1 min-w-0">
    187 |             <div class="flex items-center justify-between gap-2">
```

#### [14] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **188**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    186 |         <div class="flex-1 min-w-0">
    187 |             <div class="flex items-center justify-between gap-2">
>>  188 |                 <span onclick="mentionUser('${escapeHTML(msg.name)}')" class="text-xs rank-${msg.rank} cursor-pointer hover:underline">${escapeHTML(msg.name)}</span>
    189 |                 <span class="text-[10px] text-slate-500">${time}</span>
    190 |             </div>
    191 |             <p class="text-sm text-slate-200 mt-1 break-words leading-relaxed">${escapeHTML(msg.text)}</p>
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **204**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    202 |     if (!content || !currentUser) return;
    203 | 
>>  204 |     db.ref('wall_posts').push({
    205 |         name: currentUser.name,
    206 |         rank: currentUser.rank,
    207 |         badge: currentUser.badge,
```

#### [16] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **206**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    204 |     db.ref('wall_posts').push({
    205 |         name: currentUser.name,
>>  206 |         rank: currentUser.rank,
    207 |         badge: currentUser.badge,
    208 |         content: content,
    209 |         likes: 0,
```

#### [17] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **218**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    216 | function listenToWallPosts() {
    217 |     const list = document.getElementById('wall-posts-list');
>>  218 |     db.ref('wall_posts').limitToLast(20).on('child_added', (snap) => {
    219 |         const p = snap.val();
    220 |         const post = document.createElement('div');
    221 |         post.className = 'bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 anim-up';
```

#### [18] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **222**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    220 |         const post = document.createElement('div');
    221 |         post.className = 'bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 anim-up';
>>  222 |         post.innerHTML = `
    223 |             <div class="flex items-center gap-2.5">
    224 |                 <span class="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center">${p.badge}</span>
    225 |                 <div>
```

#### [19] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **226**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    224 |                 <span class="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center">${p.badge}</span>
    225 |                 <div>
>>  226 |                     <div class="text-xs rank-${p.rank}">${escapeHTML(p.name)}</div>
    227 |                     <div class="text-[10px] text-slate-500">منشور عام</div>
    228 |                 </div>
    229 |             </div>
```

#### [20] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **232**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    230 |             <p class="text-sm text-slate-200 leading-relaxed">${escapeHTML(p.content)}</p>
    231 |             <div class="pt-2 border-t border-slate-800/80 flex items-center gap-4 text-xs text-slate-400">
>>  232 |                 <button onclick="db.ref('wall_posts/${snap.key}/likes').set(firebase.database.ServerValue.increment(1))" class="hover:text-rose-500 flex items-center gap-1 transition">
    233 |                     <i class="fa-solid fa-heart text-rose-500"></i> <span>${p.likes || 0}</span> إعجاب
    234 |                 </button>
    235 |             </div>
```

<!-- PAGE 2 -->
### صفحة 2


#### [21] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **249**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    247 |     activePrivateUser = user;
    248 |     document.getElementById('private-target-name').innerText = user.name;
>>  249 |     document.getElementById('private-messages').innerHTML = '';
    250 |     document.getElementById('private-modal').classList.remove('hidden');
    251 |     document.getElementById('private-input').focus();
    252 | 
```

#### [22] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **250**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    248 |     document.getElementById('private-target-name').innerText = user.name;
    249 |     document.getElementById('private-messages').innerHTML = '';
>>  250 |     document.getElementById('private-modal').classList.remove('hidden');
    251 |     document.getElementById('private-input').focus();
    252 | 
    253 |     const chatId = getChatId(currentUser.uid, user.uid);
```

#### [23] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **255**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    253 |     const chatId = getChatId(currentUser.uid, user.uid);
    254 |     db.ref(`private_chats/${chatId}`).off();
>>  255 |     db.ref(`private_chats/${chatId}`).limitToLast(30).on('child_added', (snap) => {
    256 |         const m = snap.val();
    257 |         const box = document.getElementById('private-messages');
    258 |         const isMe = m.senderUid === currentUser.uid;
```

#### [24] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **271**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    269 | 
    270 |     const chatId = getChatId(currentUser.uid, activePrivateUser.uid);
>>  271 |     db.ref(`private_chats/${chatId}`).push({
    272 |         senderUid: currentUser.uid,
    273 |         senderName: currentUser.name,
    274 |         text: text,
```

#### [25] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **283**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    281 | function listenToPrivateMessages() {
    282 |     // تنبيه صوتي عند وصول رسالة خاصة
>>  283 |     db.ref('private_chats').on('child_changed', (snap) => {
    284 |         if (snap.key.includes(currentUser.uid)) playBeep(800);
    285 |     });
    286 | }
```

#### [26] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **291**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    289 | function switchMainView(viewName) {
    290 |     document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
>>  291 |     document.getElementById(`view-${viewName}`).classList.remove('hidden');
    292 |     document.querySelectorAll('.nav-tab').forEach(btn => {
    293 |         btn.classList.remove('bg-blue-600', 'text-white');
    294 |         btn.classList.add('text-slate-400');
```

#### [27] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **293**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    291 |     document.getElementById(`view-${viewName}`).classList.remove('hidden');
    292 |     document.querySelectorAll('.nav-tab').forEach(btn => {
>>  293 |         btn.classList.remove('bg-blue-600', 'text-white');
    294 |         btn.classList.add('text-slate-400');
    295 |     });
    296 |     const activeBtn = document.getElementById(`nav-${viewName}`);
```

#### [28] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **298**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    296 |     const activeBtn = document.getElementById(`nav-${viewName}`);
    297 |     activeBtn.classList.add('bg-blue-600', 'text-white');
>>  298 |     activeBtn.classList.remove('text-slate-400');
    299 | }
    300 | 
    301 | function changeRoom(roomId, roomName) {
```

#### [29] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **328**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    326 | function toggleSound() {
    327 |     soundEnabled = !soundEnabled;
>>  328 |     document.getElementById('sound-btn').innerHTML = soundEnabled ? '<i class="fa-solid fa-volume-high"></i>' : '<i class="fa-solid fa-volume-xmark text-rose-400"></i>';
    329 | }
    330 | function filterUsers() {
    331 |     const q = document.getElementById('search-user').value.toLowerCase();
```

#### [30] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **336**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    334 |     });
    335 | }
>>  336 | function openGiftsModal() { document.getElementById('gifts-modal').classList.remove('hidden'); }
    337 | function closeGiftsModal() { document.getElementById('gifts-modal').classList.add('hidden'); }
    338 | function sendGift(giftName, cost) {
    339 |     if (userCoins < cost) { alert('رصيدك غير كافٍ!'); return; }
```

#### [31] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **343**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    341 |     document.getElementById('user-coins').innerText = userCoins;
    342 |     closeGiftsModal();
>>  343 |     db.ref(`rooms/${currentRoom}/messages`).push({
    344 |         uid: 'system',
    345 |         name: 'نظام الهدايا 🎁',
    346 |         rank: 'owner',
```

#### [32] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **356**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    354 |     userCoins -= cost;
    355 |     document.getElementById('user-coins').innerText = userCoins;
>>  356 |     currentUser.rank = 'vip';
    357 |     currentUser.badge = '👑';
    358 |     db.ref(`online_users/${currentUser.uid}`).update({ rank: 'vip', badge: '👑', type: 'vip' });
    359 |     switchMainView('chat');
```

#### [33] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **358**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    356 |     currentUser.rank = 'vip';
    357 |     currentUser.badge = '👑';
>>  358 |     db.ref(`online_users/${currentUser.uid}`).update({ rank: 'vip', badge: '👑', type: 'vip' });
    359 |     switchMainView('chat');
    360 | }
    361 | function escapeHTML(str) {
```

#### [34] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **365**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    363 | }
    364 | function logout() {
>>  365 |     if (currentUser) db.ref(`online_users/${currentUser.uid}`).remove();
    366 |     auth.signOut().then(() => location.reload());
    367 | }
```

### ملف: `assets/js/firebase-config.js` (15 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `assets/js/moderation.js` (0 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `core/constants.js` (9 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `core/export-logs.js` (44 سطر | 5 نتيجة)

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **6**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
      4 |         if (!box) return;
      5 |         const lines = [];
>>    6 |         lines.push(`=== سجل محادثات شات النخبة VIP | الغرفة: ${currentRoom} ===`);
      7 |         lines.push(`تاريخ التصدير: ${new Date().toLocaleString("ar-EG")}`);
      8 |         lines.push("==================================================\n");
      9 | 
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **7**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
      5 |         const lines = [];
      6 |         lines.push(`=== سجل محادثات شات النخبة VIP | الغرفة: ${currentRoom} ===`);
>>    7 |         lines.push(`تاريخ التصدير: ${new Date().toLocaleString("ar-EG")}`);
      8 |         lines.push("==================================================\n");
      9 | 
     10 |         box.querySelectorAll("[id^='msg-']").forEach(el => {
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **8**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
      6 |         lines.push(`=== سجل محادثات شات النخبة VIP | الغرفة: ${currentRoom} ===`);
      7 |         lines.push(`تاريخ التصدير: ${new Date().toLocaleString("ar-EG")}`);
>>    8 |         lines.push("==================================================\n");
      9 | 
     10 |         box.querySelectorAll("[id^='msg-']").forEach(el => {
     11 |             lines.push(el.innerText.replace(/\n+/g, " : "));
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **11**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
      9 | 
     10 |         box.querySelectorAll("[id^='msg-']").forEach(el => {
>>   11 |             lines.push(el.innerText.replace(/\n+/g, " : "));
     12 |         });
     13 | 
     14 |         this.downloadFile(`elite-chat-${currentRoom}-${Date.now()}.txt`, lines.join("\n"), "text/plain;charset=utf-8");
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **27**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     25 |             const dateStr = l.timestamp ? new Date(l.timestamp).toLocaleString("ar-EG") : "";
     26 |             const cleanText = String(l.text || "").replace(/"/g, '""').replace(/\n/g, " ");
>>   27 |             rows.push(`"${l.type === 'private' ? 'خاص' : 'عام'}","${l.senderName}","${l.target}","${cleanText}","${dateStr}"`);
     28 |         });
     29 | 
     30 |         this.downloadFile(`admin-archive-${Date.now()}.csv`, rows.join("\n"), "text/csv;charset=utf-8");
```

### ملف: `core/main-engine.js` (963 سطر | 89 نتيجة)
- **الدوال المكتشفة:** `adminGrant30DaysVip`, `adminSetRank`, `appendChatMessage`, `applyColorFromProfile`, `bootChatSession`, `ccSafeEscapeHtml`, `claimEnvelope`, `escapeHTML`, `handleGoogleLogin`, `handleGuestEntry`, `handleImageUploadInput`, `handleMemberLogin`, `handleMemberRegister`, `insertEmojiToInput`, `listenGlobalBroadcast`, `listenOnlineUsers`, `listenRoomEnvelopes`, `listenRoomMessages`, `listenRoomMics`, `listenStoriesBar`, `listenWallPosts`, `loadCustomRoomsFromDB`, `loadSecurityQuestionUI`, `logoutSession`, `mentionUser`, `openAcpArchiveModal`, `openEphemeralImage`, `openLeaderboardModal`, `openProfileModal`, `publishQuickStory`

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **26**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     24 |         const tabEl = document.getElementById("auth-tab-" + m);
     25 |         if (formEl) {
>>   26 |             if (m === mode) formEl.classList.remove("hidden");
     27 |             else formEl.classList.add("hidden");
     28 |         }
     29 |         if (tabEl) {
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **87**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     85 |             gender: gender,
     86 |             age: age,
>>   87 |             rank: saved.rank || "guest",
     88 |             coins: saved.coins ?? 500,
     89 |             rubies: saved.rubies ?? 20,
     90 |             xp: saved.xp ?? 0,
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **102**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    100 |             room: currentRoom
    101 |         };
>>  102 |         await db.ref(`profiles/${currentUser.uid}`).update(currentUser);
    103 |         bootChatSession(true);
    104 |     } catch (err) {
    105 |         alert("خطأ في الدخول: " + err.message);
```

#### [4] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **146**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    144 |             gender: saved.gender || "male",
    145 |             age: saved.age || 30,
>>  146 |             rank: isFounder ? "founder" : (saved.rank || "member"),
    147 |             coins: isFounder ? 999999 : (saved.coins ?? 1000),
    148 |             rubies: isFounder ? 99999 : (saved.rubies ?? 50),
    149 |             xp: saved.xp ?? 500,
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **160**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    158 |             room: currentRoom
    159 |         };
>>  160 |         await db.ref(`profiles/${currentUser.uid}`).update(currentUser);
    161 |         bootChatSession(false);
    162 |     } catch (err) {
    163 |         alert("خطأ في بيانات الدخول: " + err.message);
```

#### [6] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **181**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    179 |             uid: u.uid,
    180 |             name: saved.name || u.name || u.displayName || "عضو جوجل",
>>  181 |             rank: u.uid === APP_CONFIG.FOUNDER_UID ? "founder" : (saved.rank || u.rank || "member"),
    182 |             coins: saved.coins ?? u.coins ?? 1000,
    183 |             rubies: saved.rubies ?? u.rubies ?? 30,
    184 |             xp: saved.xp ?? u.xp ?? 100,
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **190**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    188 |             room: currentRoom
    189 |         };
>>  190 |         await db.ref(`profiles/${currentUser.uid}`).update(currentUser);
    191 |         bootChatSession(true);
    192 |     } catch (err) {
    193 |         alert("تعذر الدخول بجوجل: " + err.message);
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **202**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    200 | 
    201 |     const presenceRef = db.ref(`online_users/${currentUser.uid}`);
>>  202 |     presenceRef.set(currentUser);
    203 |     presenceRef.onDisconnect().remove();
    204 | 
    205 |     // مراقبة تحديثات البروفايل والرتبة والاشتراك الموقوت
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **203**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    201 |     const presenceRef = db.ref(`online_users/${currentUser.uid}`);
    202 |     presenceRef.set(currentUser);
>>  203 |     presenceRef.onDisconnect().remove();
    204 | 
    205 |     // مراقبة تحديثات البروفايل والرتبة والاشتراك الموقوت
    206 |     db.ref(`profiles/${currentUser.uid}`).on("value", (snap) => {
```

#### [10] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **206**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    204 | 
    205 |     // مراقبة تحديثات البروفايل والرتبة والاشتراك الموقوت
>>  206 |     db.ref(`profiles/${currentUser.uid}`).on("value", (snap) => {
    207 |         if (!snap.exists()) return;
    208 |         currentUser = { ...currentUser, ...snap.val() };
    209 |         if (currentUser.vipExpiresAt && currentUser.vipExpiresAt <= Date.now()) {
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **210**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    208 |         currentUser = { ...currentUser, ...snap.val() };
    209 |         if (currentUser.vipExpiresAt && currentUser.vipExpiresAt <= Date.now()) {
>>  210 |             db.ref(`profiles/${currentUser.uid}`).update({ rank: "member", vipExpiresAt: null });
    211 |         }
    212 |         updateHeaderUserUI();
    213 |         db.ref(`online_users/${currentUser.uid}`).update(currentUser);
```

#### [12] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **213**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    211 |         }
    212 |         updateHeaderUserUI();
>>  213 |         db.ref(`online_users/${currentUser.uid}`).update(currentUser);
    214 |     });
    215 | 
    216 |     UpdaterEngine.init();
```

#### [13] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **232**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    230 |     listenGlobalBroadcast();
    231 | 
>>  232 |     if (canUserDo(currentUser.rank, "all")) {
    233 |         document.getElementById("acp-nav-btn").classList.remove("hidden");
    234 |         AcpArchiveModule.autoPurgeSevenDaysLogs();
    235 |     }
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **233**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    231 | 
    232 |     if (canUserDo(currentUser.rank, "all")) {
>>  233 |         document.getElementById("acp-nav-btn").classList.remove("hidden");
    234 |         AcpArchiveModule.autoPurgeSevenDaysLogs();
    235 |     }
    236 | 
```

#### [15] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **243**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    241 | 
    242 | function updateHeaderUserUI() {
>>  243 |     const rankObj = getRankObj(currentUser.rank);
    244 |     const lvlInfo = LevelsXpModule.getLevelInfo(currentUser.xp || 0);
    245 |     document.getElementById("my-header-name").innerHTML = renderStyledUserName(currentUser);
    246 |     document.getElementById("my-header-rank").innerHTML = `${rankObj.getBadgeHTML()} ${rankObj.label} • مستوى ${lvlInfo.level}`;
```

#### [16] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **245**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    243 |     const rankObj = getRankObj(currentUser.rank);
    244 |     const lvlInfo = LevelsXpModule.getLevelInfo(currentUser.xp || 0);
>>  245 |     document.getElementById("my-header-name").innerHTML = renderStyledUserName(currentUser);
    246 |     document.getElementById("my-header-rank").innerHTML = `${rankObj.getBadgeHTML()} ${rankObj.label} • مستوى ${lvlInfo.level}`;
    247 |     document.getElementById("header-coins").innerText = currentUser.coins ?? 0;
    248 |     document.getElementById("header-rubies").innerText = currentUser.rubies ?? 0;
```

#### [17] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **246**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    244 |     const lvlInfo = LevelsXpModule.getLevelInfo(currentUser.xp || 0);
    245 |     document.getElementById("my-header-name").innerHTML = renderStyledUserName(currentUser);
>>  246 |     document.getElementById("my-header-rank").innerHTML = `${rankObj.getBadgeHTML()} ${rankObj.label} • مستوى ${lvlInfo.level}`;
    247 |     document.getElementById("header-coins").innerText = currentUser.coins ?? 0;
    248 |     document.getElementById("header-rubies").innerText = currentUser.rubies ?? 0;
    249 | }
```

<!-- PAGE 3 -->
### صفحة 3


#### [18] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **253**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    251 | function renderStyledUserName(u) {
    252 |     const safe = escapeHTML(u.name);
>>  253 |     const rankObj = getRankObj(u.rank);
    254 |     const color = u.customColor || rankObj.defaultColor;
    255 |     const glow = u.customGlow ? `text-shadow: 0 0 10px ${color};` : "";
    256 |     const font = u.customFont ? `font-family: '${u.customFont}', sans-serif;` : "";
```

#### [19] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **274**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    272 |     const box = document.getElementById("rooms-list-container");
    273 |     if (!box) return;
>>  274 |     box.innerHTML = RoomsChatModule.defaultRooms.map(r => `
    275 |         <button onclick="switchRoom('${r.id}', '${r.name}')" class="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-800 text-xs text-slate-200 transition">
    276 |             <span class="truncate">${r.name}</span>
    277 |             <span id="room-count-${r.id}" class="bg-slate-800 text-blue-400 px-1.5 py-0.5 rounded text-[10px] font-bold">0</span>
```

#### [20] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **284**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    282 | function switchRoom(roomId, roomName) {
    283 |     const roomMeta = RoomsChatModule.defaultRooms.find(r => r.id === roomId);
>>  284 |     if (roomMeta && getRankObj(currentUser.rank).level < roomMeta.minLevel) {
    285 |         return alert("هذه الغرفة مخصصة للإدارة والمشرفين فقط!");
    286 |     }
    287 |     currentRoom = roomId;
```

#### [21] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **289**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    287 |     currentRoom = roomId;
    288 |     document.getElementById("active-room-title").innerText = roomName;
>>  289 |     db.ref(`online_users/${currentUser.uid}/room`).set(roomId);
    290 |     switchCenterView("chat");
    291 |     listenRoomMessages(roomId);
    292 |     listenRoomMics(roomId);
```

#### [22] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **298**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    296 | function listenRoomMessages(roomId) {
    297 |     const box = document.getElementById("messages-container");
>>  298 |     box.innerHTML = `<div class="text-center py-1"><button onclick="RoomsChatModule.loadOlderMessages('${roomId}')" class="bg-slate-800/80 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded-full text-[11px] border border-slate-700">⬆️ تحميل رسائل أقدم</button></div>`;
    299 |     RoomsChatModule.oldestLoadedTimestamp = null;
    300 |     db.ref(`rooms/${roomId}/messages`).off();
    301 |     db.ref(`rooms/${roomId}/messages`).limitToLast(50).on("child_added", (snap) => {
```

#### [23] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **301**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    299 |     RoomsChatModule.oldestLoadedTimestamp = null;
    300 |     db.ref(`rooms/${roomId}/messages`).off();
>>  301 |     db.ref(`rooms/${roomId}/messages`).limitToLast(50).on("child_added", (snap) => {
    302 |         const m = snap.val();
    303 |         if (m && m.timestamp && (!RoomsChatModule.oldestLoadedTimestamp || m.timestamp < RoomsChatModule.oldestLoadedTimestamp)) {
    304 |             RoomsChatModule.oldestLoadedTimestamp = m.timestamp;
```

#### [24] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **312**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    310 |         appendChatMessage(snap.key, msg);
    311 |     });
>>  312 |     db.ref(`rooms/${roomId}/messages`).on("child_removed", (snap) => {
    313 |         const el = document.getElementById(`msg-${snap.key}`);
    314 |         if (el) el.remove();
    315 |     });
```

#### [25] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **314**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    312 |     db.ref(`rooms/${roomId}/messages`).on("child_removed", (snap) => {
    313 |         const el = document.getElementById(`msg-${snap.key}`);
>>  314 |         if (el) el.remove();
    315 |     });
    316 | }
    317 | 
```

#### [26] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **320**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    318 | function appendChatMessage(key, msg, prepend = false) {
    319 |     const box = document.getElementById("messages-container");
>>  320 |     const rankObj = getRankObj(msg.rank);
    321 |     const canDel = getRankObj(currentUser.rank).level >= 6;
    322 |     const ytId = MediaEphemeralModule.extractYouTubeId(msg.text || "");
    323 | 
```

#### [27] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **321**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    319 |     const box = document.getElementById("messages-container");
    320 |     const rankObj = getRankObj(msg.rank);
>>  321 |     const canDel = getRankObj(currentUser.rank).level >= 6;
    322 |     const ytId = MediaEphemeralModule.extractYouTubeId(msg.text || "");
    323 | 
    324 |     let quoteHTML = "";
```

#### [28] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **349**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    347 |     div.id = `msg-${key}`;
    348 |     div.className = `flex items-start gap-2.5 p-2.5 rounded-2xl border ${msg.isWhisper ? "bg-purple-950/40 border-purple-500/40" : "bg-slate-900/70 border-slate-800/70"}`;
>>  349 |     div.innerHTML = `
    350 |         <div onclick="openProfileModal('${msg.uid}')" class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 cursor-pointer overflow-hidden">
    351 |             ${msg.avatarUrl ? `<img src="${escapeHTML(msg.avatarUrl)}" class="w-full h-full object-cover">` : rankObj.getBadgeHTML()}
    352 |         </div>
```

#### [29] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **365**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    363 |                     <button onclick="mentionUser('${escapeHTML(msg.name)}')" title="منشن"><i class="fa-solid fa-at"></i></button>
    364 |                     <button onclick="WhisperReportsModule.submitReport('${msg.uid}', '${escapeHTML(msg.name)}', 'تبليغ سريع', '${escapeHTML(msg.text || "")}').then(()=>alert('تم إرسال البلاغ للإدارة'))" title="تبليغ"><i class="fa-solid fa-flag hover:text-amber-400"></i></button>
>>  365 |                     ${canDel ? `<button onclick="db.ref('rooms/${currentRoom}/messages/${key}').remove()" title="حذف"><i class="fa-solid fa-trash hover:text-rose-500"></i></button>` : ""}
    366 |                 </div>
    367 |             </div>
    368 |             ${bodyHTML}
```

#### [30] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **385**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    383 |         uid: currentUser.uid,
    384 |         name: currentUser.name,
>>  385 |         rank: currentUser.rank,
    386 |         avatarUrl: currentUser.avatarUrl || "",
    387 |         customColor: currentUser.customColor || "",
    388 |         customGlow: currentUser.customGlow || false,
```

#### [31] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **402**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    400 |     };
    401 |     RoomsChatModule.clearComposerContext();
>>  402 |     db.ref(`rooms/${currentRoom}/messages`).push(payload);
    403 |     AcpArchiveModule.logConversation("public", currentUser.uid, currentUser.name, currentRoom, cleanText);
    404 |     LevelsXpModule.awardChatActivity();
    405 |     WelcomeBotsModule.handleMentionReply(currentRoom, "", currentUser.name, cleanText);
```

#### [32] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **413**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    411 |     const modal = document.getElementById("ephemeral-viewer-modal");
    412 |     document.getElementById("ephemeral-img-tag").src = imgSrc;
>>  413 |     modal.classList.remove("hidden");
    414 |     btn.outerHTML = `<span class="text-[11px] text-slate-500 italic">تمت مشاهدة الصورة المؤقتة وانتهت صلاحيتها</span>`;
    415 | }
    416 | 
```

#### [33] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **428**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    426 | function listenRoomMics(roomId) {
    427 |     db.ref(`rooms/${roomId}/mics`).off();
>>  428 |     db.ref(`rooms/${roomId}/mics`).on("value", (snap) => {
    429 |         const mics = snap.val() || {};
    430 |         const bar = document.getElementById("voice-mics-bar");
    431 |         const isStaff = getRankObj(currentUser.rank).level >= 7;
```

#### [34] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **431**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    429 |         const mics = snap.val() || {};
    430 |         const bar = document.getElementById("voice-mics-bar");
>>  431 |         const isStaff = getRankObj(currentUser.rank).level >= 7;
    432 |         bar.innerHTML = "";
    433 |         for (let i = 1; i <= VoiceMicsModule.maxMics; i++) {
    434 |             const occupant = mics[i];
```

#### [35] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **432**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    430 |         const bar = document.getElementById("voice-mics-bar");
    431 |         const isStaff = getRankObj(currentUser.rank).level >= 7;
>>  432 |         bar.innerHTML = "";
    433 |         for (let i = 1; i <= VoiceMicsModule.maxMics; i++) {
    434 |             const occupant = mics[i];
    435 |             if (occupant) {
```

#### [36] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **464**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    462 |     const bar = document.getElementById("envelopes-bar");
    463 |     db.ref(`rooms/${roomId}/envelopes`).off();
>>  464 |     db.ref(`rooms/${roomId}/envelopes`).limitToLast(2).on("value", (snap) => {
    465 |         bar.innerHTML = "";
    466 |         snap.forEach(c => {
    467 |             const env = c.val();
```

#### [37] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **465**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    463 |     db.ref(`rooms/${roomId}/envelopes`).off();
    464 |     db.ref(`rooms/${roomId}/envelopes`).limitToLast(2).on("value", (snap) => {
>>  465 |         bar.innerHTML = "";
    466 |         snap.forEach(c => {
    467 |             const env = c.val();
    468 |             if (env.remainingClaims > 0) {
```

#### [38] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **483**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    481 |     }
    482 |     const share = Math.max(10, Math.floor(env.remainingCoins / env.remainingClaims));
>>  483 |     await envRef.update({
    484 |         remainingCoins: env.remainingCoins - share,
    485 |         remainingClaims: env.remainingClaims - 1,
    486 |         [`claimedBy/${currentUser.uid}`]: share
```

#### [39] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **488**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    486 |         [`claimedBy/${currentUser.uid}`]: share
    487 |     });
>>  488 |     await db.ref(`profiles/${currentUser.uid}/coins`).set(firebase.database.ServerValue.increment(share));
    489 |     alert(`مبروك! سحبت ${share} عملة ذهبية من الظرف الأحمر 🧧`);
    490 | }
    491 | 
```

#### [40] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **494**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    492 | // المتواجدون + البوتات الـ 10
    493 | function listenOnlineUsers() {
>>  494 |     db.ref("online_users").on("value", (snap) => {
    495 |         const realUsers = Object.values(snap.val() || {});
    496 |         const botUsers = WelcomeBotsModule.bots.map(b => ({
    497 |             uid: b.uid, name: b.name, rank: "smart_admin", avatarUrl: b.avatar,
```

#### [41] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **500**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    498 |             age: b.age, bio: b.bio, status: "online", room: "general", coins: 9999, rubies: 999
    499 |         }));
>>  500 |         allOnlineUsers = [...realUsers, ...botUsers].sort((a, b) => getRankObj(b.rank).level - getRankObj(a.rank).level);
    501 |         document.getElementById("total-online-badge").innerText = allOnlineUsers.length;
    502 |         renderOnlineUsersList();
    503 | 
```

#### [42] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **516**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    514 |     const box = document.getElementById("online-users-list");
    515 |     const q = (document.getElementById("search-users-input")?.value || "").toLowerCase();
>>  516 |     box.innerHTML = allOnlineUsers
    517 |         .filter(u => u.name.toLowerCase().includes(q))
    518 |         .map(u => {
    519 |             const rObj = getRankObj(u.rank);
```

#### [43] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **519**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    517 |         .filter(u => u.name.toLowerCase().includes(q))
    518 |         .map(u => {
>>  519 |             const rObj = getRankObj(u.rank);
    520 |             return `
    521 |             <div onclick="openProfileModal('${u.uid}')" class="flex items-center justify-between p-2 rounded-xl hover:bg-slate-800 cursor-pointer transition">
    522 |                 <div class="flex items-center gap-2 min-w-0">
```

#### [44] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **547**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    545 |     if (!u) return;
    546 |     viewedProfileUser = u;
>>  547 |     const rObj = getRankObj(u.rank);
    548 |     const lvlInfo = LevelsXpModule.getLevelInfo(u.xp || 0);
    549 |     const rating = ProfileSystemModule.calculateAverageRating(u.ratings);
    550 |     const isMe = u.uid === currentUser.uid;
```

#### [45] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **554**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    552 |     ProfileSystemModule.switchProfileTab("about");
    553 |     document.getElementById("prof-cover-banner").className = `h-24 bg-gradient-to-r ${u.coverClass || "from-blue-600 via-indigo-600 to-purple-600"} relative p-3 flex justify-end items-start`;
>>  554 |     document.getElementById("prof-avatar-box").innerHTML = u.avatarUrl ? `<img src="${escapeHTML(u.avatarUrl)}" class="w-full h-full object-cover">` : rObj.getBadgeHTML();
    555 | 
    556 |     document.getElementById("prof-modal-name").innerHTML = `${rObj.getBadgeHTML()} ${renderStyledUserName(u)}`;
    557 |     document.getElementById("prof-modal-rank").innerText = `${rObj.label} • المستوى ${lvlInfo.level}`;
```

#### [46] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **556**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    554 |     document.getElementById("prof-avatar-box").innerHTML = u.avatarUrl ? `<img src="${escapeHTML(u.avatarUrl)}" class="w-full h-full object-cover">` : rObj.getBadgeHTML();
    555 | 
>>  556 |     document.getElementById("prof-modal-name").innerHTML = `${rObj.getBadgeHTML()} ${renderStyledUserName(u)}`;
    557 |     document.getElementById("prof-modal-rank").innerText = `${rObj.label} • المستوى ${lvlInfo.level}`;
    558 |     document.getElementById("prof-modal-bio").innerText = u.bio || "لا توجد نبذة.";
    559 |     document.getElementById("prof-modal-rating").innerText = `${rating.avg} ⭐ (${rating.count})`;
```

#### [47] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **564**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    562 |     // أزرار تقييم النجوم للزوار
    563 |     const starBox = document.getElementById("prof-star-buttons");
>>  564 |     starBox.innerHTML = isMe ? "" : [1, 2, 3, 4, 5].map(s => `<button onclick="ProfileSystemModule.rateUserProfile('${u.uid}', ${s})" class="text-amber-400 hover:scale-125">★</button>`).join("");
    565 | 
    566 |     // مشغل موسيقى البروفايل MP3
    567 |     const mp3Box = document.getElementById("prof-mp3-box");
```

#### [48] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **570**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    568 |     const mp3Player = document.getElementById("prof-mp3-player");
    569 |     if (u.profileMp3) {
>>  570 |         mp3Box.classList.remove("hidden");
    571 |         mp3Player.src = u.profileMp3;
    572 |     } else {
    573 |         mp3Box.classList.add("hidden");
```

#### [49] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **581**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    579 |     const albumGrid = document.getElementById("prof-album-grid");
    580 |     const albumEntries = u.album ? Object.entries(u.album) : [];
>>  581 |     albumGrid.innerHTML = albumEntries.length ? albumEntries.map(([pKey, p]) => `
    582 |         <div class="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
    583 |             <img src="${p.url}" class="w-full h-28 object-cover">
    584 |             <div class="p-2 flex items-center justify-between text-[11px]">
```

#### [50] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **593**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    591 |     const timerEl = document.getElementById("prof-vip-timer");
    592 |     if (u.vipExpiresAt && u.vipExpiresAt > Date.now()) {
>>  593 |         timerEl.classList.remove("hidden");
    594 |         timerEl.innerText = "⏳ " + VipTimerModule.formatCountdown(u.vipExpiresAt);
    595 |     } else {
    596 |         timerEl.classList.add("hidden");
```

#### [51] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **614**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    612 |     document.getElementById("prof-other-controls").classList.toggle("hidden", isMe);
    613 | 
>>  614 |     const canAdmin = !isMe && getRankObj(currentUser.rank).level >= 7 && getRankObj(currentUser.rank).level > rObj.level;
    615 |     document.getElementById("prof-admin-controls").classList.toggle("hidden", !canAdmin);
    616 |     if (canAdmin) {
    617 |         const sel = document.getElementById("acp-rank-dropdown");
```

#### [52] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **618**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    616 |     if (canAdmin) {
    617 |         const sel = document.getElementById("acp-rank-dropdown");
>>  618 |         sel.innerHTML = Object.values(RANKS)
    619 |             .filter(r => r.level < getRankObj(currentUser.rank).level)
    620 |             .sort((a, b) => b.level - a.level)
    621 |             .map(r => `<option value="${r.key}" ${u.rank === r.key ? "selected" : ""}>${r.label}</option>`).join("");
```

#### [53] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **619**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    617 |         const sel = document.getElementById("acp-rank-dropdown");
    618 |         sel.innerHTML = Object.values(RANKS)
>>  619 |             .filter(r => r.level < getRankObj(currentUser.rank).level)
    620 |             .sort((a, b) => b.level - a.level)
    621 |             .map(r => `<option value="${r.key}" ${u.rank === r.key ? "selected" : ""}>${r.label}</option>`).join("");
    622 |     }
```

#### [54] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **621**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    619 |             .filter(r => r.level < getRankObj(currentUser.rank).level)
    620 |             .sort((a, b) => b.level - a.level)
>>  621 |             .map(r => `<option value="${r.key}" ${u.rank === r.key ? "selected" : ""}>${r.label}</option>`).join("");
    622 |     }
    623 | 
    624 |     const giftsBox = document.getElementById("prof-received-gifts");
```

#### [55] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **627**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    625 |     if (giftsBox) {
    626 |         const gList = u.received_gifts ? Object.values(u.received_gifts) : [];
>>  627 |         giftsBox.innerHTML = gList.length
    628 |             ? gList.map(g => `<span title="من ${escapeHTML(g.fromName)}" class="bg-slate-800 border border-slate-700 px-2 py-1 rounded-lg text-xs">${g.icon} ${escapeHTML(g.name)}</span>`).join("")
    629 |             : `<span class="text-[11px] text-slate-500">لا توجد هدايا مستلمة بعد.</span>`;
    630 |     }
```

#### [56] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **635**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    633 |         sendGiftsBar.classList.toggle("hidden", isMe);
    634 |         if (!isMe) {
>>  635 |             sendGiftsBar.innerHTML = ShopInventoryModule.giftsCatalog.map(g =>
    636 |                 `<button onclick="ShopInventoryModule.sendGiftToUser('${u.uid}', '${escapeHTML(u.name)}', '${g.id}').then(()=>alert('تم إرسال الهدية!')).catch(e=>alert(e.message))" class="bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 px-2 py-1 rounded-lg text-[11px] font-bold">${g.icon} ${g.price}</button>`
    637 |             ).join("");
    638 |         }
```

#### [57] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **641**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    639 |     }
    640 | 
>>  641 |     document.getElementById("profile-modal").classList.remove("hidden");
    642 | }
    643 | 
    644 | async function applyColorFromProfile() {
```

#### [58] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **665**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    663 |     if (!viewedProfileUser) return;
    664 |     const newRank = document.getElementById("acp-rank-dropdown").value;
>>  665 |     await db.ref(`profiles/${viewedProfileUser.uid}/rank`).set(newRank);
    666 |     alert("تم تحديث رتبة العضو بنجاح!");
    667 | }
    668 | 
```

#### [59] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **678**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    676 |     document.getElementById("profile-modal").classList.add("hidden");
    677 |     document.getElementById("pm-target-title").innerText = activePrivateUser.name;
>>  678 |     document.getElementById("pm-messages-box").innerHTML = "";
    679 |     document.getElementById("pm-floating-box").classList.remove("hidden");
    680 |     PrivateChatModule.markChatAsRead(activePrivateUser.uid);
    681 | 
```

#### [60] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **679**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    677 |     document.getElementById("pm-target-title").innerText = activePrivateUser.name;
    678 |     document.getElementById("pm-messages-box").innerHTML = "";
>>  679 |     document.getElementById("pm-floating-box").classList.remove("hidden");
    680 |     PrivateChatModule.markChatAsRead(activePrivateUser.uid);
    681 | 
    682 |     const chatId = PrivateChatModule.getChatId(currentUser.uid, activePrivateUser.uid);
```

#### [61] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **684**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    682 |     const chatId = PrivateChatModule.getChatId(currentUser.uid, activePrivateUser.uid);
    683 |     db.ref(`private_chats/${chatId}`).off();
>>  684 |     db.ref(`private_chats/${chatId}`).limitToLast(30).on("child_added", (snap) => {
    685 |         const m = snap.val();
    686 |         const box = document.getElementById("pm-messages-box");
    687 |         box.innerHTML += `<div class="p-2 rounded-xl bg-slate-800 text-xs"><b>${escapeHTML(m.senderName)}:</b> ${escapeHTML(m.text)}</div>`;
```

#### [62] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **696**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    694 | 
    695 |     db.ref(`pm_typing/${chatId}/${activePrivateUser.uid}`).off();
>>  696 |     db.ref(`pm_typing/${chatId}/${activePrivateUser.uid}`).on("value", (snap) => {
    697 |         document.getElementById("pm-typing-indicator")?.classList.toggle("hidden", !snap.exists());
    698 |     });
    699 | }
```

<!-- PAGE 4 -->
### صفحة 4


#### [63] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **707**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    705 |     if (!txt || !activePrivateUser) return;
    706 |     const chatId = PrivateChatModule.getChatId(currentUser.uid, activePrivateUser.uid);
>>  707 |     db.ref(`private_chats/${chatId}`).push({
    708 |         senderUid: currentUser.uid, senderName: currentUser.name, text: txt, timestamp: firebase.database.ServerValue.TIMESTAMP
    709 |     });
    710 |     // تحديث صندوق الوارد للطرفين وزيادة عداد غير المقروء للمستلم
```

#### [64] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **711**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    709 |     });
    710 |     // تحديث صندوق الوارد للطرفين وزيادة عداد غير المقروء للمستلم
>>  711 |     db.ref(`pm_inbox/${activePrivateUser.uid}/${currentUser.uid}`).update({
    712 |         partnerUid: currentUser.uid,
    713 |         partnerName: currentUser.name,
    714 |         lastMessage: txt,
```

#### [65] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **718**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    716 |         timestamp: firebase.database.ServerValue.TIMESTAMP
    717 |     });
>>  718 |     db.ref(`pm_inbox/${currentUser.uid}/${activePrivateUser.uid}`).update({
    719 |         partnerUid: activePrivateUser.uid,
    720 |         partnerName: activePrivateUser.name,
    721 |         lastMessage: "أنت: " + txt,
```

#### [66] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **731**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    729 | // القصص والحائط ولوحة التحكم
    730 | function listenStoriesBar() {
>>  731 |     db.ref("stories").limitToLast(15).on("value", (snap) => {
    732 |         const bar = document.getElementById("stories-bar");
    733 |         StoriesWallModule.allStoriesCache = {};
    734 |         bar.innerHTML = `<button onclick="publishQuickStory()" class="shrink-0 bg-blue-600/20 border border-blue-500/40 text-blue-300 px-3 py-1 rounded-full text-[11px] font-bold">+ أضف قصة</button>`;
```

#### [67] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **734**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    732 |         const bar = document.getElementById("stories-bar");
    733 |         StoriesWallModule.allStoriesCache = {};
>>  734 |         bar.innerHTML = `<button onclick="publishQuickStory()" class="shrink-0 bg-blue-600/20 border border-blue-500/40 text-blue-300 px-3 py-1 rounded-full text-[11px] font-bold">+ أضف قصة</button>`;
    735 |         snap.forEach(c => {
    736 |             const s = c.val();
    737 |             if (s.expiresAt > Date.now()) {
```

#### [68] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **751**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    749 | 
    750 | function listenWallPosts() {
>>  751 |     db.ref("wall_posts").limitToLast(20).on("value", (snap) => {
    752 |         const box = document.getElementById("wall-feed-container");
    753 |         if (!box) return;
    754 |         box.innerHTML = "";
```

#### [69] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **754**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    752 |         const box = document.getElementById("wall-feed-container");
    753 |         if (!box) return;
>>  754 |         box.innerHTML = "";
    755 |         snap.forEach(c => {
    756 |             const p = c.val();
    757 |             const comments = p.comments ? Object.values(p.comments) : [];
```

#### [70] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **759**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    757 |             const comments = p.comments ? Object.values(p.comments) : [];
    758 |             const commentsHTML = comments.map(cm => `<div class="bg-slate-950 px-2.5 py-1 rounded-lg text-[11px] text-slate-300"><b>${escapeHTML(cm.name)}:</b> ${escapeHTML(cm.text)}</div>`).join("");
>>  759 |             box.innerHTML = `
    760 |                 <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
    761 |                     <div class="font-bold text-xs text-blue-400">${escapeHTML(p.name)}</div>
    762 |                     <p class="text-sm text-slate-200">${escapeHTML(p.content)}</p>
```

#### [71] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **764**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    762 |                     <p class="text-sm text-slate-200">${escapeHTML(p.content)}</p>
    763 |                     <div class="flex items-center gap-4 text-xs">
>>  764 |                         <button onclick="db.ref('wall_posts/${c.key}/likes').set(firebase.database.ServerValue.increment(1))" class="text-rose-400 font-bold"><i class="fa-solid fa-heart"></i> ${p.likes || 0}</button>
    765 |                         <span class="text-slate-400"><i class="fa-regular fa-comment"></i> ${comments.length} تعليق</span>
    766 |                     </div>
    767 |                     <div class="space-y-1">${commentsHTML}</div>
```

#### [72] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **781**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    779 |     const txt = document.getElementById("wall-post-input").value.trim();
    780 |     if (!txt) return;
>>  781 |     db.ref("wall_posts").push({ uid: currentUser.uid, name: currentUser.name, content: txt, likes: 0, timestamp: firebase.database.ServerValue.TIMESTAMP });
    782 |     document.getElementById("wall-post-input").value = "";
    783 | }
    784 | 
```

#### [73] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **789**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    787 |     const snap = await db.ref("admin_logs").limitToLast(50).once("value");
    788 |     const list = document.getElementById("acp-logs-list");
>>  789 |     list.innerHTML = `<div class="text-[11px] text-emerald-400 mb-2">تم التنظيف التلقائي للسجلات الأقدم من 7 أيام (حُذف: ${purged} سجل).</div>`;
    790 |     snap.forEach(c => {
    791 |         const l = c.val();
    792 |         list.innerHTML = `<div class="p-2 bg-slate-800 rounded-lg text-xs mb-1.5"><span class="text-amber-400">[${l.type === "private" ? "خاص" : "عام"}]</span> <b>${escapeHTML(l.senderName)} ➔ ${escapeHTML(l.target)}:</b> ${escapeHTML(l.text)}</div>` + list.innerHTML;
```

#### [74] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **792**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    790 |     snap.forEach(c => {
    791 |         const l = c.val();
>>  792 |         list.innerHTML = `<div class="p-2 bg-slate-800 rounded-lg text-xs mb-1.5"><span class="text-amber-400">[${l.type === "private" ? "خاص" : "عام"}]</span> <b>${escapeHTML(l.senderName)} ➔ ${escapeHTML(l.target)}:</b> ${escapeHTML(l.text)}</div>` + list.innerHTML;
    793 |     });
    794 |     AcpArchiveModule.refreshAcpStats();
    795 |     document.getElementById("acp-modal").classList.remove("hidden");
```

#### [75] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **795**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    793 |     });
    794 |     AcpArchiveModule.refreshAcpStats();
>>  795 |     document.getElementById("acp-modal").classList.remove("hidden");
    796 | }
    797 | 
    798 | function listenGlobalBroadcast() {
```

#### [76] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **799**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    797 | 
    798 | function listenGlobalBroadcast() {
>>  799 |     db.ref("system/broadcast").on("value", (snap) => {
    800 |         const b = snap.val();
    801 |         if (b && b.timestamp && Date.now() - b.timestamp < 15000) {
    802 |             alert(`📢 تنبيه إداري من (${b.sender}):\n${b.text}`);
```

#### [77] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **814**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    812 | function renderShopCatalog() {
    813 |     const box = document.getElementById("shop-items-grid");
>>  814 |     box.innerHTML = ShopInventoryModule.catalog.map(item => `
    815 |         <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
    816 |             <div class="font-bold text-sm text-white mb-1">${ccSafeEscapeHtml(item.name)}</div>
    817 |             <div class="text-xs text-amber-400 mb-3">${item.price} عملة ذهبية</div>
```

#### [78] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **840**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    838 | 
    839 | function logoutSession() {
>>  840 |     if (currentUser) db.ref(`online_users/${currentUser.uid}`).remove();
    841 |     AuthSecurityModule.clearLocalSession(); auth.signOut().then(() => location.reload());
    842 | }
    843 | 
```

#### [79] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **851**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    849 |         const data = await AuthSecurityModule.fetchSecurityQuestionByEmail(email);
    850 |         document.getElementById("rec-question-text").innerText = data.question;
>>  851 |         document.getElementById("rec-question-box").classList.remove("hidden");
    852 |     } catch (e) {
    853 |         alert(e.message);
    854 |     }
```

#### [80] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **873**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    871 |     const box = document.getElementById("shop-items-grid");
    872 |     const inv = currentUser.inventory || {};
>>  873 |     box.innerHTML = `
    874 |         <div class="col-span-full bg-gradient-to-r from-rose-950 to-slate-900 border border-rose-500/30 p-4 rounded-2xl flex items-center justify-between">
    875 |             <div>
    876 |                 <div class="font-black text-sm text-rose-300">💎 تحويل الذهب إلى عملة الروبي</div>
```

#### [81] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **901**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    899 |     const snap = await db.ref("profiles").orderByChild("xp").limitToLast(15).once("value");
    900 |     const arr = [];
>>  901 |     snap.forEach(c => arr.push(c.val()));
    902 |     arr.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    903 | 
    904 |     const list = document.getElementById("leaderboard-list");
```

#### [82] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **905**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    903 | 
    904 |     const list = document.getElementById("leaderboard-list");
>>  905 |     list.innerHTML = arr.map((u, idx) => {
    906 |         const lvl = LevelsXpModule.getLevelInfo(u.xp || 0).level;
    907 |         const rObj = getRankObj(u.rank);
    908 |         return `
```

#### [83] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **907**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    905 |     list.innerHTML = arr.map((u, idx) => {
    906 |         const lvl = LevelsXpModule.getLevelInfo(u.xp || 0).level;
>>  907 |         const rObj = getRankObj(u.rank);
    908 |         return `
    909 |         <div onclick="document.getElementById('leaderboard-modal').classList.add('hidden'); openProfileModal('${u.uid}')" class="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-amber-500/40">
    910 |             <div class="flex items-center gap-2.5">
```

#### [84] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **920**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    918 |         </div>`;
    919 |     }).join("");
>>  920 |     document.getElementById("leaderboard-modal").classList.remove("hidden");
    921 | }
    922 | 
    923 | 
```

#### [85] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **932**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    930 | function sendStickerMessage(stickerEmoji, label) {
    931 |     if (!RoomsChatModule.canSendNow()) return;
>>  932 |     db.ref(`rooms/${currentRoom}/messages`).push({
    933 |         uid: currentUser.uid,
    934 |         name: currentUser.name,
    935 |         rank: currentUser.rank,
```

#### [86] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **935**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    933 |         uid: currentUser.uid,
    934 |         name: currentUser.name,
>>  935 |         rank: currentUser.rank,
    936 |         avatarUrl: currentUser.avatarUrl || "",
    937 |         mediaType: "sticker",
    938 |         stickerEmoji: stickerEmoji,
```

#### [87] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **950**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    948 |     localStorage.setItem("elite_theme_light", isLight ? "1" : "0");
    949 |     const btn = document.getElementById("theme-toggle-btn");
>>  950 |     if (btn) btn.innerHTML = isLight ? '<i class="fa-solid fa-moon text-indigo-500"></i>' : '<i class="fa-solid fa-sun"></i>';
    951 | }
    952 | 
    953 | function loadCustomRoomsFromDB() {
```

#### [88] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **954**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    952 | 
    953 | function loadCustomRoomsFromDB() {
>>  954 |     db.ref("system/custom_rooms").on("value", (snap) => {
    955 |         snap.forEach(c => {
    956 |             const r = c.val();
    957 |             if (!RoomsChatModule.defaultRooms.some(x => x.id === r.id)) {
```

#### [89] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **958**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    956 |             const r = c.val();
    957 |             if (!RoomsChatModule.defaultRooms.some(x => x.id === r.id)) {
>>  958 |                 RoomsChatModule.defaultRooms.push(r);
    959 |             }
    960 |         });
    961 |         renderRoomsSidebar();
```

### ملف: `core/updater-engine.js` (51 سطر | 3 نتيجة)

#### [1] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **6**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
      4 |     init() {
      5 |         if (typeof db === 'undefined') return;
>>    6 |         db.ref('system/release').on('value', (snap) => {
      7 |             const data = snap.val();
      8 |             if (data && data.version && data.version !== this.currentVersion) {
      9 |                 this.showUpdateModal(data.version, data.changelog || []);
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **21**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     19 |         const notes = changelogText.split("\n").map(l => l.trim()).filter(Boolean);
     20 | 
>>   21 |         await db.ref('system/release').set({
     22 |             version: newVer.trim(),
     23 |             changelog: notes.length ? notes : ["تحسينات عامة في الأداء والاستقرار"],
     24 |             publishedBy: currentUser.name,
```

#### [3] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **36**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     34 |         modal.id = 'smart-update-modal';
     35 |         modal.className = 'fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4';
>>   36 |         modal.innerHTML = `
     37 |             <div class="bg-slate-900 border border-orange-500/50 rounded-3xl max-w-md w-full p-6 shadow-2xl text-center space-y-4">
     38 |                 <div class="w-14 h-14 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center text-2xl mx-auto animate-bounce">
     39 |                     <i class="fa-solid fa-rocket"></i>
```

### ملف: `config/database.rules.json` (0 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `config/firebase-config.js` (15 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/01-guest.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/02-member.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/03-vip-silver.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/04-vip-gold.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/05-vip-royal.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

<!-- PAGE 5 -->
### صفحة 5


### ملف: `ranks/06-mod.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/07-smart-admin.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/08-admin.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/09-super-admin.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/10-co-owner.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/11-owner.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/12-honor-owner.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/13-founder.js` (19 سطر | 0 نتيجة)
- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.

### ملف: `ranks/ranks-registry.js` (42 سطر | 2 نتيجة)
- **الدوال المكتشفة:** `canActOnTarget`, `canUserDo`, `getRankBadge`, `getRankObj`, `openRanksGuideModal`

#### [1] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **27**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     25 |     if (!list) return;
     26 |     const sorted = Object.values(RANKS).sort((a, b) => b.level - a.level);
>>   27 |     list.innerHTML = sorted.map(r => `
     28 |         <div class="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
     29 |             <div class="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 scale-125">
     30 |                 ${r.getBadgeHTML()}
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **41**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     39 |         </div>
     40 |     `).join("");
>>   41 |     document.getElementById("ranks-guide-modal").classList.remove("hidden");
     42 | }
```

### ملف: `modules/01-auth-security.js` (261 سطر | 16 نتيجة)
- **الدوال المكتشفة:** `safeDna`, `safeIp`, `safeSubnet`

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **63**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     61 |                 createdAt: firebase.database.ServerValue.TIMESTAMP
     62 |             };
>>   63 |             await profRef.set(newProfile);
     64 |             this.saveLocalSession({ type: "member", name: newProfile.name });
     65 |             return newProfile;
     66 |         } else {
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **69**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     67 |             const existing = snap.val();
     68 |             const updates = { status: "online", deviceFp: fp };
>>   69 |             if (isFounder) updates.rank = "founder";
     70 |             await profRef.update(updates);
     71 |             this.saveLocalSession({ type: "member", name: existing.name });
     72 |             return { ...existing, ...updates };
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **70**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     68 |             const updates = { status: "online", deviceFp: fp };
     69 |             if (isFounder) updates.rank = "founder";
>>   70 |             await profRef.update(updates);
     71 |             this.saveLocalSession({ type: "member", name: existing.name });
     72 |             return { ...existing, ...updates };
     73 |         }
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **103**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    101 |         };
    102 | 
>>  103 |         await db.ref(`profiles/${cred.user.uid}`).set(profileData);
    104 |         await db.ref(`security_questions/${emailKey}`).set({
    105 |             uid: cred.user.uid,
    106 |             email: email.trim().toLowerCase(),
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **104**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    102 | 
    103 |         await db.ref(`profiles/${cred.user.uid}`).set(profileData);
>>  104 |         await db.ref(`security_questions/${emailKey}`).set({
    105 |             uid: cred.user.uid,
    106 |             email: email.trim().toLowerCase(),
    107 |             question: securityQuestion,
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **110**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    108 |             answerHash: answerHash
    109 |         });
>>  110 |         await db.ref(`device_registrations/${fp}`).set(firebase.database.ServerValue.increment(1));
    111 | 
    112 |         this.saveLocalSession({ type: "member", name: username, gender, age });
    113 |         return profileData;
```

#### [7] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **158**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    156 |                     ...saved,
    157 |                     uid: user.uid,
>>  158 |                     rank: isFounder ? "founder" : (saved.rank || "guest"),
    159 |                     status: "online",
    160 |                     room: currentRoom
    161 |                 };
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **162**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    160 |                     room: currentRoom
    161 |                 };
>>  162 |                 await db.ref(`profiles/${user.uid}`).update({ status: "online", room: currentRoom });
    163 |                 bootChatSession(false);
    164 |             }
    165 |         });
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **194**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    192 |         if (!uid || uid === APP_CONFIG.FOUNDER_UID) return false;
    193 |         const identity = await this.getNetworkAndDeviceIdentity();
>>  194 |         await db.ref(`profiles/${uid}/lastIdentity`).set({
    195 |             ...identity,
    196 |             updatedAt: firebase.database.ServerValue.TIMESTAMP
    197 |         });
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **216**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    214 |             if (isMatched) {
    215 |                 // ضم الهوية الجديدة (الجهاز الجديد + IP الجديد + النطاق + مزود الخدمة + الحساب الجديد) لنفس عقدة الحظر فوراً
>>  216 |                 await db.ref(`banned_clusters/${clusterId}`).update({
    217 |                     [`uids/${uid}`]: true,
    218 |                     [`dnas/${safeDna}`]: true,
    219 |                     [`ips/${safeIp}`]: true,
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **224**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    222 |                     lastTriggeredAt: firebase.database.ServerValue.TIMESTAMP
    223 |                 });
>>  224 |                 await db.ref(`profiles/${uid}`).update({ isBanned: true, banClusterId: clusterId });
    225 |                 return true;
    226 |             }
    227 |         }
```

#### [12] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **224**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    222 |                     lastTriggeredAt: firebase.database.ServerValue.TIMESTAMP
    223 |                 });
>>  224 |                 await db.ref(`profiles/${uid}`).update({ isBanned: true, banClusterId: clusterId });
    225 |                 return true;
    226 |             }
    227 |         }
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **238**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    236 |         const lastId = prof.lastIdentity || { dna: "unknown", ip: "0.0.0.0", subnet: "0.0.0.x", isp: "Unknown" };
    237 | 
>>  238 |         const clusterRef = db.ref("banned_clusters").push();
    239 |         const safeDna = (lastId.dna || "unknown").replace(/[.#$\[\]\/]/g, "_");
    240 |         const safeIp = (lastId.ip || "0.0.0.0").replace(/[.#$\[\]\/]/g, "_");
    241 |         const safeSubnet = (lastId.subnet || "0.0.0.x").replace(/[.#$\[\]\/]/g, "_");
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **243**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    241 |         const safeSubnet = (lastId.subnet || "0.0.0.x").replace(/[.#$\[\]\/]/g, "_");
    242 | 
>>  243 |         await clusterRef.set({
    244 |             reason,
    245 |             strictSubnet,
    246 |             bannedBy: currentUser?.uid || "system",
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **255**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    253 |         });
    254 | 
>>  255 |         await db.ref(`profiles/${targetUid}`).update({
    256 |             isBanned: true,
    257 |             banClusterId: clusterRef.key,
    258 |             status: "offline"
```

#### [16] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **256**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    254 | 
    255 |         await db.ref(`profiles/${targetUid}`).update({
>>  256 |             isBanned: true,
    257 |             banClusterId: clusterRef.key,
    258 |             status: "offline"
    259 |         });
```

### ملف: `modules/02-rooms-chat.js` (135 سطر | 7 نتيجة)
- **الدوال المكتشفة:** `ccSafeEscapeHtml`

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **94**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     92 |         if (!bar) return;
     93 |         if (this.activeReply) {
>>   94 |             bar.classList.remove("hidden");
     95 |             bar.innerHTML = `<span>↩️ رد على <b>${escapeHTML(this.activeReply.name)}</b>: "${escapeHTML(this.activeReply.text)}"</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
     96 |         } else if (this.activeWhisperTarget) {
     97 |             bar.classList.remove("hidden");
```

#### [2] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **95**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     93 |         if (this.activeReply) {
     94 |             bar.classList.remove("hidden");
>>   95 |             bar.innerHTML = `<span>↩️ رد على <b>${escapeHTML(this.activeReply.name)}</b>: "${escapeHTML(this.activeReply.text)}"</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
     96 |         } else if (this.activeWhisperTarget) {
     97 |             bar.classList.remove("hidden");
     98 |             bar.innerHTML = `<span class="text-purple-300">🤫 همس خاص في الغرفة إلى <b>${escapeHTML(this.activeWhisperTarget.name)}</b> (لن يراه غيره)</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **97**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     95 |             bar.innerHTML = `<span>↩️ رد على <b>${escapeHTML(this.activeReply.name)}</b>: "${escapeHTML(this.activeReply.text)}"</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
     96 |         } else if (this.activeWhisperTarget) {
>>   97 |             bar.classList.remove("hidden");
     98 |             bar.innerHTML = `<span class="text-purple-300">🤫 همس خاص في الغرفة إلى <b>${escapeHTML(this.activeWhisperTarget.name)}</b> (لن يراه غيره)</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
     99 |         } else {
    100 |             bar.classList.add("hidden");
```

#### [4] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **98**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     96 |         } else if (this.activeWhisperTarget) {
     97 |             bar.classList.remove("hidden");
>>   98 |             bar.innerHTML = `<span class="text-purple-300">🤫 همس خاص في الغرفة إلى <b>${escapeHTML(this.activeWhisperTarget.name)}</b> (لن يراه غيره)</span><button type="button" onclick="RoomsChatModule.clearComposerContext()" class="text-rose-400 font-bold">✖</button>`;
     99 |         } else {
    100 |             bar.classList.add("hidden");
    101 |         }
```

#### [5] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **111**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    109 |             const eGrid = document.getElementById("emojis-grid-box");
    110 |             const sGrid = document.getElementById("stickers-grid-box");
>>  111 |             eGrid.innerHTML = this.emojisList.map(em => `<button type="button" onclick="insertEmojiToInput('${em}')" class="text-xl hover:scale-125 transition p-1">${em}</button>`).join("");
    112 |             sGrid.innerHTML = this.stickersList.map(st => `<button type="button" onclick="sendStickerMessage('${st.emoji}', '${st.label}')" class="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl p-2 text-center"><div class="text-2xl">${st.emoji}</div><div class="text-[10px] text-slate-300 mt-1">${st.label}</div></button>`).join("");
    113 |             drawer.dataset.loaded = "1";
    114 |         }
```

<!-- PAGE 6 -->
### صفحة 6


#### [6] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **112**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    110 |             const sGrid = document.getElementById("stickers-grid-box");
    111 |             eGrid.innerHTML = this.emojisList.map(em => `<button type="button" onclick="insertEmojiToInput('${em}')" class="text-xl hover:scale-125 transition p-1">${em}</button>`).join("");
>>  112 |             sGrid.innerHTML = this.stickersList.map(st => `<button type="button" onclick="sendStickerMessage('${st.emoji}', '${st.label}')" class="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl p-2 text-center"><div class="text-2xl">${st.emoji}</div><div class="text-[10px] text-slate-300 mt-1">${st.label}</div></button>`).join("");
    113 |             drawer.dataset.loaded = "1";
    114 |         }
    115 |     },
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **129**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    127 |         const box = document.getElementById("messages-container");
    128 |         const items = [];
>>  129 |         snap.forEach(c => items.push({ key: c.key, val: c.val() }));
    130 |         if (items.length) this.oldestLoadedTimestamp = items[0].val.timestamp;
    131 |         const prevH = box.scrollHeight;
    132 |         items.reverse().forEach(item => appendChatMessage(item.key, item.val, true));
```

### ملف: `modules/03-whisper-reports.js` (115 سطر | 6 نتيجة)
- **الدوال المكتشفة:** `getDb`, `getMe`, `getRoomId`, `listenIncomingWhispers`, `notify`, `reportUserOrMessage`, `sendWhisper`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **14**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     12 | 
     13 |   function getMe() {
>>   14 |     const p = window.currentUserProfile || {};
     15 |     const uid = p.uid || (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
     16 |     return { uid, name: p.name || "عضو النخبة" };
     17 |   }
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **41**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     39 | 
     40 |     const roomId = getRoomId();
>>   41 |     db.ref(`rooms/${roomId}/whispers/${targetUid}`).push({
     42 |       fromUid: me.uid,
     43 |       fromName: me.name,
     44 |       toUid: targetUid,
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **61**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     59 |     if (!reason || !reason.trim()) return;
     60 | 
>>   61 |     db.ref("admin_reports").push({
     62 |       reporterUid: me.uid,
     63 |       reporterName: me.name,
     64 |       targetUid: targetUid || "unknown",
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **71**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     69 |       timestamp: Date.now()
     70 |     }).then(() => {
>>   71 |       db.ref("admin_logs").push({
     72 |         action: `بلاغ من ${me.name} ضد ${targetName || "عضو"}: ${reason.trim()}`,
     73 |         by: me.name,
     74 |         timestamp: Date.now()
```

#### [5] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **96**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
     94 |     const ref = db.ref(`rooms/${roomId}/whispers/${me.uid}`).limitToLast(1);
     95 |     ref.once("value").then(() => { initialWhispersDone = true; });
>>   96 |     ref.on("child_added", (snap) => {
     97 |       if (!initialWhispersDone) return;
     98 |       const w = snap.val();
     99 |       if (!w || w.fromUid === me.uid) return;
```

#### [6] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **109**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    107 |   }
    108 | 
>>  109 |   setInterval(listenIncomingWhispers, 2000);
    110 | 
    111 |   window.WhisperReportsModule = {
    112 |     sendWhisper,
```

### ملف: `modules/04-media-ephemeral.js` (39 سطر | 2 نتيجة)

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **29**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     27 |     },
     28 |     sendEphemeralImage(roomId, base64Data) {
>>   29 |         db.ref(`rooms/${roomId}/messages`).push({
     30 |             uid: currentUser.uid,
     31 |             name: currentUser.name,
     32 |             rank: currentUser.rank,
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **32**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     30 |             uid: currentUser.uid,
     31 |             name: currentUser.name,
>>   32 |             rank: currentUser.rank,
     33 |             mediaType: "ephemeral_image",
     34 |             imageData: base64Data,
     35 |             viewedBy: {},
```

### ملف: `modules/05-voice-mics.js` (201 سطر | 20 نتيجة)

#### [1] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **44**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     42 |         this.soundEffectsEnabled = !this.soundEffectsEnabled;
     43 |         const btn = document.getElementById("sound-fx-btn");
>>   44 |         if (btn) btn.innerHTML = this.soundEffectsEnabled ? '<i class="fa-solid fa-volume-high text-emerald-400"></i>' : '<i class="fa-solid fa-volume-xmark text-slate-500"></i>';
     45 |     },
     46 | 
     47 |     async toggleVoiceNoteRecording() {
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **55**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     53 |                 this.mediaRecorder = new MediaRecorder(stream);
     54 |                 this.mediaRecorder.ondataavailable = (e) => {
>>   55 |                     if (e.data.size > 0) this.audioChunks.push(e.data);
     56 |                 };
     57 |                 this.mediaRecorder.onstop = () => {
     58 |                     stream.getTracks().forEach(t => t.stop());
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **63**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     61 |                     const reader = new FileReader();
     62 |                     reader.onloadend = () => {
>>   63 |                         db.ref(`rooms/${currentRoom}/messages`).push({
     64 |                             uid: currentUser.uid,
     65 |                             name: currentUser.name,
     66 |                             rank: currentUser.rank,
```

#### [4] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **66**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     64 |                             uid: currentUser.uid,
     65 |                             name: currentUser.name,
>>   66 |                             rank: currentUser.rank,
     67 |                             avatarUrl: currentUser.avatarUrl || "",
     68 |                             mediaType: "voice_note",
     69 |                             audioData: reader.result,
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **104**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    102 |         this.activeSlot = slotIndex;
    103 |         this.isSelfMuted = false;
>>  104 |         await micRef.set({
    105 |             uid: currentUser.uid,
    106 |             name: currentUser.name,
    107 |             rank: currentUser.rank,
```

#### [6] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **107**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    105 |             uid: currentUser.uid,
    106 |             name: currentUser.name,
>>  107 |             rank: currentUser.rank,
    108 |             avatarUrl: currentUser.avatarUrl || "",
    109 |             muted: false,
    110 |             joinedAt: firebase.database.ServerValue.TIMESTAMP
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **112**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    110 |             joinedAt: firebase.database.ServerValue.TIMESTAMP
    111 |         });
>>  112 |         micRef.onDisconnect().remove();
    113 |         this.startWebRTCSignaling(roomId, true);
    114 |         return true;
    115 |     },
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **121**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    119 |         this.isSelfMuted = !this.isSelfMuted;
    120 |         this.localStream.getAudioTracks().forEach(t => t.enabled = !this.isSelfMuted);
>>  121 |         db.ref(`rooms/${roomId}/mics/${slotIndex}/muted`).set(this.isSelfMuted);
    122 |     },
    123 | 
    124 |     async leaveMic(roomId, slotIndex) {
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **132**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    130 |         this.peers = {};
    131 |         this.activeSlot = null;
>>  132 |         await db.ref(`rooms/${roomId}/mics/${slotIndex}`).remove();
    133 |         await db.ref(`rooms/${roomId}/rtc_signals/${currentUser.uid}`).remove();
    134 |     },
    135 | 
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **133**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    131 |         this.activeSlot = null;
    132 |         await db.ref(`rooms/${roomId}/mics/${slotIndex}`).remove();
>>  133 |         await db.ref(`rooms/${roomId}/rtc_signals/${currentUser.uid}`).remove();
    134 |     },
    135 | 
    136 |     async adminKickFromMic(roomId, slotIndex) {
```

#### [11] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **137**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    135 | 
    136 |     async adminKickFromMic(roomId, slotIndex) {
>>  137 |         if (getRankObj(currentUser.rank).level < 7) return;
    138 |         await db.ref(`rooms/${roomId}/mics/${slotIndex}`).remove();
    139 |     },
    140 | 
```

#### [12] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **138**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    136 |     async adminKickFromMic(roomId, slotIndex) {
    137 |         if (getRankObj(currentUser.rank).level < 7) return;
>>  138 |         await db.ref(`rooms/${roomId}/mics/${slotIndex}`).remove();
    139 |     },
    140 | 
    141 |     async adminForceMuteMic(roomId, slotIndex, currentState) {
```

#### [13] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **142**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    140 | 
    141 |     async adminForceMuteMic(roomId, slotIndex, currentState) {
>>  142 |         if (getRankObj(currentUser.rank).level < 7) return;
    143 |         await db.ref(`rooms/${roomId}/mics/${slotIndex}/muted`).set(!currentState);
    144 |     },
    145 | 
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **143**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    141 |     async adminForceMuteMic(roomId, slotIndex, currentState) {
    142 |         if (getRankObj(currentUser.rank).level < 7) return;
>>  143 |         await db.ref(`rooms/${roomId}/mics/${slotIndex}/muted`).set(!currentState);
    144 |     },
    145 | 
    146 |     selectRadioStation(url) {
```

#### [15] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **156**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    154 |         const sigRef = db.ref(`rooms/${roomId}/rtc_signals`);
    155 |         if (isBroadcaster) {
>>  156 |             sigRef.child(currentUser.uid).on("child_added", async (snap) => {
    157 |                 const listenerUid = snap.key;
    158 |                 const data = snap.val();
    159 |                 if (!data || !data.offer) return;
```

#### [16] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **164**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    162 |                 this.localStream.getTracks().forEach(track => pc.addTrack(track, this.localStream));
    163 |                 pc.onicecandidate = (e) => {
>>  164 |                     if (e.candidate) sigRef.child(`${listenerUid}/ice_${currentUser.uid}`).push(e.candidate.toJSON());
    165 |                 };
    166 |                 await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
    167 |                 const answer = await pc.createAnswer();
```

#### [17] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **169**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    167 |                 const answer = await pc.createAnswer();
    168 |                 await pc.setLocalDescription(answer);
>>  169 |                 await sigRef.child(`${listenerUid}/answer_${currentUser.uid}`).set(answer.toJSON());
    170 |             });
    171 |         }
    172 |     },
```

#### [18] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **190**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    188 |         const sigRef = db.ref(`rooms/${roomId}/rtc_signals`);
    189 |         pc.onicecandidate = (e) => {
>>  190 |             if (e.candidate) sigRef.child(`${broadcasterUid}/${currentUser.uid}/ice`).push(e.candidate.toJSON());
    191 |         };
    192 |         const offer = await pc.createOffer({ offerToReceiveAudio: true });
    193 |         await pc.setLocalDescription(offer);
```

#### [19] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **194**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    192 |         const offer = await pc.createOffer({ offerToReceiveAudio: true });
    193 |         await pc.setLocalDescription(offer);
>>  194 |         await sigRef.child(`${broadcasterUid}/${currentUser.uid}`).set({ offer: offer.toJSON() });
    195 |         sigRef.child(`${currentUser.uid}/answer_${broadcasterUid}`).on("value", async (snap) => {
    196 |             if (snap.exists() && !pc.currentRemoteDescription) {
    197 |                 await pc.setRemoteDescription(new RTCSessionDescription(snap.val()));
```

#### [20] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **195**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    193 |         await pc.setLocalDescription(offer);
    194 |         await sigRef.child(`${broadcasterUid}/${currentUser.uid}`).set({ offer: offer.toJSON() });
>>  195 |         sigRef.child(`${currentUser.uid}/answer_${broadcasterUid}`).on("value", async (snap) => {
    196 |             if (snap.exists() && !pc.currentRemoteDescription) {
    197 |                 await pc.setRemoteDescription(new RTCSessionDescription(snap.val()));
    198 |             }
```

### ملف: `modules/06-private-chat.js` (87 سطر | 10 نتيجة)

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **13**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     11 |     canReceivePM(targetProfile, senderUid) {
     12 |         if (!targetProfile) return { allowed: false, reason: "العضو غير موجود." };
>>   13 |         if (targetProfile.rank === "smart_admin") return { allowed: false, reason: "الرسائل الخاصة مغلقة لدى الإداري الذكي." };
     14 |         if (targetProfile.ignoredUsers && targetProfile.ignoredUsers[senderUid]) return { allowed: false, reason: "لا يمكنك مراسلة هذا العضو." };
     15 |         if (currentUser.ignoredUsers && currentUser.ignoredUsers[targetProfile.uid]) return { allowed: false, reason: "قمت بتجاهل هذا العضو، قم بإلغاء التجاهل أولاً." };
     16 |         const privacy = targetProfile.pmPrivacy || "all";
```

#### [2] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **26**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
     24 |     initInboxListener() {
     25 |         if (!currentUser) return;
>>   26 |         db.ref(`pm_inbox/${currentUser.uid}`).on("value", (snap) => {
     27 |             this.conversations = snap.val() || {};
     28 |             let total = 0;
     29 |             Object.values(this.conversations).forEach(c => {
```

#### [3] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **45**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     43 |         if (!list) return;
     44 |         const items = Object.values(this.conversations).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
>>   45 |         list.innerHTML = items.length ? items.map(c => `
     46 |             <div onclick="PrivateChatModule.openConversationFromInbox('${c.partnerUid}', '${escapeHTML(c.partnerName)}')" class="flex items-center justify-between p-3 bg-slate-950 border ${c.unread ? 'border-purple-500/60' : 'border-slate-800'} rounded-2xl cursor-pointer hover:bg-slate-800">
     47 |                 <div class="min-w-0">
     48 |                     <div class="font-bold text-xs text-white flex items-center gap-2">
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **57**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     55 |             </div>
     56 |         `).join("") : `<div class="text-xs text-slate-500 text-center py-8">صندوق الرسائل الخاصة فارغ حالياً.</div>`;
>>   57 |         document.getElementById("pm-inbox-modal").classList.remove("hidden");
     58 |     },
     59 | 
     60 |     openConversationFromInbox(partnerUid, partnerName) {
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **68**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     66 |     markChatAsRead(partnerUid) {
     67 |         if (!currentUser || !partnerUid) return;
>>   68 |         db.ref(`pm_inbox/${currentUser.uid}/${partnerUid}/unread`).set(0);
     69 |     },
     70 | 
     71 |     notifyTyping(partnerUid) {
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **74**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     72 |         if (!currentUser || !partnerUid) return;
     73 |         const chatId = this.getChatId(currentUser.uid, partnerUid);
>>   74 |         db.ref(`pm_typing/${chatId}/${currentUser.uid}`).set(true);
     75 |         clearTimeout(this.typingTimeout);
     76 |         this.typingTimeout = setTimeout(() => {
     77 |             db.ref(`pm_typing/${chatId}/${currentUser.uid}`).remove();
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **77**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     75 |         clearTimeout(this.typingTimeout);
     76 |         this.typingTimeout = setTimeout(() => {
>>   77 |             db.ref(`pm_typing/${chatId}/${currentUser.uid}`).remove();
     78 |         }, 2000);
     79 |     },
     80 | 
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **83**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     81 |     async clearPrivateHistory(targetUid) {
     82 |         const chatId = this.getChatId(currentUser.uid, targetUid);
>>   83 |         await db.ref(`private_chats/${chatId}`).remove();
     84 |         await db.ref(`pm_inbox/${currentUser.uid}/${targetUid}`).remove();
     85 |         document.getElementById("pm-messages-box").innerHTML = `<div class="text-[11px] text-slate-500 text-center py-4">تم مسح سجل المحادثة.</div>`;
     86 |     }
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **84**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     82 |         const chatId = this.getChatId(currentUser.uid, targetUid);
     83 |         await db.ref(`private_chats/${chatId}`).remove();
>>   84 |         await db.ref(`pm_inbox/${currentUser.uid}/${targetUid}`).remove();
     85 |         document.getElementById("pm-messages-box").innerHTML = `<div class="text-[11px] text-slate-500 text-center py-4">تم مسح سجل المحادثة.</div>`;
     86 |     }
     87 | };
```

#### [10] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **85**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     83 |         await db.ref(`private_chats/${chatId}`).remove();
     84 |         await db.ref(`pm_inbox/${currentUser.uid}/${targetUid}`).remove();
>>   85 |         document.getElementById("pm-messages-box").innerHTML = `<div class="text-[11px] text-slate-500 text-center py-4">تم مسح سجل المحادثة.</div>`;
     86 |     }
     87 | };
```

<!-- PAGE 7 -->
### صفحة 7


### ملف: `modules/07-friends-ignore.js` (113 سطر | 17 نتيجة)

#### [1] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **7**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
      5 |     initFriendsListeners() {
      6 |         if (!currentUser) return;
>>    7 |         db.ref(`friend_requests/${currentUser.uid}`).on("value", (snap) => {
      8 |             this.pendingRequests = snap.val() || {};
      9 |             const count = Object.keys(this.pendingRequests).length;
     10 |             const badge = document.getElementById("friends-req-badge");
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **21**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     19 |         if (targetUid === currentUser.uid) return;
     20 |         if (currentUser.friends && currentUser.friends[targetUid]) return alert("هذا العضو في قائمة أصدقائك بالفعل!");
>>   21 |         await db.ref(`friend_requests/${targetUid}/${currentUser.uid}`).set({
     22 |             fromUid: currentUser.uid,
     23 |             fromName: currentUser.name,
     24 |             fromRank: currentUser.rank,
```

#### [3] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **24**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     22 |             fromUid: currentUser.uid,
     23 |             fromName: currentUser.name,
>>   24 |             fromRank: currentUser.rank,
     25 |             timestamp: firebase.database.ServerValue.TIMESTAMP
     26 |         });
     27 |     },
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **30**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     28 | 
     29 |     async acceptFriendRequest(fromUid) {
>>   30 |         await db.ref(`profiles/${currentUser.uid}/friends/${fromUid}`).set(true);
     31 |         await db.ref(`profiles/${fromUid}/friends/${currentUser.uid}`).set(true);
     32 |         await db.ref(`friend_requests/${currentUser.uid}/${fromUid}`).remove();
     33 |         this.openFriendsModal();
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **31**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     29 |     async acceptFriendRequest(fromUid) {
     30 |         await db.ref(`profiles/${currentUser.uid}/friends/${fromUid}`).set(true);
>>   31 |         await db.ref(`profiles/${fromUid}/friends/${currentUser.uid}`).set(true);
     32 |         await db.ref(`friend_requests/${currentUser.uid}/${fromUid}`).remove();
     33 |         this.openFriendsModal();
     34 |     },
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **32**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     30 |         await db.ref(`profiles/${currentUser.uid}/friends/${fromUid}`).set(true);
     31 |         await db.ref(`profiles/${fromUid}/friends/${currentUser.uid}`).set(true);
>>   32 |         await db.ref(`friend_requests/${currentUser.uid}/${fromUid}`).remove();
     33 |         this.openFriendsModal();
     34 |     },
     35 | 
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **37**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     35 | 
     36 |     async rejectFriendRequest(fromUid) {
>>   37 |         await db.ref(`friend_requests/${currentUser.uid}/${fromUid}`).remove();
     38 |         this.openFriendsModal();
     39 |     },
     40 | 
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **42**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     40 | 
     41 |     async removeFriend(friendUid) {
>>   42 |         await db.ref(`profiles/${currentUser.uid}/friends/${friendUid}`).remove();
     43 |         await db.ref(`profiles/${friendUid}/friends/${currentUser.uid}`).remove();
     44 |         this.openFriendsModal();
     45 |     },
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **43**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     41 |     async removeFriend(friendUid) {
     42 |         await db.ref(`profiles/${currentUser.uid}/friends/${friendUid}`).remove();
>>   43 |         await db.ref(`profiles/${friendUid}/friends/${currentUser.uid}`).remove();
     44 |         this.openFriendsModal();
     45 |     },
     46 | 
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **51**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     49 |         const snap = await ref.once("value");
     50 |         if (snap.exists()) {
>>   51 |             await ref.remove();
     52 |             return false;
     53 |         } else {
     54 |             await ref.set(true);
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **54**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     52 |             return false;
     53 |         } else {
>>   54 |             await ref.set(true);
     55 |             return true;
     56 |         }
     57 |     },
```

#### [12] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **66**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     64 |         // 1. الطلبات الواردة
     65 |         const reqs = Object.values(this.pendingRequests);
>>   66 |         reqBox.innerHTML = reqs.length ? reqs.map(r => `
     67 |             <div class="flex items-center justify-between p-2.5 bg-slate-950 border border-blue-500/30 rounded-xl text-xs">
     68 |                 <span class="font-bold text-white">${escapeHTML(r.fromName)}</span>
     69 |                 <div class="flex gap-1.5">
```

#### [13] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **78**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     76 |         // 2. قائمة الأصدقاء
     77 |         const friendUids = Object.keys(currentUser.friends || {});
>>   78 |         friendsBox.innerHTML = "";
     79 |         for (const fUid of friendUids) {
     80 |             const snap = await db.ref(`profiles/${fUid}`).once("value");
     81 |             const fProf = snap.val() || { uid: fUid, name: "صديق" };
```

#### [14] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **95**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     93 |                 </div>`;
     94 |         }
>>   95 |         if (!friendUids.length) friendsBox.innerHTML = `<div class="text-[11px] text-slate-500">قائمة أصدقائك فارغة حالياً.</div>`;
     96 | 
     97 |         // 3. قائمة المتجاهلين
     98 |         const ignoredUids = Object.keys(currentUser.ignoredUsers || {});
```

#### [15] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **99**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     97 |         // 3. قائمة المتجاهلين
     98 |         const ignoredUids = Object.keys(currentUser.ignoredUsers || {});
>>   99 |         ignoredBox.innerHTML = "";
    100 |         for (const iUid of ignoredUids) {
    101 |             const snap = await db.ref(`profiles/${iUid}/name`).once("value");
    102 |             const iName = snap.val() || iUid.slice(0, 8);
```

#### [16] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **109**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    107 |                 </div>`;
    108 |         }
>>  109 |         if (!ignoredUids.length) ignoredBox.innerHTML = `<div class="text-[11px] text-slate-500">لا يوجد أعضاء في قائمة التجاهل.</div>`;
    110 | 
    111 |         document.getElementById("friends-modal").classList.remove("hidden");
    112 |     }
```

#### [17] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **111**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    109 |         if (!ignoredUids.length) ignoredBox.innerHTML = `<div class="text-[11px] text-slate-500">لا يوجد أعضاء في قائمة التجاهل.</div>`;
    110 | 
>>  111 |         document.getElementById("friends-modal").classList.remove("hidden");
    112 |     }
    113 | };
```

### ملف: `modules/08-profile-system.js` (534 سطر | 14 نتيجة)
- **الدوال المكتشفة:** `nextCount`

#### [1] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **40**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     38 |         const prof = snap.val();
     39 |         if (!prof) {
>>   40 |             container.innerHTML = `<div style="padding:30px;text-align:center;">تعذر تحميل بيانات العضو.</div>`;
     41 |             return;
     42 |         }
     43 | 
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **45**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     43 | 
     44 |         const isOwner = currentUser && currentUser.uid === prof.uid;
>>   45 |         const isStaff = currentUser && ["mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"].includes(currentUser.rank);
     46 |         const rankInfo = typeof RanksRegistry !== "undefined" ? RanksRegistry.getRank(prof.rank) : { name: prof.rank || "عضو", color: "#fbbf24" };
     47 | 
     48 |         // حساب حصة التخزين بالميجابايت
```

#### [3] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **46**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     44 |         const isOwner = currentUser && currentUser.uid === prof.uid;
     45 |         const isStaff = currentUser && ["mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"].includes(currentUser.rank);
>>   46 |         const rankInfo = typeof RanksRegistry !== "undefined" ? RanksRegistry.getRank(prof.rank) : { name: prof.rank || "عضو", color: "#fbbf24" };
     47 | 
     48 |         // حساب حصة التخزين بالميجابايت
     49 |         const usedMB = typeof AdvancedProfileEngine !== "undefined" ? AdvancedProfileEngine.calculateUsedStorageMB(prof) : 0;
```

#### [4] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **50**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     48 |         // حساب حصة التخزين بالميجابايت
     49 |         const usedMB = typeof AdvancedProfileEngine !== "undefined" ? AdvancedProfileEngine.calculateUsedStorageMB(prof) : 0;
>>   50 |         const limitMB = typeof AdvancedProfileEngine !== "undefined" ? AdvancedProfileEngine.getQuotaLimitMB(prof.rank) : 2;
     51 |         const limitLabel = limitMB >= 999999 ? "غير محدود ∞" : `${limitMB} MB`;
     52 |         const quotaPct = limitMB >= 999999 ? 15 : Math.min(100, Math.round((usedMB / limitMB) * 100));
     53 | 
```

#### [5] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **81**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     79 | 
     80 |         container.style.cssText = `${fullBgStyle} border-radius:18px; border:1px solid rgba(251,191,36,0.35); color:#f8fafc; overflow:hidden; max-height:90vh; display:flex; flex-direction:column;`;
>>   81 |         container.innerHTML = `
     82 |             <!-- الغلاف العلوي -->
     83 |             <div style="position:relative; height:120px; background:${prof.coverImageUrl ? `url('${prof.coverImageUrl}') center/cover` : 'linear-gradient(90deg,#1e293b,#334155)'}; flex-shrink:0;">
     84 |                 <button onclick="document.getElementById('profile-modal').style.display='none'" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,0.65);color:#fff;border:none;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;">✕</button>
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **392**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    390 |             bgGrad3: document.getElementById("bg-g3")?.value || ""
    391 |         };
>>  392 |         await db.ref(`profiles/${currentUser.uid}`).update(updates);
    393 |         Object.assign(currentUser, updates);
    394 |         alert("تم حفظ إعدادات الفخامة بنجاح ✨");
    395 |         this.renderFullProfile();
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **406**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    404 |         const reader = new FileReader();
    405 |         reader.onload = async (e) => {
>>  406 |             await db.ref(`profiles/${currentUser.uid}`).update({ [fieldName]: e.target.result });
    407 |             currentUser[fieldName] = e.target.result;
    408 |             this.renderFullProfile();
    409 |         };
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **421**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    419 |         const reader = new FileReader();
    420 |         reader.onload = async (e) => {
>>  421 |             await db.ref(`profiles/${currentUser.uid}/album`).push(e.target.result);
    422 |             this.renderFullProfile();
    423 |         };
    424 |         reader.readAsDataURL(file);
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **429**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    427 |     async deleteAlbumAsset(id) {
    428 |         if (!currentUser) return;
>>  429 |         await db.ref(`profiles/${currentUser.uid}/album/${id}`).remove();
    430 |         this.renderFullProfile();
    431 |     },
    432 | 
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **438**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    436 |             this.audioChunks = [];
    437 |             this.mediaRecorder = new MediaRecorder(stream);
>>  438 |             this.mediaRecorder.ondataavailable = e => this.audioChunks.push(e.data);
    439 |             this.mediaRecorder.onstop = () => {
    440 |                 const blob = new Blob(this.audioChunks, { type: "audio/webm" });
    441 |                 const check = AdvancedProfileEngine.canUploadAsset(currentUser, blob.size);
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **445**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    443 |                 const reader = new FileReader();
    444 |                 reader.onload = async (ev) => {
>>  445 |                     await db.ref(`profiles/${currentUser.uid}`).update({ voiceIntroData: ev.target.result });
    446 |                     currentUser.voiceIntroData = ev.target.result;
    447 |                     this.renderFullProfile();
    448 |                 };
```

#### [12] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **468**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    466 |     async saveMusicUrl() {
    467 |         const url = document.getElementById("prof-music-input")?.value.trim() || "";
>>  468 |         await db.ref(`profiles/${currentUser.uid}`).update({ profileMusicUrl: url });
    469 |         currentUser.profileMusicUrl = url;
    470 |         alert("تم حفظ رابط الموسيقى 🎵");
    471 |         this.renderFullProfile();
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **511**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    509 |         const text = document.getElementById("guestbook-input")?.value.trim();
    510 |         if (!text || !currentUser) return;
>>  511 |         await db.ref(`guestbook/${targetUid}`).push({
    512 |             fromUid: currentUser.uid,
    513 |             fromName: currentUser.name,
    514 |             text,
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **523**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    521 |         const snap = await db.ref(`profiles/${targetUid}/warningsCount`).once("value");
    522 |         const nextCount = (snap.val() || 0) + 1;
>>  523 |         await db.ref(`profiles/${targetUid}`).update({ warningsCount: nextCount });
    524 |         alert(`تم تسجيل تنبيه سلوكي على العضو (إجمالي التنبيهات: ${nextCount}).`);
    525 |         this.renderFullProfile();
    526 |     },
```

### ملف: `modules/09-stories-wall.js` (57 سطر | 8 نتيجة)

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **7**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
      5 | 
      6 |     async publishStoryWithMedia(text, imageUrl = "") {
>>    7 |         await db.ref("stories").push({
      8 |             uid: currentUser.uid,
      9 |             name: currentUser.name,
     10 |             rank: currentUser.rank,
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **10**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
      8 |             uid: currentUser.uid,
      9 |             name: currentUser.name,
>>   10 |             rank: currentUser.rank,
     11 |             text: text,
     12 |             imageUrl: imageUrl,
     13 |             viewers: {},
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **22**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     20 |         const s = this.allStoriesCache[storyKey];
     21 |         if (!s) return;
>>   22 |         db.ref(`stories/${storyKey}/viewers/${currentUser.uid}`).set(currentUser.name);
     23 | 
     24 |         const viewersList = s.viewers ? Object.values(s.viewers) : [];
     25 |         const modal = document.getElementById("story-viewer-modal");
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **31**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     29 |         if (s.imageUrl) {
     30 |             imgEl.src = s.imageUrl;
>>   31 |             imgEl.classList.remove("hidden");
     32 |         } else {
     33 |             imgEl.classList.add("hidden");
     34 |         }
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **37**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     35 |         const viewersBox = document.getElementById("story-viewers-box");
     36 |         if (s.uid === currentUser.uid || currentUser.uid === APP_CONFIG.FOUNDER_UID) {
>>   37 |             viewersBox.classList.remove("hidden");
     38 |             viewersBox.innerHTML = `👁️ المشاهدون (${viewersList.length}): <b>${viewersList.length ? escapeHTML(viewersList.join("، ")) : "لا يوجد بعد"}</b>`;
     39 |         } else {
     40 |             viewersBox.classList.add("hidden");
```

#### [6] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **38**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     36 |         if (s.uid === currentUser.uid || currentUser.uid === APP_CONFIG.FOUNDER_UID) {
     37 |             viewersBox.classList.remove("hidden");
>>   38 |             viewersBox.innerHTML = `👁️ المشاهدون (${viewersList.length}): <b>${viewersList.length ? escapeHTML(viewersList.join("، ")) : "لا يوجد بعد"}</b>`;
     39 |         } else {
     40 |             viewersBox.classList.add("hidden");
     41 |         }
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **42**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     40 |             viewersBox.classList.add("hidden");
     41 |         }
>>   42 |         modal.classList.remove("hidden");
     43 |     },
     44 | 
     45 |     async addWallComment(postKey) {
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **49**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     47 |         const txt = inp ? inp.value.trim() : "";
     48 |         if (!txt) return;
>>   49 |         await db.ref(`wall_posts/${postKey}/comments`).push({
     50 |             uid: currentUser.uid,
     51 |             name: currentUser.name,
     52 |             text: txt,
```

### ملف: `modules/10-levels-xp.js` (91 سطر | 5 نتيجة)
- **الدوال المكتشفة:** `bindChatXpTracker`, `calculateLevel`, `getNextLevelXp`, `grantChatActivityXp`, `startAutoEarnLoop`, `stopAutoEarnLoop`, `uid`

<!-- PAGE 8 -->
### صفحة 8


#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **20**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     18 |   function grantChatActivityXp(points, bonusCoinsOverride) {
     19 |     if (typeof firebase === "undefined" || !firebase.database) return;
>>   20 |     const p = window.currentUserProfile;
     21 |     const uid = (p && p.uid) || (firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
     22 |     if (!uid) return;
     23 | 
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **41**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     39 |         updates.coins = Number(updates.coins !== undefined ? updates.coins : (data.coins || 0)) + levelUpCoins;
     40 |         const roomId = window.currentRoomId || window.activeRoom || "general";
>>   41 |         db.ref(`rooms/${roomId}/messages`).push({
     42 |           uid: "system_levels",
     43 |           name: "⭐ نظام المستويات",
     44 |           text: `🎉 ارتقى «${data.name || (p && p.name) || "عضو النخبة"}» إلى المستوى (${newLvl}) وحصل على مكافأة ${levelUpCoins} 🪙!`,
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **49**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     47 |         });
     48 |       }
>>   49 |       profileRef.update(updates);
     50 |     });
     51 |   }
     52 | 
```

#### [4] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **55**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
     53 |   function startAutoEarnLoop() {
     54 |     if (autoEarnTimer) clearInterval(autoEarnTimer);
>>   55 |     autoEarnTimer = setInterval(() => {
     56 |       grantChatActivityXp(10, 5); // +10 خبرة و +5 ذهب كل دقيقة تواجد نشط
     57 |     }, 60000);
     58 |   }
```

#### [5] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **82**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
     80 |   }
     81 | 
>>   82 |   setInterval(bindChatXpTracker, 2000);
     83 | 
     84 |   window.LevelsXpModule = {
     85 |     calculateLevel,
```

### ملف: `modules/11-ruby-palette.js` (70 سطر | 1 نتيجة)
- **الدوال المكتشفة:** `applyTextFormatting`, `bindStyleControls`

#### [1] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **58**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
     56 |   }
     57 | 
>>   58 |   setInterval(() => {
     59 |     bindStyleControls();
     60 |     applyTextFormatting();
     61 |   }, 1500);
```

### ملف: `modules/12-vip-timer.js` (37 سطر | 4 نتيجة)
- **الدوال المكتشفة:** `checkVipExpiration`, `formatTimeLeft`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **17**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     15 |   function checkVipExpiration() {
     16 |     if (typeof firebase === "undefined" || !firebase.database) return;
>>   17 |     const p = window.currentUserProfile;
     18 |     if (!p || !p.uid || !p.vipExpiresAt) return;
     19 | 
     20 |     const rank = String(p.rank || "").toLowerCase();
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **20**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     18 |     if (!p || !p.uid || !p.vipExpiresAt) return;
     19 | 
>>   20 |     const rank = String(p.rank || "").toLowerCase();
     21 |     if (!rank.startsWith("vip_")) return;
     22 | 
     23 |     if (Date.now() > Number(p.vipExpiresAt)) {
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **24**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     22 | 
     23 |     if (Date.now() > Number(p.vipExpiresAt)) {
>>   24 |       firebase.database().ref(`profiles/${p.uid}`).update({
     25 |         rank: "member",
     26 |         vipExpiresAt: null
     27 |       });
```

#### [4] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **31**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
     29 |   }
     30 | 
>>   31 |   setInterval(checkVipExpiration, 30000);
     32 | 
     33 |   window.VipTimerModule = {
     34 |     formatTimeLeft,
```

### ملف: `modules/13-shop-inventory.js` (78 سطر | 7 نتيجة)

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **27**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     25 | 
     26 |         if (item.type === "vip") {
>>   27 |             await db.ref(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - item.price);
     28 |             await VipTimerModule.grantTimedVip(currentUser.uid, currentUser.name, "vip_royal", item.days);
     29 |             return `تم تفعيل باقة VIP ملكي لمدة ${item.days} أيام بنجاح!`;
     30 |         }
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **32**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     30 |         }
     31 | 
>>   32 |         await db.ref(`profiles/${currentUser.uid}`).update({
     33 |             coins: currentUser.coins - item.price,
     34 |             [`inventory/${item.id}`]: true,
     35 |             [`equipped_${item.type}`]: item.id
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **43**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     41 |         const currentEquipped = currentUser[`equipped_${type}`];
     42 |         const nextVal = currentEquipped === itemId ? null : itemId;
>>   43 |         await db.ref(`profiles/${currentUser.uid}/equipped_${type}`).set(nextVal);
     44 |     },
     45 | 
     46 |     async convertGoldToRuby(rubyAmount = 10) {
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **49**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     47 |         const goldCost = rubyAmount * 100;
     48 |         if ((currentUser.coins || 0) < goldCost) throw new Error(`تحتاج إلى ${goldCost} عملة ذهبية لتحويلها إلى ${rubyAmount} روبي.`);
>>   49 |         await db.ref(`profiles/${currentUser.uid}`).update({
     50 |             coins: currentUser.coins - goldCost,
     51 |             rubies: (currentUser.rubies || 0) + rubyAmount
     52 |         });
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **61**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     59 |         if ((currentUser.coins || 0) < gift.price) throw new Error("رصيد الذهب لا يكفي لإرسال هذه الهدية!");
     60 | 
>>   61 |         await db.ref(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - gift.price);
     62 |         await db.ref(`profiles/${targetUid}/received_gifts`).push({
     63 |             giftId: gift.id,
     64 |             name: gift.name,
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **62**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     60 | 
     61 |         await db.ref(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - gift.price);
>>   62 |         await db.ref(`profiles/${targetUid}/received_gifts`).push({
     63 |             giftId: gift.id,
     64 |             name: gift.name,
     65 |             icon: gift.icon,
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **70**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     68 |         });
     69 | 
>>   70 |         db.ref(`rooms/${currentRoom}/messages`).push({
     71 |             uid: "system",
     72 |             name: "نظام الهدايا 🎁",
     73 |             rank: "founder",
```

### ملف: `modules/14-games-envelopes.js` (177 سطر | 13 نتيجة)

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **31**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     29 | 
     30 |     openGamesHubModal() {
>>   31 |         document.getElementById("games-hub-modal").classList.remove("hidden");
     32 |     },
     33 | 
     34 |     async spinWheelAnimated() {
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **50**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     48 | 
     49 |         setTimeout(async () => {
>>   50 |             await db.ref(`profiles/${currentUser.uid}`).update({
     51 |                 coins: firebase.database.ServerValue.increment(prize.coins),
     52 |                 rubies: firebase.database.ServerValue.increment(prize.rubies),
     53 |                 xp: firebase.database.ServerValue.increment(prize.xp),
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **70**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     68 |         if ((currentUser.coins || 0) < totalCoins) return alert("رصيدك من الذهب لا يكفي!");
     69 | 
>>   70 |         await db.ref(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - totalCoins);
     71 |         const envRef = db.ref(`rooms/${currentRoom}/envelopes`).push();
     72 |         await envRef.set({
     73 |             senderUid: currentUser.uid,
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **71**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     69 | 
     70 |         await db.ref(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - totalCoins);
>>   71 |         const envRef = db.ref(`rooms/${currentRoom}/envelopes`).push();
     72 |         await envRef.set({
     73 |             senderUid: currentUser.uid,
     74 |             senderName: currentUser.name,
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **72**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     70 |         await db.ref(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - totalCoins);
     71 |         const envRef = db.ref(`rooms/${currentRoom}/envelopes`).push();
>>   72 |         await envRef.set({
     73 |             senderUid: currentUser.uid,
     74 |             senderName: currentUser.name,
     75 |             totalCoins: totalCoins,
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **84**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     82 |         });
     83 | 
>>   84 |         db.ref(`rooms/${currentRoom}/messages`).push({
     85 |             uid: "system",
     86 |             name: "الظروف الحمراء 🧧",
     87 |             rank: "founder",
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **116**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    114 | 
    115 |         if (wonAmount > 0) {
>>  116 |             await db.ref(`profiles/${currentUser.uid}/coins`).set(firebase.database.ServerValue.increment(wonAmount));
    117 |             VoiceMicsModule.playTone("pm");
    118 |             alert(`🧧 مبروك! حصلت على ${wonAmount} عملة ذهبية من الظرف الأحمر!`);
    119 |         } else {
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **126**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    124 |     async startRoomTriviaQuiz() {
    125 |         const item = this.triviaBank[Math.floor(Math.random() * this.triviaBank.length)];
>>  126 |         await db.ref(`rooms/${currentRoom}/active_quiz`).set({
    127 |             question: item.q,
    128 |             answer: item.a,
    129 |             startedBy: currentUser.name,
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **133**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    131 |             timestamp: firebase.database.ServerValue.TIMESTAMP
    132 |         });
>>  133 |         db.ref(`rooms/${currentRoom}/messages`).push({
    134 |             uid: "system",
    135 |             name: "مسابقة الغرفة 🏆",
    136 |             rank: "smart_admin",
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **150**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    148 | 
    149 |         if (messageText.trim().includes(quiz.answer)) {
>>  150 |             await quizRef.update({ solved: true, winnerName: currentUser.name });
    151 |             await db.ref(`profiles/${currentUser.uid}`).update({
    152 |                 coins: firebase.database.ServerValue.increment(150),
    153 |                 xp: firebase.database.ServerValue.increment(50)
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **151**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    149 |         if (messageText.trim().includes(quiz.answer)) {
    150 |             await quizRef.update({ solved: true, winnerName: currentUser.name });
>>  151 |             await db.ref(`profiles/${currentUser.uid}`).update({
    152 |                 coins: firebase.database.ServerValue.increment(150),
    153 |                 xp: firebase.database.ServerValue.increment(50)
    154 |             });
```

#### [12] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **155**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    153 |                 xp: firebase.database.ServerValue.increment(50)
    154 |             });
>>  155 |             db.ref(`rooms/${roomId}/messages`).push({
    156 |                 uid: "system",
    157 |                 name: "مسابقة الغرفة 🏆",
    158 |                 rank: "smart_admin",
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **168**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    166 |         const num = Math.floor(Math.random() * 6) + 1;
    167 |         const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
>>  168 |         db.ref(`rooms/${currentRoom}/messages`).push({
    169 |             uid: "system",
    170 |             name: "نرد الحظ 🎲",
    171 |             rank: "smart_admin",
```

### ملف: `modules/15-welcome-bots.js` (88 سطر | 3 نتيجة)

#### [1] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **27**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
     25 | 
     26 |     syncSettingsFromDB() {
>>   27 |         db.ref("system/bots_config").on("value", (snap) => {
     28 |             const cfg = snap.val();
     29 |             if (cfg) {
     30 |                 this.enabled = cfg.enabled !== false;
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **55**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     53 |             .replace("{room}", roomTitle);
     54 | 
>>   55 |         db.ref(`rooms/${roomId}/messages`).push({
     56 |             uid: bot.uid,
     57 |             name: bot.name,
     58 |             rank: "smart_admin",
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **76**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     74 |             ];
     75 |             setTimeout(() => {
>>   76 |                 db.ref(`rooms/${roomId}/messages`).push({
     77 |                     uid: mentionedBot.uid,
     78 |                     name: mentionedBot.name,
     79 |                     rank: "smart_admin",
```

### ملف: `modules/16-acp-archive-logs.js` (194 سطر | 19 نتيجة)

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **14**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     12 | 
     13 |     logConversation(type, senderUid, senderName, target, text) {
>>   14 |         db.ref("admin_logs").push({
     15 |             type: type,
     16 |             senderUid: senderUid,
     17 |             senderName: senderName,
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **31**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     29 |         let deleted = 0;
     30 |         snap.forEach(c => { updates[c.key] = null; deleted++; });
>>   31 |         await db.ref("admin_logs").update(updates);
     32 |         return deleted;
     33 |     },
     34 | 
```

#### [3] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **36**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     34 | 
     35 |     async clearRoomMessages(roomId) {
>>   36 |         if (getRankObj(currentUser.rank).level < 8) return alert("هذه الصلاحية للمشرفين فأعلى.");
     37 |         if (!confirm("هل أنت متأكد من مسح جميع رسائل هذه الغرفة؟")) return;
     38 |         await db.ref(`rooms/${roomId}/messages`).remove();
     39 |         db.ref(`rooms/${roomId}/messages`).push({
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **38**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     36 |         if (getRankObj(currentUser.rank).level < 8) return alert("هذه الصلاحية للمشرفين فأعلى.");
     37 |         if (!confirm("هل أنت متأكد من مسح جميع رسائل هذه الغرفة؟")) return;
>>   38 |         await db.ref(`rooms/${roomId}/messages`).remove();
     39 |         db.ref(`rooms/${roomId}/messages`).push({
     40 |             uid: "system",
     41 |             name: "النظام 🛡️",
```

<!-- PAGE 9 -->
### صفحة 9


#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **39**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     37 |         if (!confirm("هل أنت متأكد من مسح جميع رسائل هذه الغرفة؟")) return;
     38 |         await db.ref(`rooms/${roomId}/messages`).remove();
>>   39 |         db.ref(`rooms/${roomId}/messages`).push({
     40 |             uid: "system",
     41 |             name: "النظام 🛡️",
     42 |             rank: "founder",
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **50**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     48 |     async sendGlobalBroadcast(messageText) {
     49 |         if (!messageText.trim()) return;
>>   50 |         await db.ref("system/broadcast").set({
     51 |             text: messageText.trim(),
     52 |             sender: currentUser.name,
     53 |             timestamp: firebase.database.ServerValue.TIMESTAMP
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **60**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     58 |     async banUserDevice(targetUid, deviceFp, reason = "مخالفة القوانين") {
     59 |         if (deviceFp) {
>>   60 |             await db.ref(`banned_devices/${deviceFp}`).set({
     61 |                 uid: targetUid,
     62 |                 reason: reason,
     63 |                 bannedBy: currentUser.name,
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **67**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     65 |             });
     66 |         }
>>   67 |         await db.ref(`online_users/${targetUid}`).remove();
     68 |         alert("تم حظر الجهاز وطرد العضو من الشات نهائياً!");
     69 |     },
     70 | 
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **72**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     70 | 
     71 |     async rechargeUserBalance(targetUid, addCoins, addRubies) {
>>   72 |         await db.ref(`profiles/${targetUid}`).update({
     73 |             coins: firebase.database.ServerValue.increment(Number(addCoins) || 0),
     74 |             rubies: firebase.database.ServerValue.increment(Number(addRubies) || 0)
     75 |         });
```

#### [10] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **110**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    108 |         if (!box) return;
    109 |         const snap = await db.ref("profiles").limitToLast(40).once("value");
>>  110 |         box.innerHTML = "";
    111 |         snap.forEach(c => {
    112 |             const u = c.val();
    113 |             const rObj = getRankObj(u.rank);
```

#### [11] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **113**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    111 |         snap.forEach(c => {
    112 |             const u = c.val();
>>  113 |             const rObj = getRankObj(u.rank);
    114 |             box.innerHTML += `
    115 |                 <div class="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
    116 |                     <div>
```

#### [12] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **132**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    130 |         const box = document.getElementById("acp-rooms-list");
    131 |         if (!box) return;
>>  132 |         box.innerHTML = RoomsChatModule.defaultRooms.map(r => `
    133 |             <div class="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
    134 |                 <div>
    135 |                     <div class="font-bold text-white">${escapeHTML(r.name)}</div>
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **150**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    148 |         const id = "room_" + Date.now();
    149 |         const newRoom = { id, name, category, minLevel };
>>  150 |         await db.ref(`system/custom_rooms/${id}`).set(newRoom);
    151 |         RoomsChatModule.defaultRooms.push(newRoom);
    152 |         renderRoomsSidebar();
    153 |         this.loadAcpRoomsManager();
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **151**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    149 |         const newRoom = { id, name, category, minLevel };
    150 |         await db.ref(`system/custom_rooms/${id}`).set(newRoom);
>>  151 |         RoomsChatModule.defaultRooms.push(newRoom);
    152 |         renderRoomsSidebar();
    153 |         this.loadAcpRoomsManager();
    154 |         document.getElementById("acp-new-room-name").value = "";
```

#### [15] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **162**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    160 |         document.getElementById("acp-bots-template").value = WelcomeBotsModule.customWelcomeTemplate;
    161 |         const grid = document.getElementById("acp-bots-grid");
>>  162 |         grid.innerHTML = WelcomeBotsModule.bots.map(b => `
    163 |             <div class="p-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2 text-xs">
    164 |                 <img src="${b.avatar}" class="w-7 h-7 rounded-full bg-slate-800">
    165 |                 <span class="font-bold text-pink-300 truncate">${b.name}</span>
```

#### [16] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **173**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    171 |         const enabled = document.getElementById("acp-bots-enabled").checked;
    172 |         const welcomeTemplate = document.getElementById("acp-bots-template").value.trim();
>>  173 |         await db.ref("system/bots_config").set({ enabled, welcomeTemplate });
    174 |         alert("تم حفظ إعدادات البوتات الذكية الـ 10 بنجاح!");
    175 |     },
    176 | 
```

#### [17] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **181**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    179 |         if (!box) return;
    180 |         const snap = await db.ref("admin_reports").limitToLast(30).once("value");
>>  181 |         box.innerHTML = snap.exists() ? "" : `<div class="text-xs text-slate-500 text-center py-6">لا توجد بلاغات حالياً.</div>`;
    182 |         snap.forEach(c => {
    183 |             const r = c.val();
    184 |             box.innerHTML = `
```

#### [18] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **184**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    182 |         snap.forEach(c => {
    183 |             const r = c.val();
>>  184 |             box.innerHTML = `
    185 |                 <div class="p-2.5 bg-slate-900 border border-amber-500/30 rounded-xl text-xs flex justify-between items-center">
    186 |                     <div>
    187 |                         <div><b class="text-amber-400">${escapeHTML(r.reporterName)}</b> بلّغ عن <b class="text-rose-400">${escapeHTML(r.targetName)}</b></div>
```

#### [19] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **190**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    188 |                         <div class="text-slate-400 text-[11px]">الرسالة: "${escapeHTML(r.snippet)}"</div>
    189 |                     </div>
>>  190 |                     <button onclick="db.ref('admin_reports/${c.key}').remove().then(()=>AcpArchiveModule.loadAcpReportsList())" class="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">إغلاق</button>
    191 |                 </div>` + box.innerHTML;
    192 |         });
    193 |     }
```

### ملف: `modules/17-advanced-profile-engine.js` (216 سطر | 18 نتيجة)
- **الدوال المكتشفة:** `cleanText`, `len`, `warningsCount`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **46**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     44 | 
     45 |     canUploadAsset(profile, newFileSizeBytes) {
>>   46 |         const limitMB = this.getQuotaLimitMB(profile.rank);
     47 |         if (limitMB >= 999999) return { allowed: true, usedMB: 0, limitMB: "∞" };
     48 |         const usedMB = this.calculateUsedStorageMB(profile);
     49 |         const addedMB = newFileSizeBytes / (1024 * 1024);
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **73**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     71 |         data.totalMsgs = (data.totalMsgs || 0) + 1;
     72 |         data.totalChars = (data.totalChars || 0) + len;
>>   73 |         await ref.set(data);
     74 |     },
     75 | 
     76 |     // تصنيف مستوى الكتابة (قليل / متوسط / عالي)
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **110**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    108 |             const overlapRatio = commonHours.length / Math.max(Math.min(hoursA.length, hoursB.length), 1);
    109 |             timeScore = Math.min(40, Math.round(10 + overlapRatio * 30));
>>  110 |             details.push(`⏰ التزامن الزمني: ${commonHours.length} ساعات دخول مشتركة (+${timeScore}%)`);
    111 |         } else {
    112 |             details.push(`⏰ التزامن الزمني: بيانات الدخول قيد التجميع (+${timeScore}%)`);
    113 |         }
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **112**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    110 |             details.push(`⏰ التزامن الزمني: ${commonHours.length} ساعات دخول مشتركة (+${timeScore}%)`);
    111 |         } else {
>>  112 |             details.push(`⏰ التزامن الزمني: بيانات الدخول قيد التجميع (+${timeScore}%)`);
    113 |         }
    114 | 
    115 |         // ب) تطابق مستوى وكثافة الكتابة (35 نقطة)
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **121**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    119 |         if (levelA.level === levelB.level) {
    120 |             writingScore = 35;
>>  121 |             details.push(`✍️ تطابق أسلوب الكتابة: كلاكما (${levelA.label}) (+35%)`);
    122 |         } else if (
    123 |             (levelA.level === "medium" && levelB.level !== "medium") ||
    124 |             (levelB.level === "medium" && levelA.level !== "medium")
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **127**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    125 |         ) {
    126 |             writingScore = 24;
>>  127 |             details.push(`✍️ تقارب أسلوب الكتابة: (${levelA.label}) مع (${levelB.label}) (+24%)`);
    128 |         } else {
    129 |             writingScore = 12;
    130 |             details.push(`✍️ تباين أسلوب الكتابة: (${levelA.label}) مقابل (${levelB.label}) (+12%)`);
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **130**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    128 |         } else {
    129 |             writingScore = 12;
>>  130 |             details.push(`✍️ تباين أسلوب الكتابة: (${levelA.label}) مقابل (${levelB.label}) (+12%)`);
    131 |         }
    132 | 
    133 |         // ج) حسن السلوك المشترك والتنبيهات الإدارية (25 نقطة)
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **138**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    136 |         const behaviorScore = Math.max(0, 25 - penalty);
    137 |         if (warningsCount === 0) {
>>  138 |             details.push(`🛡️ سجل السلوك المشترك: سجل نظيف تماماً للطرفين (+25%)`);
    139 |         } else {
    140 |             details.push(`⚠️ تنبيهات السلوك: وجود ${warningsCount} تنبيه إداري خفّض التوافق (-${penalty}%)`);
    141 |         }
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **140**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    138 |             details.push(`🛡️ سجل السلوك المشترك: سجل نظيف تماماً للطرفين (+25%)`);
    139 |         } else {
>>  140 |             details.push(`⚠️ تنبيهات السلوك: وجود ${warningsCount} تنبيه إداري خفّض التوافق (-${penalty}%)`);
    141 |         }
    142 | 
    143 |         const totalScore = Math.min(100, Math.max(5, timeScore + writingScore + behaviorScore));
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **155**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    153 |         if (targetUid === currentUser.uid) throw new Error("لا يمكنك تحدي نفسك!");
    154 | 
>>  155 |         const duelRef = db.ref(`duels/${targetUid}`).push();
    156 |         await duelRef.set({
    157 |             id: duelRef.key,
    158 |             fromUid: currentUser.uid,
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **156**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    154 | 
    155 |         const duelRef = db.ref(`duels/${targetUid}`).push();
>>  156 |         await duelRef.set({
    157 |             id: duelRef.key,
    158 |             fromUid: currentUser.uid,
    159 |             fromName: currentUser.name,
```

#### [12] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **178**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    176 |         if (targetProf.sarahaLocked) throw new Error("هذا العضو قام بقفل صندوق الصراحة حالياً.");
    177 | 
>>  178 |         const msgRef = db.ref(`saraha/${targetUid}`).push();
    179 |         await msgRef.set({
    180 |             id: msgRef.key,
    181 |             text: cleanText,
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **179**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    177 | 
    178 |         const msgRef = db.ref(`saraha/${targetUid}`).push();
>>  179 |         await msgRef.set({
    180 |             id: msgRef.key,
    181 |             text: cleanText,
    182 |             senderUid: currentUser.uid, // محفوظ رقابياً للمؤسس فقط
```

#### [14] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **183**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    181 |             text: cleanText,
    182 |             senderUid: currentUser.uid, // محفوظ رقابياً للمؤسس فقط
>>  183 |             senderHint: `رتبة: ${RanksRegistry.getRank(currentUser.rank)?.name || "عضو"}`,
    184 |             isPublic: false,
    185 |             reply: "",
    186 |             timestamp: firebase.database.ServerValue.TIMESTAMP
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **192**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    190 |     async replyToSaraha(msgId, replyText) {
    191 |         if (!currentUser) return;
>>  192 |         await db.ref(`saraha/${currentUser.uid}/${msgId}`).update({
    193 |             reply: replyText.trim(),
    194 |             isPublic: true,
    195 |             repliedAt: firebase.database.ServerValue.TIMESTAMP
```

#### [16] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **201**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    199 |     async toggleSarahaLock(locked) {
    200 |         if (!currentUser) return;
>>  201 |         await db.ref(`profiles/${currentUser.uid}`).update({ sarahaLocked: !!locked });
    202 |         currentUser.sarahaLocked = !!locked;
    203 |     },
    204 | 
```

#### [17] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **208**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    206 |     async recordProfileVisit(targetUid) {
    207 |         if (!currentUser || currentUser.uid === targetUid) return;
>>  208 |         await db.ref(`profile_visits/${targetUid}/${currentUser.uid}`).set({
    209 |             uid: currentUser.uid,
    210 |             name: currentUser.name,
    211 |             avatarUrl: currentUser.avatarUrl || "",
```

#### [18] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **212**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    210 |             name: currentUser.name,
    211 |             avatarUrl: currentUser.avatarUrl || "",
>>  212 |             rank: currentUser.rank,
    213 |             timestamp: firebase.database.ServerValue.TIMESTAMP
    214 |         });
    215 |     }
```

### ملف: `modules/18-ui-organizer.js` (360 سطر | 9 نتيجة)
- **الدوال المكتشفة:** `apply`, `clearInputSoon`, `fixChatInputBarAndClear`

#### [1] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **22**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     20 |         if (!loginScreen) return;
     21 | 
>>   22 |         loginScreen.innerHTML = `
     23 |             <div style="width:100%;display:flex;flex-direction:column;align-items:center;">
     24 |                 <div class="cc-landing-header">
     25 |                     <h2 style="margin:0 0 6px;font-size:24px;font-weight:800;">💎 شات النخبة VIP</h2>
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **85**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     83 | 
     84 |     switchTab(tab, btn) {
>>   85 |         document.querySelectorAll(".cc-auth-tab").forEach(b => b.classList.remove("active"));
     86 |         if (btn) btn.classList.add("active");
     87 |         ["login", "guest", "register"].forEach(t => {
     88 |             const el = document.getElementById(`form-${t}`);
```

#### [3] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **94**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
     92 | 
     93 |     fixChatColumnsRTL() {
>>   94 |         const checkReady = setInterval(() => {
     95 |             const centerChat = document.getElementById("center-chat");
     96 |             const usersList = document.getElementById("online-users-list");
     97 |             if (!centerChat || !usersList) return;
```

#### [4] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **149**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    147 |         const bar = document.createElement("div");
    148 |         bar.id = "cc-top-circles-bar";
>>  149 |         bar.innerHTML = `<span style="font-size:11px;font-weight:800;color:var(--cc-muted);white-space:nowrap;">👑 النخبة والأثرياء:</span>`;
    150 |         centerChat.prepend(bar);
    151 | 
    152 |         if (typeof db === "undefined") return;
```

#### [5] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **161**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    159 | 
    160 |         topUsers.forEach(u => {
>>  161 |             const isVip = ["founder", "owner", "co_owner", "super_admin", "admin", "vip_diamond", "vip_gold"].includes(u.rank);
    162 |             const item = document.createElement("div");
    163 |             item.className = "cc-circle-badge-item";
    164 |             item.onclick = () => { if (typeof openProfileModal === "function") openProfileModal(u.uid); };
```

#### [6] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **165**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    163 |             item.className = "cc-circle-badge-item";
    164 |             item.onclick = () => { if (typeof openProfileModal === "function") openProfileModal(u.uid); };
>>  165 |             item.innerHTML = `
    166 |                 <div class="cc-circle-ring ${isVip ? 'vip' : 'rich'}">
    167 |                     <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}">
    168 |                     <span class="cc-circle-tag">${isVip ? 'VIP' : '🪙 ' + (u.coins || 0)}</span>
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **177**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    175 | 
    176 |     injectSingleBottomDock() {
>>  177 |         document.querySelectorAll("#cc-bottom-dock").forEach(el => el.remove());
    178 |         const dock = document.createElement("div");
    179 |         dock.id = "cc-bottom-dock";
    180 |         dock.innerHTML = `
```

#### [8] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **180**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    178 |         const dock = document.createElement("div");
    179 |         dock.id = "cc-bottom-dock";
>>  180 |         dock.innerHTML = `
    181 |             <button class="cc-dock-btn" onclick="document.getElementById('cc-right-users-col')?.classList.toggle('collapsed')"><span>👥</span><span>المتصلون</span></button>
    182 |             <button class="cc-dock-btn" onclick="UIOrganizerModule.showCenterSection('chat')"><span>💬</span><span>الشات</span></button>
    183 |             <button class="cc-dock-btn" onclick="if(typeof CodyModalsSuite!=='undefined') CodyModalsSuite.openRoomsBrowser()"><span>🏠</span><span>الغرف</span></button>
```

<!-- PAGE 10 -->
### صفحة 10


#### [9] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **358**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    356 |   }
    357 | 
>>  358 |   setInterval(fixChatInputBarAndClear, 600);
    359 |   window.addEventListener("resize", fixChatInputBarAndClear);
    360 | })();
```

### ملف: `modules/19-cody-modals-suite.js` (665 سطر | 34 نتيجة)
- **الدوال المكتشفة:** `ccSafeEscapeHtml`, `next`, `nextCoins`

#### [1] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **35**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     33 |         overlay.style.cssText = "display:none;position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(4px);z-index:2000;align-items:center;justify-content:center;padding:14px;";
     34 |         overlay.onclick = (e) => { if (e.target === overlay) this.close(); };
>>   35 |         overlay.innerHTML = `
     36 |             <div style="background:var(--cc-panel-bg,#fff);color:var(--cc-text,#1e293b);width:100%;max-width:640px;max-height:88vh;border-radius:18px;border:1px solid var(--cc-border,#dce3ec);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.25);">
     37 |                 <div style="padding:14px 18px;background:var(--cc-header-bg,#546e86);color:#fff;display:flex;align-items:center;justify-content:space-between;">
     38 |                     <div id="cc-modal-title" style="font-weight:800;font-size:15px;">نافذة</div>
```

#### [2] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **49**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     47 |     open(title, html) {
     48 |         this.injectModalShell();
>>   49 |         document.getElementById("cc-modal-title").innerHTML = title;
     50 |         document.getElementById("cc-modal-body").innerHTML = html;
     51 |         document.getElementById("cc-universal-modal").style.display = "flex";
     52 |     },
```

#### [3] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **50**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     48 |         this.injectModalShell();
     49 |         document.getElementById("cc-modal-title").innerHTML = title;
>>   50 |         document.getElementById("cc-modal-body").innerHTML = html;
     51 |         document.getElementById("cc-universal-modal").style.display = "flex";
     52 |     },
     53 | 
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **62**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     60 |     toggleProfileDropdown() {
     61 |         let drop = document.getElementById("cc-profile-dropdown");
>>   62 |         if (drop) { drop.remove(); return; }
     63 | 
     64 |         const u = typeof currentUser !== "undefined" && currentUser ? currentUser : { name: "عضو", rank: "member", coins: 0, rubies: 0 };
     65 |         drop = document.createElement("div");
```

#### [5] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **68**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     66 |         drop.id = "cc-profile-dropdown";
     67 |         drop.style.cssText = "position:fixed;bottom:54px;left:12px;width:265px;background:var(--cc-panel-bg,#fff);color:var(--cc-text,#1e293b);border:1px solid var(--cc-border,#dce3ec);border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.2);z-index:1900;padding:12px;display:grid;gap:6px;";
>>   68 |         drop.innerHTML = `
     69 |             <div style="display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--cc-border,#dce3ec);">
     70 |                 <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;">
     71 |                 <div>
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **86**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     84 | 
     85 |     closeDrop() {
>>   86 |         document.getElementById("cc-profile-dropdown")?.remove();
     87 |     },
     88 | 
     89 |     // البروفايل الموسّع بـ 7 تابات حصرية
```

#### [7] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **97**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     95 |         const u = snap.val() || { uid: targetUid, name: "عضو", rank: "member", coins: 0, rubies: 0, xp: 0 };
     96 |         const isMe = typeof currentUser !== "undefined" && currentUser && currentUser.uid === targetUid;
>>   97 |         const maxStorage = this.RANK_STORAGE_MB[u.rank || "member"] || 25;
     98 |         const usedStorage = Number(u.usedStorageMb || 1.2).toFixed(1);
     99 | 
    100 |         const grad = u.triGradient || ["#3b99d8", "#8b5cf6", "#ec4899"];
```

#### [8] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **217**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    215 |                     <div>
    216 |                         <div style="${nameStyle}">${ccSafeEscapeHtml(u.name)}</div>
>>  217 |                         <div style="font-size:12px;color:#64748b;">الرتبة: <b>${u.rank || "عضو"}</b></div>
    218 |                     </div>
    219 |                 </div>
    220 | 
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **236**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    234 |         if (!currentUser || isNaN(stake) || stake < 10) return alert("الحد الأدنى للرهان 10 ذهب.");
    235 |         if ((currentUser.coins || 0) < stake) return alert("رصيدك من الذهب لا يكفي.");
>>  236 |         await db.ref(`duels/${targetUid}`).push({
    237 |             fromUid: currentUser.uid,
    238 |             fromName: currentUser.name,
    239 |             amount: stake,
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **248**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    246 |         const text = document.getElementById("cc-sarahah-msg")?.value.trim();
    247 |         if (!text) return alert("اكتب رسالتك أولاً.");
>>  248 |         await db.ref(`sarahah/${targetUid}`).push({
    249 |             text,
    250 |             timestamp: firebase.database.ServerValue.TIMESTAMP
    251 |         });
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **261**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    259 |         const c2 = document.getElementById("tri-c2")?.value || "#8b5cf6";
    260 |         const c3 = document.getElementById("tri-c3")?.value || "#ec4899";
>>  261 |         await db.ref(`profiles/${currentUser.uid}`).update({ triGradient: [c1, c2, c3] });
    262 |         currentUser.triGradient = [c1, c2, c3];
    263 |         alert("🎨 تم حفظ التدرج الثلاثي لاسمك وإطارك!");
    264 |         this.openExtendedProfile(currentUser.uid, "about");
```

#### [12] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **269**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    267 |     async sendQuickGift(targetUid, targetName, giftLabel, price) {
    268 |         if (!currentUser || (currentUser.coins || 0) < price) return alert("رصيدك الذهبي لا يكفي.");
>>  269 |         await db.ref(`profiles/${currentUser.uid}`).update({ coins: currentUser.coins - price });
    270 |         currentUser.coins -= price;
    271 |         alert(`🎁 أرسلت ${giftLabel} إلى ${targetName}!`);
    272 |     },
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **336**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    334 |         const name = document.getElementById("cc-new-room-name")?.value.trim();
    335 |         if (!name) return alert("اكتب اسم الغرفة أولاً.");
>>  336 |         const ref = db.ref("rooms_meta").push();
    337 |         await ref.set({ name: "💬 " + name, desc: "غرفة أنشأها " + (currentUser?.name || "عضو"), createdAt: Date.now() });
    338 |         this.openRoomsBrowser();
    339 |     },
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **337**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    335 |         if (!name) return alert("اكتب اسم الغرفة أولاً.");
    336 |         const ref = db.ref("rooms_meta").push();
>>  337 |         await ref.set({ name: "💬 " + name, desc: "غرفة أنشأها " + (currentUser?.name || "عضو"), createdAt: Date.now() });
    338 |         this.openRoomsBrowser();
    339 |     },
    340 | 
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **382**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    380 |         }
    381 |         const next = (currentUser.coins || 0) + 150;
>>  382 |         await db.ref(`profiles/${currentUser.uid}`).update({ coins: next });
    383 |         currentUser.coins = next;
    384 |         localStorage.setItem("cc_daily_" + currentUser.uid, today);
    385 |         alert("🎉 تم إضافة +150 ذهب إلى محفظتك!");
```

#### [16] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **394**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    392 |         const nextRubies = currentUser.rubies - amt;
    393 |         const nextCoins = (currentUser.coins || 0) + (amt * 100);
>>  394 |         await db.ref(`profiles/${currentUser.uid}`).update({ rubies: nextRubies, coins: nextCoins });
    395 |         currentUser.rubies = nextRubies;
    396 |         currentUser.coins = nextCoins;
    397 |         alert(`✅ تم تحويل ${amt} روبي إلى ${amt * 100} ذهب!`);
```

#### [17] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **426**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    424 |         if (!currentUser || (currentUser.coins || 0) < price) return alert("رصيدك من الذهب لا يكفي.");
    425 |         const updates = { coins: currentUser.coins - price };
>>  426 |         if (type === "rank") updates.rank = val;
    427 |         await db.ref(`profiles/${currentUser.uid}`).update(updates);
    428 |         Object.assign(currentUser, updates);
    429 |         alert(`🎉 مبروك! تم شراء (${name}) بنجاح!`);
```

#### [18] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **427**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    425 |         const updates = { coins: currentUser.coins - price };
    426 |         if (type === "rank") updates.rank = val;
>>  427 |         await db.ref(`profiles/${currentUser.uid}`).update(updates);
    428 |         Object.assign(currentUser, updates);
    429 |         alert(`🎉 مبروك! تم شراء (${name}) بنجاح!`);
    430 |         this.openFullStore();
```

#### [19] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **453**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    451 |         if ((currentUser.coins || 0) < totalCoins) return alert("رصيدك لا يكفي.");
    452 |         const roomId = typeof currentRoom !== "undefined" ? currentRoom : "general";
>>  453 |         await db.ref(`profiles/${currentUser.uid}`).update({ coins: currentUser.coins - totalCoins });
    454 |         currentUser.coins -= totalCoins;
    455 |         await db.ref(`rooms/${roomId}/messages`).push({
    456 |             uid: currentUser.uid,
```

#### [20] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **455**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    453 |         await db.ref(`profiles/${currentUser.uid}`).update({ coins: currentUser.coins - totalCoins });
    454 |         currentUser.coins -= totalCoins;
>>  455 |         await db.ref(`rooms/${roomId}/messages`).push({
    456 |             uid: currentUser.uid,
    457 |             name: currentUser.name,
    458 |             text: `🧧 أسقط ظرفاً أحمر بقيمة ${totalCoins} ذهب (${shares} حصص): "${ccSafeEscapeHtml(note)}"`,
```

#### [21] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **505**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    503 |             if (currentUser) {
    504 |                 const next = (currentUser.coins || 0) + prize;
>>  505 |                 await db.ref(`profiles/${currentUser.uid}`).update({ coins: next });
    506 |                 currentUser.coins = next;
    507 |             }
    508 |             alert(`🎉 مبروك! ربحت ${prize} ذهب!`);
```

#### [22] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **518**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    516 |         const win = n >= 5;
    517 |         const next = (currentUser.coins || 0) + (win ? bet : -bet);
>>  518 |         await db.ref(`profiles/${currentUser.uid}`).update({ coins: next });
    519 |         currentUser.coins = next;
    520 |         alert(`🎲 النتيجة: (${n}) — ${win ? `ربحت +${bet} ذهب!` : `خسرت ${bet} ذهب.`}`);
    521 |     },
```

#### [23] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **528**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    526 |             if (currentUser) {
    527 |                 const next = (currentUser.coins || 0) + 50;
>>  528 |                 await db.ref(`profiles/${currentUser.uid}`).update({ coins: next });
    529 |                 currentUser.coins = next;
    530 |             }
    531 |             alert("🎉 إجابة صحيحة (الحفرة)! +50 ذهب");
```

#### [24] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **542**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    540 |                 <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--cc-border,#dce3ec);border-radius:10px;">
    541 |                     <span>🙈 إخفاء رصيد الذهب من لوحة الشرف</span>
>>  542 |                     <input type="checkbox" ${u.hideCoins ? "checked" : ""} onchange="db.ref('profiles/'+currentUser.uid).update({hideCoins:this.checked})">
    543 |                 </label>
    544 |                 <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--cc-border,#dce3ec);border-radius:10px;">
    545 |                     <span>🔒 إغلاق الرسائل الخاصة من غير الأصدقاء</span>
```

#### [25] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **546**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    544 |                 <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--cc-border,#dce3ec);border-radius:10px;">
    545 |                     <span>🔒 إغلاق الرسائل الخاصة من غير الأصدقاء</span>
>>  546 |                     <input type="checkbox" ${u.pmFriendsOnly ? "checked" : ""} onchange="db.ref('profiles/'+currentUser.uid).update({pmFriendsOnly:this.checked})">
    547 |                 </label>
    548 |                 <button onclick="if(typeof handleLogout==='function') handleLogout(); else auth.signOut().then(()=>location.reload());" style="padding:10px;border-radius:10px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">🚪 تسجيل الخروج</button>
    549 |             </div>
```

#### [26] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **558**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    556 |     const dock = document.getElementById("cc-bottom-dock");
    557 |     if (dock) {
>>  558 |         dock.innerHTML = `
    559 |             <button class="cc-dock-btn" onclick="document.getElementById('cc-right-users-col')?.classList.toggle('collapsed')"><span>👥</span><span>المتصلون</span></button>
    560 |             <button class="cc-dock-btn" onclick="UIOrganizerModule.showCenterSection('chat')"><span>💬</span><span>الشات</span></button>
    561 |             <button class="cc-dock-btn" onclick="CodyModalsSuite.openRoomsBrowser()"><span>🏠</span><span>الغرف</span></button>
```

#### [27] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **596**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    594 | Object.assign(CodyModalsSuite, {
    595 |     triggerFullscreenGiftAnimation(icon, senderName, receiverName, giftName) {
>>  596 |         document.getElementById("cc-gift-fullscreen-overlay")?.remove();
    597 |         const overlay = document.createElement("div");
    598 |         overlay.id = "cc-gift-fullscreen-overlay";
    599 |         overlay.innerHTML = `
```

#### [28] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **599**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    597 |         const overlay = document.createElement("div");
    598 |         overlay.id = "cc-gift-fullscreen-overlay";
>>  599 |         overlay.innerHTML = `
    600 |             <div class="cc-gift-hero-icon">${icon}</div>
    601 |             <div class="cc-gift-hero-banner">🎁 أرسل <b>${senderName}</b> هدية <b>${giftName}</b> إلى <b>${receiverName}</b>! ✨</div>
    602 |         `;
```

#### [29] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **604**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    602 |         `;
    603 |         document.body.appendChild(overlay);
>>  604 |         setTimeout(() => overlay.remove(), 3700);
    605 |     },
    606 | 
    607 |     async sendQuickGift(targetUid, targetName, giftLabel, price) {
```

#### [30] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **617**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    615 |         // 1. خصم الذهب من المُرسل
    616 |         const newCoins = currentUser.coins - price;
>>  617 |         await db.ref(`profiles/${currentUser.uid}`).update({ coins: newCoins });
    618 |         currentUser.coins = newCoins;
    619 | 
    620 |         // 2. إعلان الهدية على العام في الغرفة
```

#### [31] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **621**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    619 | 
    620 |         // 2. إعلان الهدية على العام في الغرفة
>>  621 |         await db.ref(`rooms/${roomId}/messages`).push({
    622 |             uid: currentUser.uid,
    623 |             name: currentUser.name,
    624 |             text: `🎁 أرسل ${currentUser.name} هدية (${giftLabel}) بقيمة ${price} 🪙 إلى ${targetName}!`,
```

#### [32] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **630**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    628 | 
    629 |         // 3. بث أنيميشن الهدية بملء الشاشة لكل المتواجدين في الغرفة
>>  630 |         await db.ref(`rooms/${roomId}/gift_broadcast`).set({
    631 |             id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    632 |             icon,
    633 |             giftName: cleanName,
```

#### [33] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **644**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    642 |     listenRoomGiftBroadcast() {
    643 |         let lastId = null;
>>  644 |         setInterval(() => {
    645 |             if (typeof db === "undefined") return;
    646 |             const roomId = typeof currentRoom !== "undefined" ? currentRoom : "general";
    647 |             if (this._boundGiftRoom === roomId) return;
```

#### [34] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **650**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    648 |             this._boundGiftRoom = roomId;
    649 | 
>>  650 |             db.ref(`rooms/${roomId}/gift_broadcast`).on("value", (snap) => {
    651 |                 const g = snap.val();
    652 |                 if (!g || !g.id || g.id === lastId) return;
    653 |                 // تجاهل الهدايا القديمة التي مر عليها أكثر من 8 ثوانٍ عند دخول الغرفة
```

### ملف: `modules/20-room-radio.js` (426 سطر | 19 نتيجة)
- **الدوال المكتشفة:** `attachRoomRadioListener`, `broadcastRadioState`, `canControlDj`, `createRadioBar`, `ensureAudioElement`, `getActiveRoomId`, `initRoomRadio`, `injectRadioStyles`, `openDjModal`, `toggleLocalAudio`, `updateRadioBarUI`

#### [1] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **179**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    177 |     const bar = document.createElement("div");
    178 |     bar.id = "cc-room-radio-bar";
>>  179 |     bar.innerHTML = `
    180 |       <div class="cc-radio-info">
    181 |         <div class="cc-radio-equalizer" id="cc-radio-eq">
    182 |           <span></span><span></span><span></span>
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **232**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    230 |     if (isLocalPlaying) {
    231 |       eqEl.classList.add("playing");
>>  232 |       toggleBtn.classList.remove("paused");
    233 |       toggleBtn.innerHTML = `<i class="fas fa-pause"></i> <span>إيقاف</span>`;
    234 |     } else {
    235 |       eqEl.classList.remove("playing");
```

#### [3] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **233**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    231 |       eqEl.classList.add("playing");
    232 |       toggleBtn.classList.remove("paused");
>>  233 |       toggleBtn.innerHTML = `<i class="fas fa-pause"></i> <span>إيقاف</span>`;
    234 |     } else {
    235 |       eqEl.classList.remove("playing");
    236 |       toggleBtn.classList.add("paused");
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **235**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    233 |       toggleBtn.innerHTML = `<i class="fas fa-pause"></i> <span>إيقاف</span>`;
    234 |     } else {
>>  235 |       eqEl.classList.remove("playing");
    236 |       toggleBtn.classList.add("paused");
    237 |       toggleBtn.innerHTML = `<i class="fas fa-play"></i> <span>استماع</span>`;
    238 |     }
```

#### [5] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **237**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    235 |       eqEl.classList.remove("playing");
    236 |       toggleBtn.classList.add("paused");
>>  237 |       toggleBtn.innerHTML = `<i class="fas fa-play"></i> <span>استماع</span>`;
    238 |     }
    239 |   }
    240 | 
```

#### [6] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **266**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    264 | 
    265 |   function canControlDj() {
>>  266 |     const profile = window.currentUserProfile || {};
    267 |     const rank = String(profile.rank || "").toLowerCase();
    268 |     const allowed = ["vip_silver", "vip_gold", "vip_royal", "vip_diamond", "mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"];
    269 |     return allowed.includes(rank) || !rank;
```

<!-- PAGE 11 -->
### صفحة 11


#### [7] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **267**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    265 |   function canControlDj() {
    266 |     const profile = window.currentUserProfile || {};
>>  267 |     const rank = String(profile.rank || "").toLowerCase();
    268 |     const allowed = ["vip_silver", "vip_gold", "vip_royal", "vip_diamond", "mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"];
    269 |     return allowed.includes(rank) || !rank;
    270 |   }
```

#### [8] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **275**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    273 |     if (typeof firebase === "undefined" || !firebase.database) return;
    274 |     const roomId = getActiveRoomId();
>>  275 |     const profile = window.currentUserProfile || {};
    276 |     const djName = profile.name || "إدارة النخبة";
    277 | 
    278 |     firebase.database().ref(`rooms/${roomId}/radio_state`).set({
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **278**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    276 |     const djName = profile.name || "إدارة النخبة";
    277 | 
>>  278 |     firebase.database().ref(`rooms/${roomId}/radio_state`).set({
    279 |       active: Boolean(active),
    280 |       title: title || "بث مباشر",
    281 |       url: url || "",
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **287**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    285 | 
    286 |     if (active && title) {
>>  287 |       firebase.database().ref(`rooms/${roomId}/messages`).push({
    288 |         uid: "system_radio",
    289 |         name: "📻 راديو النخبة",
    290 |         text: `قام ${djName} بتشغيل البث المباشر: ${title}`,
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **299**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    297 |   function openDjModal() {
    298 |     const existing = document.getElementById("cc-dj-modal-overlay");
>>  299 |     if (existing) existing.remove();
    300 | 
    301 |     const allowed = canControlDj();
    302 |     const overlay = document.createElement("div");
```

#### [12] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **304**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    302 |     const overlay = document.createElement("div");
    303 |     overlay.id = "cc-dj-modal-overlay";
>>  304 |     overlay.innerHTML = `
    305 |       <div class="cc-dj-modal" dir="rtl">
    306 |         <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
    307 |           <h3 style="margin:0;font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px;">
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **349**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    347 | 
    348 |     overlay.addEventListener("click", (e) => {
>>  349 |       if (e.target === overlay) overlay.remove();
    350 |     });
    351 |     document.getElementById("cc-dj-close-btn").addEventListener("click", () => overlay.remove());
    352 | 
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **351**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    349 |       if (e.target === overlay) overlay.remove();
    350 |     });
>>  351 |     document.getElementById("cc-dj-close-btn").addEventListener("click", () => overlay.remove());
    352 | 
    353 |     overlay.querySelectorAll(".cc-dj-station-item").forEach((el) => {
    354 |       el.addEventListener("click", () => {
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **358**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    356 |         const st = DEFAULT_STATIONS[Number(el.dataset.idx)];
    357 |         broadcastRadioState(true, st.name, st.url);
>>  358 |         overlay.remove();
    359 |       });
    360 |     });
    361 | 
```

#### [16] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **368**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    366 |       if (!url) return alert("يرجى إدخال رابط صوتي صحيح.");
    367 |       broadcastRadioState(true, title, url);
>>  368 |       overlay.remove();
    369 |     });
    370 | 
    371 |     document.getElementById("cc-dj-stop-all").addEventListener("click", () => {
```

#### [17] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **379**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    377 |       }
    378 |       updateRadioBarUI();
>>  379 |       overlay.remove();
    380 |     });
    381 |   }
    382 | 
```

#### [18] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **393**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    391 |     activeListenerRoom = roomId;
    392 | 
>>  393 |     firebase.database().ref(`rooms/${roomId}/radio_state`).on("value", (snap) => {
    394 |       const val = snap.val();
    395 |       currentRadioData = val || { active: false, title: "راديو النخبة متوقف حالياً", url: "", djName: "" };
    396 | 
```

#### [19] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **413**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    411 |     createRadioBar();
    412 |     attachRoomRadioListener();
>>  413 |     setInterval(() => {
    414 |       createRadioBar();
    415 |       attachRoomRadioListener();
    416 |     }, 2500);
```

### ملف: `modules/21-vip-auction.js` (341 سطر | 19 نتيجة)
- **الدوال المكتشفة:** `canManageAuction`, `ensureDockButton`, `formatRemaining`, `getActiveRoomId`, `getCurrentUserUid`, `initVipAuction`, `injectAuctionStyles`, `listenAuctionState`, `openAuctionModal`, `placeBid`, `renderAuctionModalContent`, `startNewAuction`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **74**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     72 | 
     73 |   function getCurrentUserUid() {
>>   74 |     if (window.currentUserProfile && window.currentUserProfile.uid) return window.currentUserProfile.uid;
     75 |     if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
     76 |       return firebase.auth().currentUser.uid;
     77 |     }
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **86**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     84 | 
     85 |   function canManageAuction() {
>>   86 |     const profile = window.currentUserProfile || {};
     87 |     const rank = String(profile.rank || "").toLowerCase();
     88 |     const allowed = ["vip_royal", "vip_diamond", "mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"];
     89 |     return allowed.includes(rank) || !rank;
```

#### [3] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **87**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     85 |   function canManageAuction() {
     86 |     const profile = window.currentUserProfile || {};
>>   87 |     const rank = String(profile.rank || "").toLowerCase();
     88 |     const allowed = ["vip_royal", "vip_diamond", "mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"];
     89 |     return allowed.includes(rank) || !rank;
     90 |   }
```

#### [4] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **108**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    106 |     btn.className = dock.querySelector("button")?.className || "";
    107 |     btn.style.cssText = "display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;background:transparent;border:none;color:inherit;font-size:11px;font-weight:700;padding:4px 8px;";
>>  108 |     btn.innerHTML = `<i class="fas fa-gavel" style="font-size:14px;color:#fbbf24;"></i><span>المزاد</span>`;
    109 |     btn.addEventListener("click", openAuctionModal);
    110 | 
    111 |     const storeBtn = Array.from(dock.querySelectorAll("button")).find((b) => b.textContent.includes("المتجر") || b.textContent.includes("الألعاب"));
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **144**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    142 | 
    143 |       // خصم المبلغ من المزايد الجديد
>>  144 |       profileRef.update({ coins: myCoins - amount });
    145 | 
    146 |       // إرجاع الذهب للمزايد السابق إن وجد
    147 |       if (activeAuction.leaderUid && activeAuction.leaderUid !== uid && activeAuction.currentBid > 0) {
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **150**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    148 |         const prevRef = db.ref(`profiles/${activeAuction.leaderUid}/coins`);
    149 |         prevRef.once("value").then((pSnap) => {
>>  150 |           prevRef.set(Number(pSnap.val() || 0) + Number(activeAuction.currentBid || 0));
    151 |         });
    152 |       }
    153 | 
```

#### [7] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **154**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    152 |       }
    153 | 
>>  154 |       const bidderName = profile.name || window.currentUserProfile?.name || "عضو النخبة";
    155 |       db.ref("auctions/active").update({
    156 |         currentBid: amount,
    157 |         leaderUid: uid,
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **155**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    153 | 
    154 |       const bidderName = profile.name || window.currentUserProfile?.name || "عضو النخبة";
>>  155 |       db.ref("auctions/active").update({
    156 |         currentBid: amount,
    157 |         leaderUid: uid,
    158 |         leaderName: bidderName,
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **163**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    161 | 
    162 |       const roomId = getActiveRoomId();
>>  163 |       db.ref(`rooms/${roomId}/messages`).push({
    164 |         uid: "system_auction",
    165 |         name: "🔨 مزاد النخبة",
    166 |         text: `زايد ${bidderName} بمبلغ ${amount} 🪙 على «${activeAuction.itemTitle}»!`,
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **182**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    180 |     const title = itemTitle.trim() || "👑 لقب إمبراطور النخبة (7 أيام)";
    181 | 
>>  182 |     db.ref("auctions/active").set({
    183 |       active: true,
    184 |       itemTitle: title,
    185 |       currentBid: price,
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **193**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    191 | 
    192 |     const roomId = getActiveRoomId();
>>  193 |     db.ref(`rooms/${roomId}/messages`).push({
    194 |       uid: "system_auction",
    195 |       name: "🔨 مزاد النخبة",
    196 |       text: `بدأ الآن مزاد نادر على «${title}» بسعر افتتاحي ${price} 🪙! افتح المزاد من الشريط السفلي للمنافسة.`,
```

#### [12] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **209**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    207 |     const nextMin = isRunning ? Number(activeAuction.currentBid || 0) + 50 : 100;
    208 | 
>>  209 |     body.innerHTML = `
    210 |       ${isRunning ? `
    211 |         <div class="cc-auction-hero">
    212 |           <div style="font-size:12px;font-weight:700;color:#f58220;">🔥 المعروض حالياً في المزاد</div>
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **274**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    272 |   function openAuctionModal() {
    273 |     const existing = document.getElementById("cc-auction-overlay");
>>  274 |     if (existing) existing.remove();
    275 | 
    276 |     const overlay = document.createElement("div");
    277 |     overlay.id = "cc-auction-overlay";
```

#### [14] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **278**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    276 |     const overlay = document.createElement("div");
    277 |     overlay.id = "cc-auction-overlay";
>>  278 |     overlay.innerHTML = `
    279 |       <div class="cc-auction-card">
    280 |         <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
    281 |           <h3 style="margin:0;font-size:16px;font-weight:900;display:flex;align-items:center;gap:8px;">
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **297**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    295 |       if (e.target === overlay) {
    296 |         clearInterval(timerInterval);
>>  297 |         overlay.remove();
    298 |       }
    299 |     });
    300 |     document.getElementById("cc-auction-close").addEventListener("click", () => {
```

#### [16] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **302**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    300 |     document.getElementById("cc-auction-close").addEventListener("click", () => {
    301 |       clearInterval(timerInterval);
>>  302 |       overlay.remove();
    303 |     });
    304 | 
    305 |     clearInterval(timerInterval);
```

#### [17] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **306**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    304 | 
    305 |     clearInterval(timerInterval);
>>  306 |     timerInterval = setInterval(() => {
    307 |       const cd = document.getElementById("cc-auction-countdown");
    308 |       if (cd && activeAuction) {
    309 |         cd.textContent = formatRemaining(activeAuction.endTime);
```

#### [18] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **319**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    317 |   function listenAuctionState() {
    318 |     if (typeof firebase === "undefined" || !firebase.database) return;
>>  319 |     firebase.database().ref("auctions/active").on("value", (snap) => {
    320 |       activeAuction = snap.val() || null;
    321 |       if (document.getElementById("cc-auction-overlay")) {
    322 |         renderAuctionModalContent();
```

#### [19] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **331**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    329 |     ensureDockButton();
    330 |     listenAuctionState();
>>  331 |     setInterval(ensureDockButton, 2500);
    332 |   }
    333 | 
    334 |   if (document.readyState === "loading") {
```

### ملف: `modules/22-quiz-bot.js` (195 سطر | 9 نتيجة)
- **الدوال المكتشفة:** `attachQuizListener`, `awardWinner`, `getActiveRoomId`, `getCurrentUserUid`, `initQuizBot`, `launchNewQuiz`, `normalizeArabic`, `postBotMessage`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **44**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     42 | 
     43 |   function getCurrentUserUid() {
>>   44 |     if (window.currentUserProfile && window.currentUserProfile.uid) return window.currentUserProfile.uid;
     45 |     if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
     46 |       return firebase.auth().currentUser.uid;
     47 |     }
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **53**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     51 |   function postBotMessage(roomId, text) {
     52 |     if (typeof firebase === "undefined" || !firebase.database) return;
>>   53 |     firebase.database().ref(`rooms/${roomId}/messages`).push({
     54 |       uid: "system_quiz_bot",
     55 |       name: "🤖 بوت النخبة الذكي",
     56 |       text: text,
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **78**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     76 |       const quizId = "q_" + now;
     77 | 
>>   78 |       quizRef.set({
     79 |         id: quizId,
     80 |         active: true,
     81 |         question: item.q,
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **97**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     95 |     profileRef.once("value").then((snap) => {
     96 |       const p = snap.val() || {};
>>   97 |       profileRef.update({
     98 |         coins: Number(p.coins || 0) + coins,
     99 |         xp: Number(p.xp || 0) + xp
    100 |       });
```

#### [5] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **116**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    114 |     attachedRoom = roomId;
    115 | 
>>  116 |     db.ref(`rooms/${roomId}/active_quiz`).on("value", (snap) => {
    117 |       activeQuiz = snap.val() || null;
    118 |     });
    119 | 
```

#### [6] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **120**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    118 |     });
    119 | 
>>  120 |     db.ref(`rooms/${roomId}/messages`).limitToLast(1).on("child_added", (snap) => {
    121 |       const msgKey = snap.key;
    122 |       if (lastHandledMsgKey === msgKey) return;
    123 |       lastHandledMsgKey = msgKey;
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **160**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    158 |           const xp = Number(activeQuiz.rewardXp || 50);
    159 | 
>>  160 |           db.ref(`rooms/${roomId}/active_quiz`).update({
    161 |             active: false,
    162 |             winnerUid: myUid,
    163 |             winnerName: msg.name || "عضو النخبة",
```

#### [8] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **176**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    174 |   function initQuizBot() {
    175 |     attachQuizListener();
>>  176 |     setInterval(attachQuizListener, 3000);
    177 |     // طرح مسابقة تلقائية كل 4 دقائق إذا لم يكن هناك سؤال نشط
    178 |     setInterval(() => {
    179 |       const roomId = getActiveRoomId();
```

#### [9] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **178**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    176 |     setInterval(attachQuizListener, 3000);
    177 |     // طرح مسابقة تلقائية كل 4 دقائق إذا لم يكن هناك سؤال نشط
>>  178 |     setInterval(() => {
    179 |       const roomId = getActiveRoomId();
    180 |       if (roomId && getCurrentUserUid()) {
    181 |         launchNewQuiz(roomId, false);
```

<!-- PAGE 12 -->
### صفحة 12


### ملف: `modules/23-vip-entrance-fx.js` (252 سطر | 14 نتيجة)
- **الدوال المكتشفة:** `attachEntranceListener`, `bindTestCommand`, `getActiveRoomId`, `initVipEntranceFx`, `injectEntranceStyles`, `playRoyalChime`, `processQueue`, `triggerEntranceBroadcast`, `watchOwnProfileForEntrance`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **122**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    120 |     }
    121 | 
>>  122 |     const styleCfg = RANK_STYLES[item.rank] || RANK_STYLES.vip_gold;
    123 |     const avatar = item.avatarUrl || "https://ui-avatars.com/api/?name=" + encodeURIComponent(item.name || "VIP") + "&background=0f172a&color=fbbf24";
    124 | 
    125 |     stage.innerHTML = `
```

#### [2] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **125**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    123 |     const avatar = item.avatarUrl || "https://ui-avatars.com/api/?name=" + encodeURIComponent(item.name || "VIP") + "&background=0f172a&color=fbbf24";
    124 | 
>>  125 |     stage.innerHTML = `
    126 |       <div class="cc-vip-banner" style="background:${styleCfg.gradient};box-shadow:0 14px 35px ${styleCfg.glow};">
    127 |         <img src="${avatar}" class="cc-vip-avatar" alt="VIP">
    128 |         <div style="flex:1;min-width:0;">
```

#### [3] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **142**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    140 | 
    141 |     setTimeout(() => {
>>  142 |       if (stage) stage.innerHTML = "";
    143 |       isShowingFx = false;
    144 |       processQueue();
    145 |     }, 4550);
```

#### [4] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **154**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    152 |   function triggerEntranceBroadcast(profileOverride) {
    153 |     if (typeof firebase === "undefined" || !firebase.database) return;
>>  154 |     const p = profileOverride || window.currentUserProfile;
    155 |     if (!p || !p.uid) return;
    156 | 
    157 |     const rankKey = String(p.rank || "").toLowerCase();
```

#### [5] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **157**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    155 |     if (!p || !p.uid) return;
    156 | 
>>  157 |     const rankKey = String(p.rank || "").toLowerCase();
    158 |     if (!RANK_STYLES[rankKey]) return;
    159 | 
    160 |     const roomId = getActiveRoomId();
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **164**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    162 |     const eventId = `${p.uid}_${Date.now()}`;
    163 | 
>>  164 |     db.ref(`rooms/${roomId}/vip_entrance`).set({
    165 |       id: eventId,
    166 |       uid: p.uid,
    167 |       name: p.name || "عضو النخبة",
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **174**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    172 | 
    173 |     const styleCfg = RANK_STYLES[rankKey];
>>  174 |     db.ref(`rooms/${roomId}/messages`).push({
    175 |       uid: "system_entrance",
    176 |       name: "✨ استقبال النخبة",
    177 |       text: `${styleCfg.label} | رحّبوا جميعاً بانضمام «${p.name || "عضو النخبة"}» إلى الغرفة!`,
```

#### [8] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **194**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    192 |     attachedRoom = roomId;
    193 | 
>>  194 |     db.ref(`rooms/${roomId}/vip_entrance`).on("value", (snap) => {
    195 |       const data = snap.val();
    196 |       if (!data || !data.id || data.id === lastEntranceId) return;
    197 |       // تجاهل الأحداث القديمة الأقدم من 15 ثانية
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **203**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    201 |       }
    202 |       lastEntranceId = data.id;
>>  203 |       fxQueue.push(data);
    204 |       processQueue();
    205 |     });
    206 |   }
```

#### [10] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **210**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    208 |   function watchOwnProfileForEntrance() {
    209 |     if (hasAnnouncedSelf) return;
>>  210 |     const p = window.currentUserProfile;
    211 |     if (p && p.uid && p.rank) {
    212 |       hasAnnouncedSelf = true;
    213 |       setTimeout(() => triggerEntranceBroadcast(p), 1200);
```

#### [11] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **211**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    209 |     if (hasAnnouncedSelf) return;
    210 |     const p = window.currentUserProfile;
>>  211 |     if (p && p.uid && p.rank) {
    212 |       hasAnnouncedSelf = true;
    213 |       setTimeout(() => triggerEntranceBroadcast(p), 1200);
    214 |     }
```

#### [12] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **225**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    223 |       if (e.key === "Enter" && input.value.trim() === "!دخول") {
    224 |         setTimeout(() => {
>>  225 |           triggerEntranceBroadcast(window.currentUserProfile);
    226 |         }, 50);
    227 |       }
    228 |     });
```

#### [13] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **236**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    234 |     watchOwnProfileForEntrance();
    235 |     bindTestCommand();
>>  236 |     setInterval(() => {
    237 |       attachEntranceListener();
    238 |       watchOwnProfileForEntrance();
    239 |       bindTestCommand();
```

#### [14] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **250**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    248 | 
    249 |   window.VipEntranceModule = {
>>  250 |     trigger: () => triggerEntranceBroadcast(window.currentUserProfile)
    251 |   };
    252 | })();
```

### ملف: `modules/24-voice-mics-pro.js` (314 سطر | 19 نتيجة)
- **الدوال المكتشفة:** `attachVoiceProListeners`, `enhanceMicsBar`, `getActiveRoomId`, `getCurrentUser`, `hookGetUserMediaForVisualizer`, `initVoiceMicsPro`, `injectVoiceProStyles`, `startAudioLevelMonitor`, `syncMyMicStatus`, `toggleQuickMute`, `toggleRaiseHand`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **94**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     92 | 
     93 |   function getCurrentUser() {
>>   94 |     const p = window.currentUserProfile || {};
     95 |     const uid = p.uid || (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
     96 |     return { uid, name: p.name || "عضو النخبة" };
     97 |   }
```

#### [2] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **106**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    104 |       const toolbar = document.createElement("div");
    105 |       toolbar.id = "cc-voice-pro-toolbar";
>>  106 |       toolbar.innerHTML = `
    107 |         <div style="display:flex;align-items:center;gap:6px;font-weight:800;">
    108 |           <i class="fas fa-microphone-lines" style="color:#3b99d8;"></i>
    109 |           <span>المايكات الصوتية التفاعلية</span>
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **136**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    134 | 
    135 |       if (st && st.muted) {
>>  136 |         avatar.classList.remove("cc-mic-speaking-ring");
    137 |         slot.classList.add("cc-mic-muted-badge");
    138 |       } else {
    139 |         slot.classList.remove("cc-mic-muted-badge");
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **139**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    137 |         slot.classList.add("cc-mic-muted-badge");
    138 |       } else {
>>  139 |         slot.classList.remove("cc-mic-muted-badge");
    140 |         if (st && st.speaking) {
    141 |           avatar.classList.add("cc-mic-speaking-ring");
    142 |         } else {
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **143**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    141 |           avatar.classList.add("cc-mic-speaking-ring");
    142 |         } else {
>>  143 |           avatar.classList.remove("cc-mic-speaking-ring");
    144 |         }
    145 |       }
    146 |     });
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **154**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    152 |     if (!uid) return;
    153 |     const roomId = getActiveRoomId();
>>  154 |     firebase.database().ref(`rooms/${roomId}/mics_status/${uid}`).set({
    155 |       uid,
    156 |       name,
    157 |       speaking: Boolean(speaking && !isMuted),
```

#### [7] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **169**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    167 |       if (isMuted) {
    168 |         btn.classList.add("muted");
>>  169 |         btn.innerHTML = `<i class="fas fa-microphone-slash"></i> <span>مكتوم</span>`;
    170 |       } else {
    171 |         btn.classList.remove("muted");
    172 |         btn.innerHTML = `<i class="fas fa-microphone"></i> <span>الميكروفون مفتوح</span>`;
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **171**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    169 |         btn.innerHTML = `<i class="fas fa-microphone-slash"></i> <span>مكتوم</span>`;
    170 |       } else {
>>  171 |         btn.classList.remove("muted");
    172 |         btn.innerHTML = `<i class="fas fa-microphone"></i> <span>الميكروفون مفتوح</span>`;
    173 |       }
    174 |     }
```

#### [9] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **172**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    170 |       } else {
    171 |         btn.classList.remove("muted");
>>  172 |         btn.innerHTML = `<i class="fas fa-microphone"></i> <span>الميكروفون مفتوح</span>`;
    173 |       }
    174 |     }
    175 | 
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **198**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    196 | 
    197 |     if (requestsMap[uid]) {
>>  198 |       reqRef.remove();
    199 |       if (btn) {
    200 |         btn.classList.remove("active");
    201 |         btn.innerHTML = `<i class="fas fa-hand-paper"></i> <span>طلب مايك</span>`;
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **200**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    198 |       reqRef.remove();
    199 |       if (btn) {
>>  200 |         btn.classList.remove("active");
    201 |         btn.innerHTML = `<i class="fas fa-hand-paper"></i> <span>طلب مايك</span>`;
    202 |       }
    203 |     } else {
```

#### [12] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **201**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    199 |       if (btn) {
    200 |         btn.classList.remove("active");
>>  201 |         btn.innerHTML = `<i class="fas fa-hand-paper"></i> <span>طلب مايك</span>`;
    202 |       }
    203 |     } else {
    204 |       reqRef.set({ uid, name, timestamp: Date.now() });
```

#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **204**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    202 |       }
    203 |     } else {
>>  204 |       reqRef.set({ uid, name, timestamp: Date.now() });
    205 |       if (btn) {
    206 |         btn.classList.add("active");
    207 |         btn.innerHTML = `<i class="fas fa-check"></i> <span>تم إرسال الطلب</span>`;
```

#### [14] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **207**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    205 |       if (btn) {
    206 |         btn.classList.add("active");
>>  207 |         btn.innerHTML = `<i class="fas fa-check"></i> <span>تم إرسال الطلب</span>`;
    208 |       }
    209 |       db.ref(`rooms/${roomId}/messages`).push({
    210 |         uid: "system_mic",
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **209**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    207 |         btn.innerHTML = `<i class="fas fa-check"></i> <span>تم إرسال الطلب</span>`;
    208 |       }
>>  209 |       db.ref(`rooms/${roomId}/messages`).push({
    210 |         uid: "system_mic",
    211 |         name: "🎙️ إدارة المايكات",
    212 |         text: `✋ رفع «${name}» يده لطلب التحدث على المايك!`,
```

#### [16] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **248**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    246 |       let lastSpoke = false;
    247 | 
>>  248 |       setInterval(() => {
    249 |         if (!analyser) return;
    250 |         analyser.getByteFrequencyData(dataArray);
    251 |         let sum = 0;
```

#### [17] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **276**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    274 |     attachedRoom = roomId;
    275 | 
>>  276 |     db.ref(`rooms/${roomId}/mics_status`).on("value", (snap) => {
    277 |       speakingStateMap = snap.val() || {};
    278 |       enhanceMicsBar();
    279 |     });
```

#### [18] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **281**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    279 |     });
    280 | 
>>  281 |     db.ref(`rooms/${roomId}/mic_requests`).on("value", (snap) => {
    282 |       requestsMap = snap.val() || {};
    283 |       const count = Object.keys(requestsMap).length;
    284 |       const badge = document.getElementById("cc-vpro-requests-badge");
```

#### [19] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **301**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    299 |     enhanceMicsBar();
    300 |     attachVoiceProListeners();
>>  301 |     setInterval(() => {
    302 |       enhanceMicsBar();
    303 |       attachVoiceProListeners();
    304 |     }, 2000);
```

### ملف: `modules/25-live-notifications-wall.js` (226 سطر | 10 نتيجة)
- **الدوال المكتشفة:** `attachPersonalAlerts`, `enhanceWallPosts`, `getMyUid`, `initModule25`, `injectToastAndWallStyles`, `listenWallReactions`, `reactToWallPost`, `showLiveToast`

#### [1] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **83**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     81 |     const toast = document.createElement("div");
     82 |     toast.className = "cc-live-toast";
>>   83 |     toast.innerHTML = `
     84 |       <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
     85 |         <strong style="color:#fbbf24;font-size:13px;">${title}</strong>
     86 |         <button type="button" class="cc-toast-x" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">&times;</button>
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **94**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     92 |     container.appendChild(toast);
     93 | 
>>   94 |     toast.querySelector(".cc-toast-x").addEventListener("click", () => toast.remove());
     95 |     const actBtn = toast.querySelector(".cc-toast-act");
     96 |     if (actBtn && typeof onAction === "function") {
     97 |       actBtn.addEventListener("click", () => {
```

#### [3] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **99**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     97 |       actBtn.addEventListener("click", () => {
     98 |         onAction();
>>   99 |         toast.remove();
    100 |       });
    101 |     }
    102 | 
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **104**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    102 | 
    103 |     setTimeout(() => {
>>  104 |       if (toast.parentNode) toast.remove();
    105 |     }, 7500);
    106 |   }
    107 | 
```

#### [5] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **109**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    107 | 
    108 |   function getMyUid() {
>>  109 |     if (window.currentUserProfile && window.currentUserProfile.uid) return window.currentUserProfile.uid;
    110 |     if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
    111 |       return firebase.auth().currentUser.uid;
    112 |     }
```

#### [6] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **127**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    125 |     const sarahahRef = db.ref(`sarahah/${uid}`).limitToLast(1);
    126 |     sarahahRef.once("value").then(() => { initialSarahahLoaded = true; });
>>  127 |     sarahahRef.on("child_added", (snap) => {
    128 |       if (!initialSarahahLoaded) return;
    129 |       const msg = snap.val();
    130 |       if (!msg) return;
```

<!-- PAGE 13 -->
### صفحة 13


#### [7] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **146**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    144 |     const duelsRef = db.ref(`duels/${uid}`).limitToLast(1);
    145 |     duelsRef.once("value").then(() => { initialDuelsLoaded = true; });
>>  146 |     duelsRef.on("child_added", (snap) => {
    147 |       if (!initialDuelsLoaded) return;
    148 |       const duel = snap.val();
    149 |       if (!duel) return;
```

#### [8] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **181**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    179 |       const bar = document.createElement("div");
    180 |       bar.className = "cc-wall-react-bar";
>>  181 |       bar.innerHTML = `
    182 |         <button type="button" class="cc-wall-react-btn" data-type="love">❤️ <span>${counts.love || 0}</span></button>
    183 |         <button type="button" class="cc-wall-react-btn" data-type="fire">🔥 <span>${counts.fire || 0}</span></button>
    184 |         <button type="button" class="cc-wall-react-btn" data-type="clap">👏 <span>${counts.clap || 0}</span></button>
```

#### [9] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **203**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
    201 |   function listenWallReactions() {
    202 |     if (typeof firebase === "undefined" || !firebase.database) return;
>>  203 |     firebase.database().ref("wall_reactions").on("value", (snap) => {
    204 |       reactionsCache = snap.val() || {};
    205 |     });
    206 |   }
```

#### [10] `PERF-INTERVAL-LOOP` — مستوى الخطورة: **MEDIUM** — السطر **213**
- **الفئة:** الأداء والتهنيج
- **الوصف:** حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات
- **التوصية:** فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن.
```text
    211 |     listenWallReactions();
    212 |     enhanceWallPosts();
>>  213 |     setInterval(() => {
    214 |       attachPersonalAlerts();
    215 |       enhanceWallPosts();
    216 |     }, 2000);
```

### ملف: `modules/26-complete-ui-bridge.js` (429 سطر | 25 نتيجة)
- **الدوال المكتشفة:** `downloadTextFile`, `getDb`, `getMyProfile`, `getMyUid`, `getRoomId`, `msg`, `name`, `notes`, `notify`, `version`

#### [1] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **11**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
      9 | 
     10 |   function getMyProfile() {
>>   11 |     return window.currentUserProfile || {};
     12 |   }
     13 | 
     14 |   function getMyUid() {
```

#### [2] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **40**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     38 |   window.openRanksGuideModal = function () {
     39 |     const existing = document.getElementById("cc-ranks-guide-overlay");
>>   40 |     if (existing) existing.remove();
     41 | 
     42 |     const ranks = [
     43 |       { icon: "👑", name: "مؤسس المنصة (Founder)", desc: "صلاحيات كاملة على كافة الغرف، الرتب، الإعدادات، وسجلات النظام." },
```

#### [3] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **54**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
     52 |     overlay.id = "cc-ranks-guide-overlay";
     53 |     overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.7);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;z-index:10090;padding:16px;direction:rtl;";
>>   54 |     overlay.innerHTML = `
     55 |       <div style="background:var(--cc-panel-bg,#fff);color:inherit;width:100%;max-width:480px;border-radius:18px;padding:20px;box-shadow:0 20px 45px rgba(0,0,0,0.3);border:1px solid rgba(59,153,216,0.3);">
     56 |         <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
     57 |           <h3 style="margin:0;font-size:16px;font-weight:900;">🏆 دليل رتب وصلاحيات شات النخبة VIP</h3>
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **71**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     69 |     `;
     70 |     document.body.appendChild(overlay);
>>   71 |     overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
     72 |     document.getElementById("cc-close-ranks-guide").addEventListener("click", () => overlay.remove());
     73 |   };
     74 | 
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **72**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     70 |     document.body.appendChild(overlay);
     71 |     overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
>>   72 |     document.getElementById("cc-close-ranks-guide").addEventListener("click", () => overlay.remove());
     73 |   };
     74 | 
     75 |   // =========================================================
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **99**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     97 | 
     98 |       const roomId = "room_" + Date.now();
>>   99 |       db.ref(`rooms_meta/${roomId}`).set({
    100 |         id: roomId,
    101 |         name: name.trim(),
    102 |         desc: descInput ? descInput.value.trim() : "غرفة تفاعلية في شات النخبة VIP",
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **116**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    114 |       const welcomeInput = document.getElementById("acp-bot-welcome") || document.querySelector("textarea[id*='bot'], input[id*='bot']");
    115 |       const text = welcomeInput ? welcomeInput.value.trim() : "أهلاً بك في شات النخبة VIP!";
>>  116 |       db.ref("admin_config/bots").set({
    117 |         welcomeMessage: text,
    118 |         updatedAt: Date.now(),
    119 |         updatedBy: getMyProfile().name || "الإدارة"
```

#### [8] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **131**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    129 | 
    130 |       const roomId = getRoomId();
>>  131 |       db.ref(`rooms/${roomId}/messages`).push({
    132 |         uid: "system_admin_broadcast",
    133 |         name: "📢 إعلان إدارة النخبة",
    134 |         text: msg.trim(),
```

#### [9] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **150**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    148 |         const p = snap.val() || {};
    149 |         const updates = {};
>>  150 |         if (newRank) updates.rank = newRank;
    151 |         if (addCoins) updates.coins = Number(p.coins || 0) + Number(addCoins);
    152 |         ref.update(updates).then(() => notify("✅ تم تحديث بيانات العضو في قاعدة البيانات بنجاح."));
    153 |       });
```

#### [10] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **152**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    150 |         if (newRank) updates.rank = newRank;
    151 |         if (addCoins) updates.coins = Number(p.coins || 0) + Number(addCoins);
>>  152 |         ref.update(updates).then(() => notify("✅ تم تحديث بيانات العضو في قاعدة البيانات بنجاح."));
    153 |       });
    154 |     }
    155 |   });
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **166**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    164 |       const notes = (notesInput ? notesInput.value.trim() : "") || "تحديث شامل للميزات ولوحة التحكم";
    165 | 
>>  166 |       db.ref("system/release").set({
    167 |         version,
    168 |         notes,
    169 |         publishedAt: Date.now(),
```

#### [12] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **198**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    196 |       let drawer = document.getElementById("cc-quick-emoji-drawer");
    197 |       if (drawer) {
>>  198 |         drawer.remove();
    199 |         return;
    200 |       }
    201 |       const input = document.getElementById("chat-msg-input");
```

#### [13] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **208**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    206 |       drawer.id = "cc-quick-emoji-drawer";
    207 |       drawer.style.cssText = "position:fixed;bottom:108px;right:285px;background:var(--cc-panel-bg,#fff);border:1px solid #93c5fd;border-radius:14px;padding:10px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;z-index:10060;box-shadow:0 12px 28px rgba(0,0,0,0.18);";
>>  208 |       drawer.innerHTML = emojis.map(em => `<button type="button" style="font-size:20px;background:none;border:none;cursor:pointer;padding:4px;border-radius:8px;">${em}</button>`).join("");
    209 | 
    210 |       drawer.querySelectorAll("button").forEach(btn => {
    211 |         btn.addEventListener("click", () => {
```

#### [14] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **244**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    242 |     openInboxModal() {
    243 |       const existing = document.getElementById("cc-inbox-overlay");
>>  244 |       if (existing) existing.remove();
    245 | 
    246 |       const overlay = document.createElement("div");
    247 |       overlay.id = "cc-inbox-overlay";
```

#### [15] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **249**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    247 |       overlay.id = "cc-inbox-overlay";
    248 |       overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:10085;padding:16px;direction:rtl;";
>>  249 |       overlay.innerHTML = `
    250 |         <div style="background:var(--cc-panel-bg,#fff);color:inherit;width:100%;max-width:440px;border-radius:16px;padding:18px;box-shadow:0 20px 45px rgba(0,0,0,0.28);">
    251 |           <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
    252 |             <h3 style="margin:0;font-size:15px;font-weight:900;">✉️ صندوق المحادثات الخاصة</h3>
```

#### [16] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **261**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    259 |       `;
    260 |       document.body.appendChild(overlay);
>>  261 |       overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
    262 |       document.getElementById("cc-close-inbox").addEventListener("click", () => overlay.remove());
    263 |     },
    264 | 
```

#### [17] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **262**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    260 |       document.body.appendChild(overlay);
    261 |       overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
>>  262 |       document.getElementById("cc-close-inbox").addEventListener("click", () => overlay.remove());
    263 |     },
    264 | 
    265 |     clearPrivateHistory() {
```

#### [18] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **269**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    267 |       const uid = getMyUid();
    268 |       if (!db || !uid) return;
>>  269 |       db.ref(`private_chats/${uid}`).remove().then(() => notify("🗑️ تم مسح سجل المحادثات الخاصة."));
    270 |     }
    271 |   });
    272 | 
```

#### [19] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **290**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    288 |       const uid = getMyUid();
    289 |       if (!db || !uid || !targetUid) return;
>>  290 |       db.ref(`friends/${uid}/${targetUid}`).set({
    291 |         uid: targetUid,
    292 |         name: targetName || "عضو النخبة",
    293 |         addedAt: Date.now()
```

#### [20] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **304**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    302 |       ref.once("value").then((snap) => {
    303 |         if (snap.exists()) {
>>  304 |           ref.remove().then(() => notify(`✅ تم إلغاء تجاهل «${targetName || "العضو"}».`));
    305 |         } else {
    306 |           ref.set({ uid: targetUid, name: targetName || "عضو", at: Date.now() })
    307 |              .then(() => notify(`🚫 تم تجاهل «${targetName || "العضو"}».`));
```

#### [21] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **306**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    304 |           ref.remove().then(() => notify(`✅ تم إلغاء تجاهل «${targetName || "العضو"}».`));
    305 |         } else {
>>  306 |           ref.set({ uid: targetUid, name: targetName || "عضو", at: Date.now() })
    307 |              .then(() => notify(`🚫 تم تجاهل «${targetName || "العضو"}».`));
    308 |         }
    309 |       });
```

#### [22] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **331**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    329 |       if (bioEl) updates.bio = bioEl.value.trim();
    330 |       if (nameEl && nameEl.value.trim()) updates.name = nameEl.value.trim();
>>  331 |       db.ref(`profiles/${uid}`).update(updates).then(() => notify("✅ تم حفظ إعدادات البروفايل بنجاح!"));
    332 |     },
    333 |     changeAccountPassword() {
    334 |       if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
```

#### [23] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **364**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    362 |       const ref = db.ref(`profiles/${uid}/coins`);
    363 |       ref.once("value").then((s) => {
>>  364 |         ref.set(Number(s.val() || 0) + won);
    365 |         notify(`🎡 مبروك! ربحت ${won} 🪙 من عجلة الحظ!`);
    366 |       });
    367 |     },
```

#### [24] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **385**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    383 |       const num = Math.floor(Math.random() * 6) + 1;
    384 |       const name = getMyProfile().name || "عضو النخبة";
>>  385 |       db.ref(`rooms/${getRoomId()}/messages`).push({
    386 |         uid: "system_dice",
    387 |         name: "🎲 نرد النخبة",
    388 |         text: `رمى «${name}» النرد وحصل على الرقم (${num})!`,
```

#### [25] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **422**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    420 |         const rows = ["ID,Action,By,Timestamp"];
    421 |         Object.entries(logs).forEach(([k, v]) => {
>>  422 |           rows.push(`"${k}","${(v.action || v.text || "").replace(/"/g, "'")}","${v.by || "Admin"}","${v.timestamp || ""}"`);
    423 |         });
    424 |         downloadTextFile(`elite-chat-admin-logs-${Date.now()}.csv`, rows.join("\n"));
    425 |         notify("📥 تم تصدير أرشيف الإدارة بصيغة CSV!");
```

### ملف: `modules/27-admin-special-upgrades.js` (1375 سطر | 94 نتيجة)
- **الدوال المكتشفة:** `applyOnlineUsersFilter`, `applySpecialUpgrade`, `auth`, `canCurrentUserModerate`, `ccEscapeHtml`, `closeLegacyAcpModals`, `cm`, `decorateOnlineUsersList`, `drawList`, `email`, `ensureOnlineUsersSearchBar`, `executePunishment`, `extractUidFromUserRow`, `formatDurationRemaining`, `getDb`, `getMe`, `getRoomId`, `hasActiveDevBypass`, `html`, `initOnlineUsersObserver`, `injectProAcpStyles`, `isDeveloperUser`, `loadLiveKpis`, `logAndAnnounce`, `notify`, `openDirectMemberAdminModal`, `openFullAdminControlPanel`, `preloadSpecialTitles`, `q`, `rawName`

#### [1] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **41**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
     39 |   function injectProAcpStyles() {
     40 |     const old = document.getElementById("cc-stable-acp-css");
>>   41 |     if (old) old.remove();
     42 |     if (document.getElementById("cc-pro-acp-css")) return;
     43 | 
     44 |     const style = document.createElement("style");
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **243**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    241 | 
    242 |   function getMe() {
>>  243 |     const p = window.currentUserProfile || {};
    244 |     const uid = p.uid || (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
    245 |     return { uid, name: p.name || "إدارة النخبة", rank: String(p.rank || "").toLowerCase() };
    246 |   }
```

#### [3] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **245**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    243 |     const p = window.currentUserProfile || {};
    244 |     const uid = p.uid || (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
>>  245 |     return { uid, name: p.name || "إدارة النخبة", rank: String(p.rank || "").toLowerCase() };
    246 |   }
    247 | 
    248 |   function getRoomId() {
```

#### [4] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **284**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    282 |     if (!db) return;
    283 | 
>>  284 |     db.ref("admin_logs").push({
    285 |       action: actionText,
    286 |       by: me.name,
    287 |       byUid: me.uid || "",
```

#### [5] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **292**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    290 | 
    291 |     if (publicAnnouncement) {
>>  292 |       db.ref(`rooms/${getRoomId()}/messages`).push({
    293 |         uid: "system_moderation",
    294 |         name: "🛡️ الرقابة الإدارية",
    295 |         text: publicAnnouncement,
```

#### [6] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **323**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    321 | 
    322 |       if (type === "warn") {
>>  323 |         db.ref(`warnings/${targetUid}`).push({ byUid: me.uid, byName: me.name, reason, timestamp: Date.now() });
    324 |         logAndAnnounce(`تحذير إداري لـ ${targetName} بواسطة ${me.name}: ${reason}`, `⚠️ تم توجيه تحذير إداري رسمي إلى «${targetName}» بواسطة ${me.name} — السبب: ${reason}`);
    325 |         notify("⚠️ تم إرسال التحذير", `تم تسجيل تحذير رسمي ضد «${targetName}».`);
    326 |       } else if (type === "mute") {
```

#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **327**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    325 |         notify("⚠️ تم إرسال التحذير", `تم تسجيل تحذير رسمي ضد «${targetName}».`);
    326 |       } else if (type === "mute") {
>>  327 |         db.ref(`muted_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
    328 |         logAndAnnounce(`كتم مؤقت لـ ${targetName} (${durLabel}) بواسطة ${me.name}: ${reason}`, `🔇 تم كتم «${targetName}» عن الكتابة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
    329 |         notify("🔇 تم تنفيذ الكتم", `تم كتم «${targetName}» لمدة ${durLabel}.`);
    330 |       } else if (type === "kick") {
```

#### [8] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **327**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    325 |         notify("⚠️ تم إرسال التحذير", `تم تسجيل تحذير رسمي ضد «${targetName}».`);
    326 |       } else if (type === "mute") {
>>  327 |         db.ref(`muted_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
    328 |         logAndAnnounce(`كتم مؤقت لـ ${targetName} (${durLabel}) بواسطة ${me.name}: ${reason}`, `🔇 تم كتم «${targetName}» عن الكتابة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
    329 |         notify("🔇 تم تنفيذ الكتم", `تم كتم «${targetName}» لمدة ${durLabel}.`);
    330 |       } else if (type === "kick") {
```

#### [9] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **331**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    329 |         notify("🔇 تم تنفيذ الكتم", `تم كتم «${targetName}» لمدة ${durLabel}.`);
    330 |       } else if (type === "kick") {
>>  331 |         db.ref(`kicked_users/${targetUid}`).set({ uid: targetUid, name: targetName, roomId: getRoomId(), reason, byName: me.name, timestamp: Date.now() });
    332 |         logAndAnnounce(`طرد فوري لـ ${targetName} بواسطة ${me.name}: ${reason}`, `👢 تم طرد «${targetName}» من الغرفة بواسطة ${me.name} — السبب: ${reason}`);
    333 |         notify("👢 تم الطرد الفوري", `تم طرد «${targetName}» من الغرفة بنجاح.`);
    334 |       } else if (type === "ban") {
```

#### [10] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **331**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    329 |         notify("🔇 تم تنفيذ الكتم", `تم كتم «${targetName}» لمدة ${durLabel}.`);
    330 |       } else if (type === "kick") {
>>  331 |         db.ref(`kicked_users/${targetUid}`).set({ uid: targetUid, name: targetName, roomId: getRoomId(), reason, byName: me.name, timestamp: Date.now() });
    332 |         logAndAnnounce(`طرد فوري لـ ${targetName} بواسطة ${me.name}: ${reason}`, `👢 تم طرد «${targetName}» من الغرفة بواسطة ${me.name} — السبب: ${reason}`);
    333 |         notify("👢 تم الطرد الفوري", `تم طرد «${targetName}» من الغرفة بنجاح.`);
    334 |       } else if (type === "ban") {
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **335**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    333 |         notify("👢 تم الطرد الفوري", `تم طرد «${targetName}» من الغرفة بنجاح.`);
    334 |       } else if (type === "ban") {
>>  335 |         db.ref(`banned_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
    336 |         db.ref(`profiles/${targetUid}`).update({ isBanned: true, banExpiresAt: expiresAt });
    337 |         logAndAnnounce(`باند (${durLabel}) لـ ${targetName} بواسطة ${me.name}: ${reason}`, `⛔ تم حظر «${targetName}» من المنصة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
    338 |         notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
```

#### [12] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **335**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    333 |         notify("👢 تم الطرد الفوري", `تم طرد «${targetName}» من الغرفة بنجاح.`);
    334 |       } else if (type === "ban") {
>>  335 |         db.ref(`banned_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
    336 |         db.ref(`profiles/${targetUid}`).update({ isBanned: true, banExpiresAt: expiresAt });
    337 |         logAndAnnounce(`باند (${durLabel}) لـ ${targetName} بواسطة ${me.name}: ${reason}`, `⛔ تم حظر «${targetName}» من المنصة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
    338 |         notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
```

<!-- PAGE 14 -->
### صفحة 14


#### [13] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **336**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    334 |       } else if (type === "ban") {
    335 |         db.ref(`banned_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
>>  336 |         db.ref(`profiles/${targetUid}`).update({ isBanned: true, banExpiresAt: expiresAt });
    337 |         logAndAnnounce(`باند (${durLabel}) لـ ${targetName} بواسطة ${me.name}: ${reason}`, `⛔ تم حظر «${targetName}» من المنصة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
    338 |         notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
    339 |       } else if (type === "unban") {
```

#### [14] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **336**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    334 |       } else if (type === "ban") {
    335 |         db.ref(`banned_users/${targetUid}`).set({ uid: targetUid, name: targetName, reason, durationLabel: durLabel, expiresAt, byName: me.name, timestamp: Date.now() });
>>  336 |         db.ref(`profiles/${targetUid}`).update({ isBanned: true, banExpiresAt: expiresAt });
    337 |         logAndAnnounce(`باند (${durLabel}) لـ ${targetName} بواسطة ${me.name}: ${reason}`, `⛔ تم حظر «${targetName}» من المنصة لمدة (${durLabel}) بواسطة ${me.name} — السبب: ${reason}`);
    338 |         notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
    339 |       } else if (type === "unban") {
```

#### [15] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **340**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    338 |         notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
    339 |       } else if (type === "unban") {
>>  340 |         db.ref(`banned_users/${targetUid}`).remove();
    341 |         db.ref(`muted_users/${targetUid}`).remove();
    342 |         db.ref(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
    343 |         logAndAnnounce(`فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`, `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`);
```

#### [16] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **340**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    338 |         notify("⛔ تم تنفيذ الباند", `تم حظر «${targetName}» لمدة ${durLabel}.`);
    339 |       } else if (type === "unban") {
>>  340 |         db.ref(`banned_users/${targetUid}`).remove();
    341 |         db.ref(`muted_users/${targetUid}`).remove();
    342 |         db.ref(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
    343 |         logAndAnnounce(`فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`, `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`);
```

#### [17] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **341**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    339 |       } else if (type === "unban") {
    340 |         db.ref(`banned_users/${targetUid}`).remove();
>>  341 |         db.ref(`muted_users/${targetUid}`).remove();
    342 |         db.ref(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
    343 |         logAndAnnounce(`فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`, `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`);
    344 |         notify("✅ تم فك الحظر والكتم", `أصبح بإمكان «${targetName}» الدخول والكتابة الآن.`);
```

#### [18] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **341**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    339 |       } else if (type === "unban") {
    340 |         db.ref(`banned_users/${targetUid}`).remove();
>>  341 |         db.ref(`muted_users/${targetUid}`).remove();
    342 |         db.ref(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
    343 |         logAndAnnounce(`فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`, `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`);
    344 |         notify("✅ تم فك الحظر والكتم", `أصبح بإمكان «${targetName}» الدخول والكتابة الآن.`);
```

#### [19] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **342**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    340 |         db.ref(`banned_users/${targetUid}`).remove();
    341 |         db.ref(`muted_users/${targetUid}`).remove();
>>  342 |         db.ref(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
    343 |         logAndAnnounce(`فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`, `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`);
    344 |         notify("✅ تم فك الحظر والكتم", `أصبح بإمكان «${targetName}» الدخول والكتابة الآن.`);
    345 |       }
```

#### [20] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **342**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    340 |         db.ref(`banned_users/${targetUid}`).remove();
    341 |         db.ref(`muted_users/${targetUid}`).remove();
>>  342 |         db.ref(`profiles/${targetUid}`).update({ isBanned: false, banExpiresAt: null });
    343 |         logAndAnnounce(`فك الحظر والكتم عن ${targetName} بواسطة ${me.name}`, `✅ تم رفع الحظر والكتم عن «${targetName}» بقرار من ${me.name}.`);
    344 |         notify("✅ تم فك الحظر والكتم", `أصبح بإمكان «${targetName}» الدخول والكتابة الآن.`);
    345 |       }
```

#### [21] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **362**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    360 | 
    361 |       if (rankValue) {
>>  362 |         updates.rank = rankValue;
    363 |         const rObj = SPECIAL_RANKS.find(r => r.value === rankValue);
    364 |         changes.push(`الرتبة: ${rObj ? rObj.label : rankValue}`);
    365 |       }
```

#### [22] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **364**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    362 |         updates.rank = rankValue;
    363 |         const rObj = SPECIAL_RANKS.find(r => r.value === rankValue);
>>  364 |         changes.push(`الرتبة: ${rObj ? rObj.label : rankValue}`);
    365 |       }
    366 |       if (specialTitle !== undefined) {
    367 |         updates.specialTitle = specialTitle.trim();
```

#### [23] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **368**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    366 |       if (specialTitle !== undefined) {
    367 |         updates.specialTitle = specialTitle.trim();
>>  368 |         if (specialTitle.trim()) changes.push(`الوسام: «${specialTitle.trim()}»`);
    369 |       }
    370 |       if (bonusCoins && Number(bonusCoins) !== 0) {
    371 |         updates.coins = Math.max(0, Number(target.coins || 0) + Number(bonusCoins));
```

#### [24] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **372**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    370 |       if (bonusCoins && Number(bonusCoins) !== 0) {
    371 |         updates.coins = Math.max(0, Number(target.coins || 0) + Number(bonusCoins));
>>  372 |         changes.push(`الذهب: ${Number(bonusCoins) > 0 ? "+" : ""}${Number(bonusCoins)} 🪙`);
    373 |       }
    374 |       if (bonusRubies && Number(bonusRubies) !== 0) {
    375 |         updates.rubies = Math.max(0, Number(target.rubies || 0) + Number(bonusRubies));
```

#### [25] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **376**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    374 |       if (bonusRubies && Number(bonusRubies) !== 0) {
    375 |         updates.rubies = Math.max(0, Number(target.rubies || 0) + Number(bonusRubies));
>>  376 |         changes.push(`الروبي: ${Number(bonusRubies) > 0 ? "+" : ""}${Number(bonusRubies)} 💎`);
    377 |       }
    378 |       if (resetStats) {
    379 |         updates.xp = 0;
```

#### [26] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **381**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    379 |         updates.xp = 0;
    380 |         updates.level = 1;
>>  381 |         changes.push("تصفير المستوى والخبرة");
    382 |       }
    383 | 
    384 |       if (Object.keys(updates).length === 0) {
```

#### [27] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **388**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    386 |       }
    387 | 
>>  388 |       ref.update(updates).then(() => {
    389 |         logAndAnnounce(
    390 |           `تعديل حساب ${targetName} (${changes.join(" | ")}) بواسطة ${me.name}`,
    391 |           changes.length ? `👑 قرار إداري: تم تحديث حساب «${targetName}» (${changes.join(" • ")}) بواسطة ${me.name}!` : ""
```

#### [28] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **407**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    405 |     if (!db || !targetUid) return notify("⚠️ تنبيه", "معرف العضو غير متوفر.");
    406 | 
>>  407 |     document.getElementById("cc-full-acp-overlay")?.remove();
    408 |     document.getElementById("cc-direct-member-admin-overlay")?.remove();
    409 | 
    410 |     db.ref(`profiles/${targetUid}`).once("value").then((snap) => {
```

#### [29] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **408**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    406 | 
    407 |     document.getElementById("cc-full-acp-overlay")?.remove();
>>  408 |     document.getElementById("cc-direct-member-admin-overlay")?.remove();
    409 | 
    410 |     db.ref(`profiles/${targetUid}`).once("value").then((snap) => {
    411 |       const target = snap.val() || {};
```

#### [30] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **413**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    411 |       const target = snap.val() || {};
    412 |       const memberName = target.name || fallbackName || "عضو النخبة";
>>  413 |       const memberRank = target.rank || "member";
    414 |       const memberCoins = Number(target.coins || 0);
    415 |       const memberRubies = Number(target.rubies || 0);
    416 |       const memberTitle = target.specialTitle || "";
```

#### [31] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **422**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    420 |       overlay.id = "cc-direct-member-admin-overlay";
    421 | 
>>  422 |       overlay.innerHTML = `
    423 |         <div class="cc-acp-shell" style="width:860px !important;height:auto !important;max-height:88vh !important;">
    424 |           <div class="cc-acp-topbar">
    425 |             <div>
```

#### [32] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **482**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    480 | 
    481 |       document.body.appendChild(overlay);
>>  482 |       overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
    483 |       document.getElementById("cc-dma-close").addEventListener("click", () => overlay.remove());
    484 |       document.getElementById("cc-dma-back-acp").addEventListener("click", () => {
    485 |         overlay.remove();
```

#### [33] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **483**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    481 |       document.body.appendChild(overlay);
    482 |       overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
>>  483 |       document.getElementById("cc-dma-close").addEventListener("click", () => overlay.remove());
    484 |       document.getElementById("cc-dma-back-acp").addEventListener("click", () => {
    485 |         overlay.remove();
    486 |         openFullAdminControlPanel();
```

#### [34] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **485**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    483 |       document.getElementById("cc-dma-close").addEventListener("click", () => overlay.remove());
    484 |       document.getElementById("cc-dma-back-acp").addEventListener("click", () => {
>>  485 |         overlay.remove();
    486 |         openFullAdminControlPanel();
    487 |       });
    488 | 
```

#### [35] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **519**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    517 |     injectProAcpStyles();
    518 |     closeLegacyAcpModals();
>>  519 |     document.getElementById("cc-direct-member-admin-overlay")?.remove();
    520 |     document.getElementById("cc-full-acp-overlay")?.remove();
    521 | 
    522 |     const overlay = document.createElement("div");
```

#### [36] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **520**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    518 |     closeLegacyAcpModals();
    519 |     document.getElementById("cc-direct-member-admin-overlay")?.remove();
>>  520 |     document.getElementById("cc-full-acp-overlay")?.remove();
    521 | 
    522 |     const overlay = document.createElement("div");
    523 |     overlay.id = "cc-full-acp-overlay";
```

#### [37] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **525**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    523 |     overlay.id = "cc-full-acp-overlay";
    524 | 
>>  525 |     overlay.innerHTML = `
    526 |       <div class="cc-acp-shell">
    527 |         <!-- الشريط العلوي -->
    528 |         <div class="cc-acp-topbar">
```

#### [38] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **579**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    577 | 
    578 |     document.body.appendChild(overlay);
>>  579 |     overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
    580 |     document.getElementById("cc-acp-close-x").addEventListener("click", () => overlay.remove());
    581 | 
    582 |     const navItems = overlay.querySelectorAll(".cc-acp-nav-item");
```

#### [39] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **580**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    578 |     document.body.appendChild(overlay);
    579 |     overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
>>  580 |     document.getElementById("cc-acp-close-x").addEventListener("click", () => overlay.remove());
    581 | 
    582 |     const navItems = overlay.querySelectorAll(".cc-acp-nav-item");
    583 |     navItems.forEach(btn => {
```

#### [40] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **585**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    583 |     navItems.forEach(btn => {
    584 |       btn.addEventListener("click", () => {
>>  585 |         navItems.forEach(b => b.classList.remove("active"));
    586 |         btn.classList.add("active");
    587 |         renderAcpTab(btn.dataset.tab);
    588 |       });
```

#### [41] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **606**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    604 |       if (el) el.textContent = s.exists() ? Object.keys(s.val()).length : 1;
    605 |     });
>>  606 |     Promise.all([db.ref("banned_users").once("value"), db.ref("muted_users").once("value")]).then(([b, m]) => {
    607 |       const el = document.getElementById("kpi-banned-users");
    608 |       if (el) el.textContent = (b.exists() ? Object.keys(b.val()).length : 0) + (m.exists() ? Object.keys(m.val()).length : 0);
    609 |     });
```

#### [42] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **623**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    621 |     // 1. إدارة الأعضاء
    622 |     if (tabName === "members") {
>>  623 |       area.innerHTML = `
    624 |         <div style="display:flex;gap:8px;margin-bottom:12px;">
    625 |           <input type="text" id="cc-acp-search-member" class="cc-acp-input" placeholder="🔍 ابحث بالاسم أو المعرف..." style="flex:2;">
    626 |           <select id="cc-acp-filter-rank" class="cc-acp-select" style="flex:1;">
```

#### [43] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **648**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    646 |           const filtered = allUsers.filter(u => {
    647 |             const matchText = !q || String(u.name || "").toLowerCase().includes(q) || String(u.uid || "").toLowerCase().includes(q);
>>  648 |             const r = String(u.rank || "member").toLowerCase();
    649 |             if (roleFilter === "admin") return matchText && ["founder", "honor_owner", "owner", "co_owner", "super_admin", "admin", "smart_admin", "mod"].includes(r);
    650 |             if (roleFilter === "vip") return matchText && r.startsWith("vip_");
    651 |             if (roleFilter === "member") return matchText && (r === "member" || r === "guest");
```

#### [44] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **656**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    654 | 
    655 |           if (!filtered.length) {
>>  656 |             listEl.innerHTML = `<div style="text-align:center;opacity:0.7;padding:24px;">لا يوجد أعضاء مطابقون للبحث.</div>`;
    657 |             return;
    658 |           }
    659 | 
```

#### [45] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **660**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    658 |           }
    659 | 
>>  660 |           listEl.innerHTML = filtered.map(u => `
    661 |             <div class="cc-acp-row">
    662 |               <div>
    663 |                 <div style="font-weight:800;font-size:13px;">${ccEscapeHtml(u.name || "عضو")} <span style="font-size:11px;color:#2563eb;">[${ccEscapeHtml(u.rank || "member")}]</span></div>
```

#### [46] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **663**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    661 |             <div class="cc-acp-row">
    662 |               <div>
>>  663 |                 <div style="font-weight:800;font-size:13px;">${ccEscapeHtml(u.name || "عضو")} <span style="font-size:11px;color:#2563eb;">[${ccEscapeHtml(u.rank || "member")}]</span></div>
    664 |                 <div style="font-size:11px;opacity:0.8;">🪙 ${u.coins || 0} ذهب • 💎 ${u.rubies || 0} روبي ${u.specialTitle ? `• 🎖️ ${ccEscapeHtml(u.specialTitle)}` : ""}</div>
    665 |               </div>
    666 |               <div style="display:flex;flex-wrap:wrap;gap:5px;">
```

#### [47] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **697**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    695 |       db.ref("system_settings").once("value").then(snap => {
    696 |         const s = snap.val() || {};
>>  697 |         area.innerHTML = `
    698 |           <div class="cc-acp-card">
    699 |             <div style="font-weight:900;font-size:14px;margin-bottom:10px;color:#2563eb;">⚙️ التحكم المركزي في نظام شات النخبة VIP</div>
    700 |             <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:12px;">
```

#### [48] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **702**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    700 |             <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:12px;">
    701 |               <label style="display:flex;align-items:center;gap:8px;padding:10px;border-radius:10px;background:rgba(239,68,68,0.08);cursor:pointer;">
>>  702 |                 <input type="checkbox" id="sys-maintenance" ${s.maintenanceMode ? "checked" : ""}>
    703 |                 <div><strong style="font-size:12px;">🚧 تفعيل وضع الصيانة الشامل</strong><div style="font-size:10px;opacity:0.75;">يحجب الجميع ويسمح للمطور فقط عبر زر الدخول</div></div>
    704 |               </label>
    705 |               <label style="display:flex;align-items:center;gap:8px;padding:10px;border-radius:10px;background:rgba(59,130,246,0.08);cursor:pointer;">
```

#### [49] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **728**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    726 |         document.getElementById("cc-save-sys-btn")?.addEventListener("click", () => {
    727 |           const payload = {
>>  728 |             maintenanceMode: document.getElementById("sys-maintenance").checked,
    729 |             allowGuests: document.getElementById("sys-allow-guests").checked,
    730 |             blockLinks: document.getElementById("sys-block-links").checked,
    731 |             slowMode: document.getElementById("sys-slow-mode").checked,
```

#### [50] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **735**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    733 |             updatedAt: Date.now()
    734 |           };
>>  735 |           db.ref("system_settings").set(payload).then(() => {
    736 |             logAndAnnounce("تحديث إعدادات النظام والصيانة من لوحة ACP", "");
    737 |             notify("✅ تم الحفظ", "تم تطبيق إعدادات النظام على المنصة فوراً.");
    738 |           });
```

#### [51] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **744**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    742 |           if (!confirm("هل أنت متأكد من مسح جميع رسائل الغرفة الحالية؟")) return;
    743 |           const rId = getRoomId();
>>  744 |           db.ref(`rooms/${rId}/messages`).remove().then(() => {
    745 |             logAndAnnounce(`تفريغ رسائل الغرفة (${rId})`, `🧹 تم تنظيف وتفريغ سجل المحادثة في الغرفة بواسطة ${getMe().name}.`);
    746 |             notify("🧹 تم التنظيف", "تم مسح رسائل الغرفة الحالية بنجاح.");
    747 |           });
```

#### [52] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **754**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    752 |     // 3. المحظورون والمكتومون
    753 |     else if (tabName === "banned") {
>>  754 |       area.innerHTML = `<div id="cc-acp-banned-list">جاري تحميل قائمة المحظورين والمكتومين...</div>`;
    755 |       Promise.all([db.ref("banned_users").once("value"), db.ref("muted_users").once("value")]).then(([bSnap, mSnap]) => {
    756 |         const banned = Object.values(bSnap.val() || {});
    757 |         const muted = Object.values(mSnap.val() || {});
```

#### [53] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **755**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    753 |     else if (tabName === "banned") {
    754 |       area.innerHTML = `<div id="cc-acp-banned-list">جاري تحميل قائمة المحظورين والمكتومين...</div>`;
>>  755 |       Promise.all([db.ref("banned_users").once("value"), db.ref("muted_users").once("value")]).then(([bSnap, mSnap]) => {
    756 |         const banned = Object.values(bSnap.val() || {});
    757 |         const muted = Object.values(mSnap.val() || {});
    758 |         const listEl = document.getElementById("cc-acp-banned-list");
```

#### [54] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **762**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    760 | 
    761 |         if (!banned.length && !muted.length) {
>>  762 |           listEl.innerHTML = `<div class="cc-acp-card" style="text-align:center;padding:24px;opacity:0.8;">✅ سجل الرقابة نظيف — لا يوجد أي أعضاء محظورين أو مكتومين حالياً.</div>`;
    763 |           return;
    764 |         }
    765 | 
```

#### [55] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **766**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    764 |         }
    765 | 
>>  766 |         listEl.innerHTML = `
    767 |           ${banned.map(b => `
    768 |             <div class="cc-acp-row" style="background:rgba(239,68,68,0.1) !important;border-color:rgba(239,68,68,0.3) !important;">
    769 |               <div>
```

#### [56] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **798**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    796 |     // 4. البلاغات الواردة
    797 |     else if (tabName === "reports") {
>>  798 |       area.innerHTML = `<div id="cc-acp-reports-list">جاري تحميل البلاغات الواردة...</div>`;
    799 |       db.ref("admin_reports").limitToLast(40).once("value").then(snap => {
    800 |         const reports = snap.val() || {};
    801 |         const entries = Object.entries(reports).reverse();
```

#### [57] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **806**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    804 | 
    805 |         if (!entries.length) {
>>  806 |           el.innerHTML = `<div class="cc-acp-card" style="text-align:center;padding:24px;opacity:0.8;">✅ لا توجد بلاغات معلقة حالياً.</div>`;
    807 |           return;
    808 |         }
    809 | 
```

<!-- PAGE 15 -->
### صفحة 15


#### [58] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **810**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    808 |         }
    809 | 
>>  810 |         el.innerHTML = entries.map(([id, r]) => `
    811 |           <div class="cc-acp-row">
    812 |             <div>
    813 |               <div style="font-weight:800;font-size:13px;color:#dc2626;">🚨 بلاغ ضد: ${ccEscapeHtml(r.targetName || r.targetUid)}</div>
```

#### [59] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **829**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    827 |               openDirectMemberAdminModal(btn.dataset.uid, btn.dataset.name);
    828 |             } else {
>>  829 |               db.ref(`admin_reports/${btn.dataset.id}`).remove().then(() => {
    830 |                 loadLiveKpis();
    831 |                 renderAcpTab("reports");
    832 |               });
```

#### [60] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **841**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    839 |     // 5. هندسة الغرف
    840 |     else if (tabName === "rooms") {
>>  841 |       area.innerHTML = `
    842 |         <div class="cc-acp-card">
    843 |           <div style="font-weight:900;font-size:13px;margin-bottom:8px;">➕ إنشاء غرفة دردشة جديدة</div>
    844 |           <div style="display:flex;flex-wrap:wrap;gap:8px;">
```

#### [61] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **862**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    860 |         if (!el) return;
    861 |         const entries = Object.entries(rooms);
>>  862 |         el.innerHTML = entries.length ? entries.map(([id, r]) => `
    863 |           <div class="cc-acp-row">
    864 |             <div><strong>🏠 ${r.name}</strong> <span style="font-size:11px;opacity:0.75;">(${r.desc || "غرفة عامة"})</span></div>
    865 |             <button type="button" class="cc-acp-btn cc-del-room" data-id="${id}" style="background:#ef4444;">🗑️ حذف الغرفة</button>
```

#### [62] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **870**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    868 | 
    869 |         el.querySelectorAll(".cc-del-room").forEach(btn => {
>>  870 |           btn.addEventListener("click", () => db.ref(`rooms_meta/${btn.dataset.id}`).remove().then(() => renderAcpTab("rooms")));
    871 |         });
    872 |       });
    873 |     }
```

#### [63] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **877**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    875 |     // 6. البوتات والمسابقات والمزادات
    876 |     else if (tabName === "bots") {
>>  877 |       area.innerHTML = `
    878 |         <div class="cc-acp-card">
    879 |           <div style="font-weight:900;font-size:13px;margin-bottom:8px;">🤖 رسالة الترحيب التلقائية لبوت النخبة</div>
    880 |           <div style="display:flex;gap:8px;">
```

#### [64] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **893**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    891 |       document.getElementById("cc-acp-run-quiz")?.addEventListener("click", () => window.QuizBotModule?.askNow());
    892 |       document.getElementById("cc-acp-run-auction")?.addEventListener("click", () => {
>>  893 |         document.getElementById("cc-full-acp-overlay")?.remove();
    894 |         window.VipAuctionModule?.openAuctionModal();
    895 |       });
    896 |     }
```

#### [65] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **900**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    898 |     // 7. البث والإعلانات العاجلة
    899 |     else if (tabName === "broadcast") {
>>  900 |       area.innerHTML = `
    901 |         <div class="cc-acp-card">
    902 |           <div style="font-weight:900;font-size:13px;margin-bottom:8px;color:#ea580c;">📢 بث إعلان إداري عاجل في الغرفة</div>
    903 |           <div style="display:flex;gap:8px;margin-bottom:10px;">
```

#### [66] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **920**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    918 |         const txt = document.getElementById("cc-live-alert-input")?.value.trim();
    919 |         if (!txt) return notify("⚠️ تنبيه", "اكتب نص الإشعار أولاً.");
>>  920 |         db.ref("global_alerts").push({
    921 |           title: `📢 تنبيه من ${getMe().name}`,
    922 |           text: txt,
    923 |           timestamp: Date.now()
```

#### [67] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **935**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    933 |       if (window.AiBlueprintExporter) window.AiBlueprintExporter.renderBlueprintTab(area);
    934 |     } else if (tabName === "logs") {
>>  935 |       area.innerHTML = `
    936 |         <div class="cc-acp-card" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
    937 |           <strong>📜 السجل الرقابي والتصدير الاحتياطي</strong>
    938 |           <div style="display:flex;gap:6px;">
```

#### [68] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **963**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    961 |         const el = document.getElementById("cc-acp-logs-list");
    962 |         if (!el) return;
>>  963 |         el.innerHTML = logs.length ? logs.map(l => `
    964 |           <div class="cc-acp-row" style="display:block !important;">
    965 |             <strong style="font-size:12px;">${ccEscapeHtml(l.action)}</strong>
    966 |             <div style="font-size:10px;opacity:0.75;margin-top:2px;">بواسطة: ${ccEscapeHtml(l.by || "الإدارة")} • ${l.timestamp ? new Date(l.timestamp).toLocaleString("ar-EG") : ""}</div>
```

#### [69] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **984**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    982 |   function isDeveloperUser(userObj) {
    983 |     if (!userObj) return false;
>>  984 |     const rank = String(userObj.rank || "").toLowerCase();
    985 |     const email = String(userObj.email || "").toLowerCase();
    986 |     const uid = String(userObj.uid || "");
    987 |     return rank === "founder" || Boolean(userObj.isDeveloper);
```

#### [70] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **1003**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
   1001 |       .replace(/>/g, "&gt;");
   1002 | 
>> 1003 |     document.body.innerHTML = `
   1004 |       <div id="cc-maint-screen" dir="rtl" style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at top,#1e293b,#090d16);color:#f8fafc;padding:20px;font-family:'Cairo',sans-serif;box-sizing:border-box;">
   1005 |         <div style="max-width:460px;width:100%;background:#111827;border:1px solid rgba(251,191,36,0.45);border-radius:18px;padding:26px;text-align:center;box-shadow:0 25px 60px rgba(0,0,0,0.6);">
   1006 |           <div style="font-size:46px;margin-bottom:10px;">🚧</div>
```

#### [71] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **1084**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
   1082 |     guardStarted = true;
   1083 | 
>> 1084 |     const isAdminRank = ["founder", "honor_owner", "owner", "co_owner", "super_admin", "admin", "smart_admin", "mod"].includes(me.rank);
   1085 | 
   1086 |     // مراقبة وضع الصيانة الشامل — السماح للمطور فقط عبر زر الدخول والتحقق
   1087 |     db.ref("system_settings").on("value", (snap) => {
```

#### [72] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **1087**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
   1085 | 
   1086 |     // مراقبة وضع الصيانة الشامل — السماح للمطور فقط عبر زر الدخول والتحقق
>> 1087 |     db.ref("system_settings").on("value", (snap) => {
   1088 |       const s = snap.val() || {};
   1089 |       const currentProfile = window.currentUserProfile || {};
   1090 |       const allowedDev = hasActiveDevBypass() && isDeveloperUser(currentProfile);
```

#### [73] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **1089**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
   1087 |     db.ref("system_settings").on("value", (snap) => {
   1088 |       const s = snap.val() || {};
>> 1089 |       const currentProfile = window.currentUserProfile || {};
   1090 |       const allowedDev = hasActiveDevBypass() && isDeveloperUser(currentProfile);
   1091 |       if (s.maintenanceMode && !allowedDev) {
   1092 |         renderMaintenanceScreenWithDevLogin(s.maintenanceMessage);
```

#### [74] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1091**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1089 |       const currentProfile = window.currentUserProfile || {};
   1090 |       const allowedDev = hasActiveDevBypass() && isDeveloperUser(currentProfile);
>> 1091 |       if (s.maintenanceMode && !allowedDev) {
   1092 |         renderMaintenanceScreenWithDevLogin(s.maintenanceMessage);
   1093 |       }
   1094 |     });
```

#### [75] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **1097**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
   1095 | 
   1096 |     // مراقبة الباند
>> 1097 |     db.ref(`banned_users/${me.uid}`).on("value", (snap) => {
   1098 |       const ban = snap.val();
   1099 |       if (!ban) return;
   1100 |       if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
```

#### [76] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1097**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1095 | 
   1096 |     // مراقبة الباند
>> 1097 |     db.ref(`banned_users/${me.uid}`).on("value", (snap) => {
   1098 |       const ban = snap.val();
   1099 |       if (!ban) return;
   1100 |       if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
```

#### [77] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **1101**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
   1099 |       if (!ban) return;
   1100 |       if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
>> 1101 |         db.ref(`banned_users/${me.uid}`).remove();
   1102 |         db.ref(`profiles/${me.uid}`).update({ isBanned: false, banExpiresAt: null });
   1103 |         return;
   1104 |       }
```

#### [78] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1101**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1099 |       if (!ban) return;
   1100 |       if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
>> 1101 |         db.ref(`banned_users/${me.uid}`).remove();
   1102 |         db.ref(`profiles/${me.uid}`).update({ isBanned: false, banExpiresAt: null });
   1103 |         return;
   1104 |       }
```

#### [79] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **1102**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
   1100 |       if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
   1101 |         db.ref(`banned_users/${me.uid}`).remove();
>> 1102 |         db.ref(`profiles/${me.uid}`).update({ isBanned: false, banExpiresAt: null });
   1103 |         return;
   1104 |       }
   1105 |       document.body.innerHTML = `
```

#### [80] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1102**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1100 |       if (ban.expiresAt && Number(ban.expiresAt) > 0 && Date.now() >= Number(ban.expiresAt)) {
   1101 |         db.ref(`banned_users/${me.uid}`).remove();
>> 1102 |         db.ref(`profiles/${me.uid}`).update({ isBanned: false, banExpiresAt: null });
   1103 |         return;
   1104 |       }
   1105 |       document.body.innerHTML = `
```

#### [81] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **1105**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
   1103 |         return;
   1104 |       }
>> 1105 |       document.body.innerHTML = `
   1106 |         <div dir="rtl" style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;padding:20px;font-family:Cairo,sans-serif;">
   1107 |           <div style="max-width:440px;width:100%;background:#1e293b;border:2px solid #ef4444;border-radius:18px;padding:24px;text-align:center;">
   1108 |             <div style="font-size:46px;margin-bottom:10px;">⛔</div>
```

#### [82] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **1118**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
   1116 | 
   1117 |     // مراقبة الطرد
>> 1118 |     db.ref(`kicked_users/${me.uid}`).on("value", (snap) => {
   1119 |       const kick = snap.val();
   1120 |       if (!kick) return;
   1121 |       if (Date.now() - Number(kick.timestamp || 0) < 12000) {
```

#### [83] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1118**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1116 | 
   1117 |     // مراقبة الطرد
>> 1118 |     db.ref(`kicked_users/${me.uid}`).on("value", (snap) => {
   1119 |       const kick = snap.val();
   1120 |       if (!kick) return;
   1121 |       if (Date.now() - Number(kick.timestamp || 0) < 12000) {
```

#### [84] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **1122**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
   1120 |       if (!kick) return;
   1121 |       if (Date.now() - Number(kick.timestamp || 0) < 12000) {
>> 1122 |         db.ref(`kicked_users/${me.uid}`).remove();
   1123 |         alert(`👢 تم طردك من الغرفة بواسطة ${kick.byName || "الإدارة"}\nالسبب: ${kick.reason || "مخالفة القوانين"}`);
   1124 |         window.location.reload();
   1125 |       }
```

#### [85] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1122**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1120 |       if (!kick) return;
   1121 |       if (Date.now() - Number(kick.timestamp || 0) < 12000) {
>> 1122 |         db.ref(`kicked_users/${me.uid}`).remove();
   1123 |         alert(`👢 تم طردك من الغرفة بواسطة ${kick.byName || "الإدارة"}\nالسبب: ${kick.reason || "مخالفة القوانين"}`);
   1124 |         window.location.reload();
   1125 |       }
```

#### [86] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **1129**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
   1127 | 
   1128 |     // مراقبة الكتم
>> 1129 |     db.ref(`muted_users/${me.uid}`).on("value", (snap) => {
   1130 |       const mute = snap.val();
   1131 |       const inp = document.getElementById("chat-msg-input");
   1132 |       if (!mute) {
```

#### [87] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1129**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1127 | 
   1128 |     // مراقبة الكتم
>> 1129 |     db.ref(`muted_users/${me.uid}`).on("value", (snap) => {
   1130 |       const mute = snap.val();
   1131 |       const inp = document.getElementById("chat-msg-input");
   1132 |       if (!mute) {
```

#### [88] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **1141**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
   1139 |       }
   1140 |       if (mute.expiresAt && Number(mute.expiresAt) > 0 && Date.now() >= Number(mute.expiresAt)) {
>> 1141 |         db.ref(`muted_users/${me.uid}`).remove();
   1142 |         return;
   1143 |       }
   1144 |       if (inp) {
```

#### [89] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **1141**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
   1139 |       }
   1140 |       if (mute.expiresAt && Number(mute.expiresAt) > 0 && Date.now() >= Number(mute.expiresAt)) {
>> 1141 |         db.ref(`muted_users/${me.uid}`).remove();
   1142 |         return;
   1143 |       }
   1144 |       if (inp) {
```

#### [90] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **1177**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
   1175 |     if (!db) return;
   1176 |     titlesLoaded = true;
>> 1177 |     db.ref("profiles").on("value", (snap) => {
   1178 |       const all = snap.val() || {};
   1179 |       Object.entries(all).forEach(([uid, u]) => {
   1180 |         if (u && u.specialTitle) cachedSpecialTitles[uid] = u.specialTitle;
```

#### [91] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **1189**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
   1187 |   function canCurrentUserModerate() {
   1188 |     const me = getMe();
>> 1189 |     return ADMIN_RANKS.includes(me.rank);
   1190 |   }
   1191 | 
   1192 |   function extractUidFromUserRow(row) {
```

#### [92] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **1237**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
   1235 |         badgeEl.textContent = titleText;
   1236 |       } else if (badgeEl) {
>> 1237 |         badgeEl.remove();
   1238 |       }
   1239 | 
   1240 |       // 2. إضافة زر الاختصار الإداري السريع (⚙️) للإدارة فقط
```

#### [93] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **1249**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
   1247 |       gearBtn.className = "cc-quick-admin-gear";
   1248 |       gearBtn.title = "إدارة سريعة: طرد / كتم / باند / ترقية";
>> 1249 |       gearBtn.innerHTML = "⚙️";
   1250 |       gearBtn.style.cssText = "position:absolute;left:8px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:7px;border:1px solid rgba(37,99,235,0.35);background:rgba(37,99,235,0.12);color:#2563eb;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:5;transition:all 0.15s;";
   1251 | 
   1252 |       gearBtn.addEventListener("mouseenter", () => {
```

#### [94] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **1307**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
   1305 |     wrapper.style.cssText = "padding:8px;border-bottom:1px solid rgba(59,153,216,0.25);background:rgba(59,153,216,0.06);direction:rtl;display:flex;flex-direction:column;gap:6px;flex-shrink:0;";
   1306 | 
>> 1307 |     wrapper.innerHTML = `
   1308 |       <div style="position:relative;display:flex;align-items:center;">
   1309 |         <input type="text" id="cc-online-search-input" placeholder="🔍 ابحث عن متصل الآن..." style="width:100%;padding:6px 10px 6px 26px;border-radius:8px;border:1px solid #93c5fd;background:#ffffff;color:#0f172a;font-size:12px;font-family:inherit;box-sizing:border-box;">
   1310 |         <button type="button" id="cc-online-search-clear" title="مسح البحث" style="position:absolute;left:6px;background:none;border:none;color:#64748b;font-size:14px;cursor:pointer;display:none;">&times;</button>
```

### ملف: `modules/28-ai-blueprint-exporter.js` (370 سطر | 12 نتيجة)
- **الدوال المكتشفة:** `buildRichHtmlDocument`, `compileComprehensiveReport`, `exportAsJson`, `exportAsPdfPrint`, `exportAsWord`, `getDb`, `getMe`, `notify`, `recordLedgerEvent`, `renderBlueprintTab`, `startLiveChangeRadar`, `triggerDownload`

#### [1] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **48**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
     46 |       { id: "25", file: "modules/25-live-notifications-wall.js", title: "نظام الإشعارات اللحظية المنبثقة وتفاعلات الحائط", api: "LiveAlertsAndWall", db: "global_alerts, wall_posts" },
     47 |       { id: "26", file: "modules/26-complete-ui-bridge.js", title: "الجسر الشامل لربط أزرار الواجهة والملف الشخصي", api: "CompleteUiBridge", db: "profiles/{uid}" },
>>   48 |       { id: "27", file: "modules/27-admin-special-upgrades.js", title: "مركز القيادة والتحكم المطلق ACP Pro والعقوبات الزمنية", api: "AdminSpecialUpgrades", db: "banned_users, muted_users, kicked_users, system_settings" },
     49 |       { id: "28", file: "modules/28-ai-blueprint-exporter.js", title: "رادار التطوير الحي ومولّد البرومبت والتقارير الهندسية", api: "AiBlueprintExporter", db: "project_dev_ledger" }
     50 |     ]
     51 |   };
```

#### [2] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **60**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     58 | 
     59 |   function getMe() {
>>   60 |     const p = window.currentUserProfile || {};
     61 |     return { name: p.name || "المؤسس / الإدارة", rank: p.rank || "founder" };
     62 |   }
     63 | 
```

#### [3] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **61**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
     59 |   function getMe() {
     60 |     const p = window.currentUserProfile || {};
>>   61 |     return { name: p.name || "المؤسس / الإدارة", rank: p.rank || "founder" };
     62 |   }
     63 | 
     64 |   function notify(title, text) {
```

#### [4] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **80**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
     78 | 
     79 |     let initialSys = true;
>>   80 |     db.ref("system_settings").on("value", (snap) => {
     81 |       if (initialSys) { initialSys = false; return; }
     82 |       recordLedgerEvent("تعديل إعدادات النظام أو وضع الصيانة", JSON.stringify(snap.val() || {}));
     83 |     });
```

#### [5] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **86**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
     84 | 
     85 |     let initialRooms = true;
>>   86 |     db.ref("rooms_meta").on("child_added", (snap) => {
     87 |       if (initialRooms) return;
     88 |       const r = snap.val() || {};
     89 |       recordLedgerEvent(`إضافة غرفة جديدة: ${r.name || snap.key}`, r.desc || "");
```

#### [6] `RTDB-LISTENER-LEAK` — مستوى الخطورة: **MEDIUM** — السطر **93**
- **الفئة:** استقرار وأداء المستمعات
- **الوصف:** تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر
- **التوصية:** تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً.
```text
     91 |     db.ref("rooms_meta").once("value").then(() => { initialRooms = false; });
     92 | 
>>   93 |     db.ref("rooms_meta").on("child_removed", (snap) => {
     94 |       const r = snap.val() || {};
     95 |       recordLedgerEvent(`حذف غرفة: ${r.name || snap.key}`, "");
     96 |     });
```

<!-- PAGE 16 -->
### صفحة 16


#### [7] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **102**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    100 |     const db = getDb();
    101 |     if (!db) return Promise.resolve();
>>  102 |     return db.ref("project_dev_ledger").push({
    103 |       title: String(title || "تحديث هندسي"),
    104 |       details: String(details || ""),
    105 |       by: getMe().name,
```

#### [8] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **133**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    131 |         db.ref("profiles").once("value"),
    132 |         db.ref("rooms_meta").once("value"),
>>  133 |         db.ref("banned_users").once("value"),
    134 |         db.ref("muted_users").once("value"),
    135 |         db.ref("admin_reports").once("value"),
    136 |         db.ref("system_settings").once("value"),
```

#### [9] `MOD-BYPASS-RISK` — مستوى الخطورة: **HIGH** — السطر **134**
- **الفئة:** العقوبات والصيانة
- **الوصف:** منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد
- **التوصية:** راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة.
```text
    132 |         db.ref("rooms_meta").once("value"),
    133 |         db.ref("banned_users").once("value"),
>>  134 |         db.ref("muted_users").once("value"),
    135 |         db.ref("admin_reports").once("value"),
    136 |         db.ref("system_settings").once("value"),
    137 |         db.ref("admin_logs").limitToLast(25).once("value"),
```

#### [10] `AUTH-WINDOW-TRUST` — مستوى الخطورة: **HIGH** — السطر **145**
- **الفئة:** التحقق من الصلاحيات
- **الوصف:** الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي
- **التوصية:** تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس.
```text
    143 |       liveStats.totalProfiles = profValues.length;
    144 |       profValues.forEach(u => {
>>  145 |         const r = u.rank || "member";
    146 |         liveStats.ranksBreakdown[r] = (liveStats.ranksBreakdown[r] || 0) + 1;
    147 |       });
    148 | 
```

#### [11] `DB-WRITE-OPEN` — مستوى الخطورة: **MEDIUM** — السطر **234**
- **الفئة:** كتابة قاعدة البيانات
- **الوصف:** عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)
- **التوصية:** تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة.
```text
    232 |     document.body.appendChild(a);
    233 |     a.click();
>>  234 |     a.remove();
    235 |     URL.revokeObjectURL(url);
    236 |   }
    237 | 
```

#### [12] `SEC-XSS-INNERHTML` — مستوى الخطورة: **HIGH** — السطر **302**
- **الفئة:** الأمان والواجهات (XSS)
- **الوصف:** إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم
- **التوصية:** تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء.
```text
    300 |   async function renderBlueprintTab(container) {
    301 |     if (!container) return;
>>  302 |     container.innerHTML = `
    303 |       <div class="cc-acp-card" style="border-color:rgba(37,99,235,0.4) !important;">
    304 |         <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
    305 |           <div>
```
