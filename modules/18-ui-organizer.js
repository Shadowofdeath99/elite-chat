const UIOrganizerModule = {
    isDark: false,

    init() {
        const apply = () => {
            this.renderLoginScreen();
            this.enhanceChatWorkspace();
        };
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", apply);
        } else {
            apply();
        }
    },

    // === المرحلة 1: شاشة الدخول والهبوط مع ربط الدوال الحقيقية ===
    renderLoginScreen() {
        const loginScreen = document.getElementById("login-screen");
        if (!loginScreen) return;

        loginScreen.innerHTML = `
            <div style="width:100%;display:flex;flex-direction:column;align-items:center;">
                <div class="cc-landing-header">
                    <h2 style="margin:0 0 6px;font-size:24px;font-weight:800;">💎 شات النخبة VIP</h2>
                    <p style="margin:0;font-size:13px;opacity:0.92;">شات عربي مميز للتعارف والدردشة بين الشباب والبنات في أجواء محترمة وآمنة وسهلة الاستخدام عبر الجوال والكمبيوتر بدون تعقيد.</p>
                </div>

                <div class="cc-auth-card">
                    <h3 style="margin:0 0 4px;font-size:22px;font-weight:800;color:#1e293b;">أهلاً بعودتك</h3>
                    <p style="margin:0;font-size:12px;color:#64748b;">سجّل دخولك الآن وشارك في الحديث</p>

                    <div class="cc-auth-tabs">
                        <button type="button" id="auth-tab-login" class="cc-auth-tab active" onclick="UIOrganizerModule.switchTab('login', this)">عضو</button>
                        <button type="button" id="auth-tab-guest" class="cc-auth-tab" onclick="UIOrganizerModule.switchTab('guest', this)">زائر</button>
                        <button type="button" id="auth-tab-register" class="cc-auth-tab" onclick="UIOrganizerModule.switchTab('register', this)">عضوية جديدة</button>
                    </div>

                    <!-- فورم دخول العضو -->
                    <form id="form-login" onsubmit="event.preventDefault(); if(typeof handleMemberLogin==='function') handleMemberLogin(event);">
                        <input id="login-email" type="email" required class="cc-input" placeholder="البريد الإلكتروني...">
                        <input id="login-pass" type="password" required class="cc-input" placeholder="كلمة المرور...">
                        <button type="submit" class="cc-btn-primary">↪ دخول</button>
                    </form>

                    <!-- فورم دخول الزائر -->
                    <form id="form-guest" style="display:none;" onsubmit="event.preventDefault(); if(typeof handleGuestEntry==='function') handleGuestEntry(event);">
                        <input id="guest-name" type="text" required class="cc-input" placeholder="اكتب اسماً مستعاراً للدخول...">
                        <div style="display:flex;gap:8px;">
                            <select id="guest-gender" class="cc-input" style="flex:1;">
                                <option value="male">ذكر 👨</option>
                                <option value="female">أنثى 👩</option>
                            </select>
                            <input id="guest-age" type="number" min="18" max="80" value="25" class="cc-input" style="flex:1;" placeholder="العمر">
                        </div>
                        <button type="submit" class="cc-btn-primary">⚡ دخول زائر</button>
                    </form>

                    <!-- فورم عضوية جديدة -->
                    <form id="form-register" style="display:none;" onsubmit="event.preventDefault(); if(typeof handleMemberRegister==='function') handleMemberRegister(event);">
                        <input id="reg-name" type="text" required class="cc-input" placeholder="الاسم المستعار...">
                        <input id="reg-email" type="email" required class="cc-input" placeholder="البريد الإلكتروني...">
                        <input id="reg-pass" type="password" required class="cc-input" placeholder="كلمة المرور...">
                        <div style="display:flex;gap:8px;">
                            <select id="reg-gender" class="cc-input" style="flex:1;">
                                <option value="male">ذكر 👨</option>
                                <option value="female">أنثى 👩</option>
                            </select>
                            <input id="reg-age" type="number" min="18" max="80" value="25" class="cc-input" style="flex:1;" placeholder="العمر">
                        </div>
                        <input id="reg-sec-q" type="text" value="ما هو لونك المفضل؟" class="cc-input" placeholder="سؤال الأمان...">
                        <input id="reg-sec-a" type="text" value="أزرق" class="cc-input" placeholder="إجابة الأمان...">
                        <button type="submit" class="cc-btn-primary">✨ إنشاء العضوية والدخول</button>
                    </form>

                    <div style="margin:12px 0;font-size:12px;color:#94a3b8;">أو</div>

                    <div style="display:flex;gap:8px;">
                        <button type="button" class="cc-btn-orange" onclick="if(typeof handleGoogleLogin==='function') handleGoogleLogin()">🌐 الدخول السريع بحساب Google</button>
                        <button type="button" style="flex:1;padding:10px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;color:#1e293b;font-weight:700;font-size:13px;cursor:pointer;" onclick="UIOrganizerModule.switchTab('guest', document.getElementById('auth-tab-guest'))">👤 دخول زائر</button>
                    </div>
                </div>

                <div class="cc-rooms-preview">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13px;font-weight:700;">
                        <span>الغرف النشطة الآن</span>
                        <span style="font-size:11px;opacity:0.85;">أرقام حية من الدردشة</span>
                    </div>
                    <div style="display:grid;gap:6px;font-size:13px;">
                        <div style="background:rgba(255,255,255,0.12);padding:8px 12px;border-radius:10px;display:flex;justify-content:space-between;">
                            <span>🏠 الغرفة العامة</span><span>مفتوحة الآن</span>
                        </div>
                        <div style="background:rgba(255,255,255,0.12);padding:8px 12px;border-radius:10px;display:flex;justify-content:space-between;">
                            <span>🏆 غرفة المسابقات والتحديات</span><span>مفتوحة الآن</span>
                        </div>
                        <div style="background:rgba(255,255,255,0.12);padding:8px 12px;border-radius:10px;display:flex;justify-content:space-between;">
                            <span>👑 غرفة النخبة VIP</span><span>مفتوحة الآن</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    switchTab(tab, btn) {
        document.querySelectorAll(".cc-auth-tab").forEach(b => b.classList.remove("active"));
        if (btn) btn.classList.add("active");
        ["login", "guest", "register"].forEach(t => {
            const el = document.getElementById(`form-${t}`);
            if (el) el.style.display = t === tab ? "block" : "none";
        });
    },

    // === المرحلة 2: الشريط العلوي والسفلي الموحد للدردشة ===
    enhanceChatWorkspace() {
        const chatScreen = document.getElementById("chat-screen") || document.getElementById("main-chat-screen");
        if (!chatScreen || document.getElementById("cc-top-bar")) return;

        const topBar = document.createElement("div");
        topBar.id = "cc-top-bar";
        topBar.style.cssText = "height:52px;background:var(--cc-header-bg,#546e86);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 12px;";
        topBar.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;">
                <button onclick="if(typeof CodyModalsSuite!=='undefined') CodyModalsSuite.toggleProfileDropdown()" style="background:transparent;border:none;color:#fff;cursor:pointer;font-size:12px;font-weight:700;">👤 ملفي</button>
                <button onclick="if(typeof CodyModalsSuite!=='undefined') CodyModalsSuite.openNotificationsModal()" style="background:transparent;border:none;color:#fff;cursor:pointer;font-size:12px;">🔔 إشعارات</button>
                <button onclick="if(typeof CodyModalsSuite!=='undefined') CodyModalsSuite.openPrivateInboxModal()" style="background:transparent;border:none;color:#fff;cursor:pointer;font-size:12px;">✉️ رسائل</button>
                <button onclick="UIOrganizerModule.toggleTheme()" style="background:transparent;border:none;color:#fff;cursor:pointer;font-size:12px;">🌓 السمات</button>
                <button onclick="location.reload()" style="background:transparent;border:none;color:#fff;cursor:pointer;font-size:12px;">🔄 تحديث</button>
            </div>
            <div style="font-weight:800;font-size:14px;">💎 شات النخبة VIP</div>
            <button onclick="UIOrganizerModule.toggleUsersDrawer()" style="background:rgba(255,255,255,0.15);border:none;color:#fff;padding:6px 12px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:700;">☰ المتصلون</button>
        `;
        chatScreen.prepend(topBar);
    },

    toggleUsersDrawer() {
        document.querySelectorAll(".right-sidebar, #right-sidebar, .users-sidebar, aside").forEach(el => {
            el.style.display = el.style.display === "none" ? "" : "none";
        });
    },

    toggleTheme() {
        this.isDark = !this.isDark;
        document.body.classList.toggle("dark-theme", this.isDark);
    }
};

