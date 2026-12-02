const UIOrganizerModule = {
    isDark: false,

    init() {
        const apply = () => {
            document.documentElement.setAttribute("dir", "rtl");
            document.body.setAttribute("dir", "rtl");
            this.renderLoginScreen();
            this.fixChatColumnsRTL();
        };
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", apply);
        } else {
            apply();
        }
    },

    renderLoginScreen() {
        const loginScreen = document.getElementById("login-screen");
        if (!loginScreen) return;

        loginScreen.innerHTML = `
            <div style="width:100%;display:flex;flex-direction:column;align-items:center;">
                <div class="cc-landing-header">
                    <h2 style="margin:0 0 6px;font-size:24px;font-weight:800;">💎 شات النخبة VIP</h2>
                    <p style="margin:0;font-size:13px;opacity:0.92;">شات عربي مميز للتعارف والدردشة في أجواء محترمة وآمنة وسهلة الاستخدام بدون تعقيد.</p>
                </div>

                <div class="cc-auth-card">
                    <h3 style="margin:0 0 4px;font-size:22px;font-weight:800;color:#1e293b;">أهلاً بعودتك</h3>
                    <p style="margin:0;font-size:12px;color:#64748b;">سجّل دخولك الآن وشارك في الحديث</p>

                    <div class="cc-auth-tabs">
                        <button type="button" id="auth-tab-login" class="cc-auth-tab active" onclick="UIOrganizerModule.switchTab('login', this)">عضو</button>
                        <button type="button" id="auth-tab-guest" class="cc-auth-tab" onclick="UIOrganizerModule.switchTab('guest', this)">زائر</button>
                        <button type="button" id="auth-tab-register" class="cc-auth-tab" onclick="UIOrganizerModule.switchTab('register', this)">عضوية جديدة</button>
                    </div>

                    <form id="form-login" onsubmit="event.preventDefault(); if(typeof handleMemberLogin==='function') handleMemberLogin(event);">
                        <input id="login-email" type="email" required class="cc-input" placeholder="البريد الإلكتروني...">
                        <input id="login-pass" type="password" required class="cc-input" placeholder="كلمة المرور...">
                        <button type="submit" class="cc-btn-primary">↪ دخول</button>
                    </form>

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
                        <input id="reg-sec-q" type="text" value="ما هو لونك المفضل؟" class="cc-input">
                        <input id="reg-sec-a" type="text" value="أزرق" class="cc-input">
                        <button type="submit" class="cc-btn-primary">✨ إنشاء العضوية والدخول</button>
                    </form>

                    <div style="margin:12px 0;font-size:12px;color:#94a3b8;">أو</div>

                    <div style="display:flex;gap:8px;">
                        <button type="button" class="cc-btn-orange" onclick="if(typeof handleGoogleLogin==='function') handleGoogleLogin()">🌐 الدخول السريع بحساب Google</button>
                        <button type="button" style="flex:1;padding:10px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;color:#1e293b;font-weight:700;font-size:13px;cursor:pointer;" onclick="UIOrganizerModule.switchTab('guest', document.getElementById('auth-tab-guest'))">👤 دخول زائر</button>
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

    fixChatColumnsRTL() {
        const checkReady = setInterval(() => {
            const centerChat = document.getElementById("center-chat");
            const usersList = document.getElementById("online-users-list");
            if (!centerChat || !usersList) return;
            clearInterval(checkReady);

            // 1. إخفاء الحائط والمتجر افتراضياً حتى لا يزاحما الشات
            const wall = document.getElementById("center-wall");
            const shop = document.getElementById("center-shop");
            if (wall) wall.classList.add("hidden");
            if (shop) shop.classList.add("hidden");

            // 2. ضبط الحاوية الرئيسية وتحديد عمود الأعضاء (يمين) وعمود الغرف القديم (مخفي)
            const grid = centerChat.parentElement;
            if (grid) grid.id = "cc-main-grid";

            const usersCol = usersList.parentElement;
            if (usersCol && usersCol !== grid) {
                usersCol.id = "cc-right-users-col";
            }

            const roomsList = document.getElementById("rooms-list-container");
            const roomsCol = roomsList ? roomsList.parentElement : null;
            if (roomsCol && roomsCol !== grid) {
                roomsCol.id = "cc-old-rooms-col";
            }

            // 3. شريط الدوائر العلوي + شريط التنقل السفلي الواحد
            
        // نقل شريط القصص والمايكات داخل #center-chat وطي المايكات افتراضياً
        const stories = document.getElementById("stories-bar");
        const mics = document.getElementById("voice-mics-bar");
        const envs = document.getElementById("envelopes-bar");
        if (mics) {
            mics.classList.add("collapsed");
            centerChat.prepend(mics);
        }
        if (envs) centerChat.prepend(envs);
        if (stories) centerChat.prepend(stories);

        // ترتيب الأعمدة في الـ DOM: المتصلون على اليمين ثم الشات بعرض كامل على اليسار
        if (grid && usersCol && usersCol !== grid) {
            grid.prepend(centerChat);
            grid.prepend(usersCol);
        }

            this.renderTopCirclesBar(centerChat);
            this.injectSingleBottomDock();
        }, 300);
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
        const topUsers = profiles
            .filter(u => u && u.name)
            .sort((a, b) => ((b.rubies || 0) * 100 + (b.coins || 0)) - ((a.rubies || 0) * 100 + (a.coins || 0)))
            .slice(0, 12);

        topUsers.forEach(u => {
            const isVip = ["founder", "owner", "co_owner", "super_admin", "admin", "vip_diamond", "vip_gold"].includes(u.rank);
            const item = document.createElement("div");
            item.className = "cc-circle-badge-item";
            item.onclick = () => { if (typeof openProfileModal === "function") openProfileModal(u.uid); };
            item.innerHTML = `
                <div class="cc-circle-ring ${isVip ? 'vip' : 'rich'}">
                    <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}">
                    <span class="cc-circle-tag">${isVip ? 'VIP' : '🪙 ' + (u.coins || 0)}</span>
                </div>
                <div class="cc-circle-name">${u.name}</div>
            `;
            bar.appendChild(item);
        });
    },

    injectSingleBottomDock() {
        document.querySelectorAll("#cc-bottom-dock").forEach(el => el.remove());
        const dock = document.createElement("div");
        dock.id = "cc-bottom-dock";
        dock.innerHTML = `
            <button class="cc-dock-btn" onclick="document.getElementById('cc-right-users-col')?.classList.toggle('collapsed')"><span>👥</span><span>المتصلون</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.showCenterSection('chat')"><span>💬</span><span>الشات</span></button>
            <button class="cc-dock-btn" onclick="if(typeof CodyModalsSuite!=='undefined') CodyModalsSuite.openRoomsBrowser()"><span>🏠</span><span>الغرف</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.showCenterSection('wall')"><span>📰</span><span>المنشورات</span></button>
            <button class="cc-dock-btn" onclick="if(typeof openLeaderboardModal==='function') openLeaderboardModal()"><span>🏆</span><span>النجوم</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.showCenterSection('shop')"><span>🏪</span><span>المتجر</span></button>
            <button class="cc-dock-btn" onclick="if(typeof openGamesHub==='function') openGamesHub()"><span>🎮</span><span>الألعاب</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.toggleTheme()"><span>🌓</span><span>السمات</span></button>
            <button class="cc-dock-btn" onclick="document.getElementById('voice-mics-bar')?.classList.toggle('collapsed')"><span>🎙️</span><span>المايكات</span></button>
            <button class="cc-dock-btn settings-highlight" onclick="if(typeof openProfileModal==='function' && currentUser) openProfileModal(currentUser.uid)"><span>👤</span><span>ملفي</span></button>
        `;
        document.body.appendChild(dock);
    },

    showCenterSection(sec) {
        ["chat", "wall", "shop"].forEach(s => {
            const el = document.getElementById(`center-${s}`);
            if (el) el.classList.toggle("hidden", s !== sec);
        });
    },

    toggleTheme() {
        this.isDark = !this.isDark;
        document.body.classList.toggle("dark-theme", this.isDark);
    }
};

UIOrganizerModule.init();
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

// === تنظيف العمود الأيمن وإزالة أي عناصر قديمة متبقية تحته أو بجانبه ===
setTimeout(() => {
    const grid = document.getElementById("cc-main-grid");
    const usersCol = document.getElementById("cc-right-users-col");
    const centerChat = document.getElementById("center-chat");
    if (!grid || !usersCol || !centerChat) return;

    // 1. إخفاء أي عمود ثالث قديم داخل الشبكة الرئيسية (مثل عمود الغرف القديم)
    Array.from(grid.children).forEach(child => {
        if (child !== usersCol && child !== centerChat && child.id !== "center-wall" && child.id !== "center-shop") {
            child.style.setProperty("display", "none", "important");
        }
    });

    // 2. إخفاء أي عناصر قديمة تحت قائمة المتواجدين داخل العمود الأيمن
    const onlineList = document.getElementById("online-users-list");
    if (onlineList) {
        let foundList = false;
        Array.from(usersCol.children).forEach(el => {
            if (el === onlineList || el.contains(onlineList)) {
                foundList = true;
            } else if (foundList) {
                el.style.setProperty("display", "none", "important");
            }
        });
    }
}, 900);