UIOrganizerModule.init();

// === معالج دخول مباشر ومستقل يضمن عمل الأزرار بنسبة 100% ===
Object.assign(UIOrganizerModule, {
    async directMemberLogin() {
        const email = document.getElementById("login-email")?.value.trim();
        const pass = document.getElementById("login-pass")?.value;
        if (!email || !pass) return alert("⚠️ أدخل البريد الإلكتروني وكلمة المرور.");

        try {
            if (typeof handleMemberLogin === "function") {
                await handleMemberLogin({ preventDefault: () => {} });
            } else {
                await auth.signInWithEmailAndPassword(email, pass);
            }
        } catch (err) {
            alert("❌ خطأ في تسجيل الدخول: " + (err.message || err));
        }
    },

    async directGuestLogin() {
        const name = document.getElementById("guest-name")?.value.trim();
        if (!name) return alert("⚠️ اكتب اسماً مستعاراً للدخول.");
        try {
            if (typeof handleGuestEntry === "function") {
                await handleGuestEntry({ preventDefault: () => {} });
            } else {
                const cred = await auth.signInAnonymously();
                await db.ref(`profiles/${cred.user.uid}`).update({
                    uid: cred.user.uid,
                    name,
                    rank: "guest",
                    coins: 100,
                    rubies: 0,
                    status: "online"
                });
            }
        } catch (err) {
            alert("❌ خطأ في دخول الزائر: " + (err.message || err));
        }
    }
});

// ربط النماذج بالمعالج المباشر عند تحميل الصفحة
setTimeout(() => {
    const loginForm = document.getElementById("form-login");
    if (loginForm) {
        loginForm.onsubmit = (e) => { e.preventDefault(); UIOrganizerModule.directMemberLogin(); };
    }
    const guestForm = document.getElementById("form-guest");
    if (guestForm) {
        guestForm.onsubmit = (e) => { e.preventDefault(); UIOrganizerModule.directGuestLogin(); };
    }
}, 500);

// مراقبة حالة الدخول لإخفاء شاشة الدخول وإظهار الشات فوراً
setTimeout(() => {
    if (typeof auth !== "undefined" && auth.onAuthStateChanged) {
        auth.onAuthStateChanged((user) => {
            if (user) {
                const ls = document.getElementById("login-screen");
                if (ls) {
                    ls.classList.add("hidden");
                    ls.style.setProperty("display", "none", "important");
                }
            }
        });
    }
}, 300);

// === المرحلة 2: تنظيم القوائم القابلة للطي وشريط التنقل السفلي ===
Object.assign(UIOrganizerModule, {
    initChatOrganizer() {
        const checkReady = setInterval(() => {
            const centerChat = document.getElementById("center-chat");
            if (!centerChat) return;
            clearInterval(checkReady);

            this.setupCollapsiblePanels();
            this.injectBottomDock();
        }, 400);
    },

    setupCollapsiblePanels() {
        // طي قائمة الغرف الجانبية افتراضياً لتوسيع الشات وإمكانية فتحها من الشريط السفلي
        const roomsList = document.getElementById("rooms-list-container");
        const roomsAside = roomsList ? roomsList.closest("aside, div[class*='w-']") : null;
        if (roomsAside && roomsAside.id !== "center-chat") {
            roomsAside.id = "cc-rooms-drawer";
            roomsAside.classList.add("cc-collapsed-panel");
        }

        const usersList = document.getElementById("online-users-list");
        const usersAside = usersList ? usersList.closest("aside, div[class*='w-']") : null;
        if (usersAside && usersAside.id !== "center-chat") {
            usersAside.id = "cc-users-drawer";
        }

        // طي شريط المايكات افتراضياً مع زر فتح/طي سريع
        const micsBar = document.getElementById("voice-mics-bar");
        if (micsBar) {
            micsBar.classList.add("cc-collapsed-panel");
        }
    },

    togglePanelById(id) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("cc-collapsed-panel");
    },

    injectBottomDock() {
        if (document.getElementById("cc-bottom-dock")) return;
        const dock = document.createElement("div");
        dock.id = "cc-bottom-dock";
        dock.innerHTML = `
            <button class="cc-dock-btn" onclick="UIOrganizerModule.togglePanelById('cc-users-drawer')"><span>👥</span><span>المتصلون</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.togglePanelById('cc-rooms-drawer')"><span>🏠</span><span>الغرف</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.togglePanelById('voice-mics-bar')"><span>🎙️</span><span>المايكات</span></button>
            <button class="cc-dock-btn" onclick="if(typeof switchCenterView==='function') switchCenterView('wall')"><span>📰</span><span>الحائط</span></button>
            <button class="cc-dock-btn" onclick="if(typeof openLeaderboardModal==='function') openLeaderboardModal(); else document.getElementById('leaderboard-modal')?.classList.remove('hidden')"><span>🏆</span><span>النجوم</span></button>
            <button class="cc-dock-btn" onclick="if(typeof switchCenterView==='function') switchCenterView('shop')"><span>🏪</span><span>المتجر</span></button>
            <button class="cc-dock-btn" onclick="if(typeof openGamesHub==='function') openGamesHub(); else document.getElementById('games-hub-modal')?.classList.remove('hidden')"><span>🎮</span><span>الألعاب</span></button>
            <button class="cc-dock-btn settings-highlight" onclick="if(typeof openProfileModal==='function' && currentUser) openProfileModal(currentUser.uid)"><span>⚙️</span><span>ملفي</span></button>
        `;
        document.body.appendChild(dock);
    }
});

UIOrganizerModule.initChatOrganizer();

// === ضبط التوزيع العربي RTL (الأعضاء يمين، الشات وسط، الغرف/الأخبار يسار) + شريط الدوائر العلوي ===
Object.assign(UIOrganizerModule, {
    applyArabicRTLLayout() {
        document.documentElement.setAttribute("dir", "rtl");
        document.body.setAttribute("dir", "rtl");

        const centerChat = document.getElementById("center-chat");
        if (!centerChat) return;

        // وضع علامة على الحاوية الأم لتفعيل ترتيب Flexbox RTL
        const mainParent = centerChat.parentElement;
        if (mainParent) {
            mainParent.id = "chat-workspace-rtl";
        }

        // تحديد قائمة الأعضاء (يمين) وقائمة الغرف/المنشورات (يسار)
        const usersList = document.getElementById("online-users-list");
        const usersDrawer = usersList ? usersList.closest("aside, div[class*='w-']") : null;
        if (usersDrawer && usersDrawer !== mainParent && usersDrawer !== centerChat) {
            usersDrawer.id = "cc-users-drawer";
            usersDrawer.classList.remove("cc-collapsed-panel"); // مفتوحة على اليمين افتراضياً
        }

        const roomsList = document.getElementById("rooms-list-container");
        const roomsDrawer = roomsList ? roomsList.closest("aside, div[class*='w-']") : null;
        if (roomsDrawer && roomsDrawer !== mainParent && roomsDrawer !== centerChat) {
            roomsDrawer.id = "cc-rooms-drawer";
        }

        this.renderTopCirclesBar(centerChat);
    },

    async renderTopCirclesBar(centerChat) {
        if (document.getElementById("cc-top-circles-bar")) return;
        const bar = document.createElement("div");
        bar.id = "cc-top-circles-bar";
        bar.innerHTML = `<span style="font-size:11px;font-weight:800;color:var(--cc-muted);white-space:nowrap;">👑 النخبة والأثرياء:</span>`;
        centerChat.prepend(bar);

        if (typeof db === "undefined") return;
        const snap = await db.ref("profiles").limitToFirst(30).once("value");
        const profiles = snap.val() ? Object.values(snap.val()) : [];

        // ترتيب حسب الثراء (ذهب + روبي) والرتب VIP
        const topUsers = profiles
            .filter(u => u && u.name)
            .sort((a, b) => ((b.rubies || 0) * 100 + (b.coins || 0)) - ((a.rubies || 0) * 100 + (a.coins || 0)))
            .slice(0, 12);

        topUsers.forEach(u => {
            const isVip = ["founder", "owner", "co_owner", "super_admin", "admin", "vip_diamond", "vip_gold"].includes(u.rank);
            const item = document.createElement("div");
            item.className = "cc-circle-badge-item";
            item.onclick = () => {
                if (typeof openProfileModal === "function") openProfileModal(u.uid);
            };
            item.innerHTML = `
                <div class="cc-circle-ring ${isVip ? 'vip' : 'rich'}">
                    <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}" alt="${u.name}">
                    <span class="cc-circle-tag">${isVip ? 'VIP' : '🪙 ' + (u.coins || 0)}</span>
                </div>
                <div class="cc-circle-name">${u.name}</div>
            `;
            bar.appendChild(item);
        });
    }
});

setTimeout(() => UIOrganizerModule.applyArabicRTLLayout(), 700);
