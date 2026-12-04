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


    ensureLoginScreenStyles() {
        if (document.getElementById("cc-login-landing-styles")) return;
        const style = document.createElement("style");
        style.id = "cc-login-landing-styles";
        style.textContent = `
            #login-screen {
                position: fixed !important;
                inset: 0 !important;
                z-index: 9990 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                padding: 20px 14px !important;
                overflow-y: auto !important;
                background:
                    radial-gradient(circle at 20% 15%, rgba(245, 158, 11, 0.16), transparent 40%),
                    radial-gradient(circle at 80% 10%, rgba(59, 130, 246, 0.18), transparent 42%),
                    linear-gradient(160deg, #090d16 0%, #111827 55%, #0b1120 100%) !important;
            }
            #login-screen.hidden {
                display: none !important;
            }
            .cc-login-wrapper {
                width: 100% !important;
                max-width: 440px !important;
                margin: auto !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: stretch !important;
                gap: 14px !important;
            }
            .cc-landing-header {
                text-align: center !important;
                color: #f8fafc !important;
                padding: 16px 18px !important;
                border-radius: 18px !important;
                background: rgba(15, 23, 42, 0.72) !important;
                border: 1px solid rgba(148, 163, 184, 0.22) !important;
                box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35) !important;
                backdrop-filter: blur(10px);
            }
            .cc-auth-card {
                width: 100% !important;
                background: #ffffff !important;
                color: #0f172a !important;
                border-radius: 20px !important;
                padding: 22px 20px !important;
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45) !important;
                border: 1px solid rgba(226, 232, 240, 0.9) !important;
                box-sizing: border-box !important;
            }
            .cc-auth-tabs {
                display: grid !important;
                grid-template-columns: repeat(3, 1fr) !important;
                gap: 6px !important;
                margin: 14px 0 16px !important;
                padding: 5px !important;
                border-radius: 14px !important;
                background: #f1f5f9 !important;
            }
            .cc-auth-tab {
                padding: 9px 10px !important;
                border: none !important;
                border-radius: 10px !important;
                background: transparent !important;
                color: #475569 !important;
                font-weight: 800 !important;
                font-size: 13px !important;
                cursor: pointer !important;
                transition: all 0.2s ease !important;
            }
            .cc-auth-tab.active {
                background: #1d4ed8 !important;
                color: #ffffff !important;
                box-shadow: 0 4px 12px rgba(29, 78, 216, 0.28) !important;
            }
            #login-screen form {
                display: flex !important;
                flex-direction: column !important;
                gap: 10px !important;
            }
            #login-screen form[style*="display: none"],
            #login-screen form[style*="display:none"] {
                display: none !important;
            }
            .cc-input {
                width: 100% !important;
                padding: 11px 13px !important;
                border-radius: 12px !important;
                border: 1px solid #cbd5e1 !important;
                background: #f8fafc !important;
                color: #0f172a !important;
                font-size: 13px !important;
                font-weight: 600 !important;
                outline: none !important;
                box-sizing: border-box !important;
            }
            .cc-input:focus {
                border-color: #2563eb !important;
                background: #ffffff !important;
                box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14) !important;
            }
            .cc-btn-primary {
                width: 100% !important;
                padding: 11px 14px !important;
                border: none !important;
                border-radius: 12px !important;
                background: linear-gradient(135deg, #2563eb, #1d4ed8) !important;
                color: #ffffff !important;
                font-weight: 800 !important;
                font-size: 14px !important;
                cursor: pointer !important;
                box-shadow: 0 8px 18px rgba(37, 99, 235, 0.28) !important;
            }
            .cc-btn-primary:hover {
                filter: brightness(1.06);
            }
            .cc-btn-orange {
                flex: 1.3 !important;
                padding: 10px 12px !important;
                border: none !important;
                border-radius: 12px !important;
                background: linear-gradient(135deg, #f97316, #ea580c) !important;
                color: #ffffff !important;
                font-weight: 800 !important;
                font-size: 12.5px !important;
                cursor: pointer !important;
                box-shadow: 0 6px 14px rgba(234, 88, 12, 0.25) !important;
            }
        `;
        document.head.appendChild(style);
    },

    renderLoginScreen() {
        this.ensureLoginScreenStyles();
        const loginScreen = document.getElementById("login-screen");
        if (!loginScreen) return;

        loginScreen.innerHTML = `
            <div class="cc-login-wrapper">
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
        // إزالة أي شريط مفرود قديم إن وجد
        const oldBar = document.getElementById("cc-top-circles-bar");
        if (oldBar) oldBar.remove();

        const dropList = document.getElementById("cc-top-rich-dropdown-list");
        if (!dropList || (!window.CCDB && typeof db === "undefined")) return;

        try {
            const profilesRef = window.CCDB ? window.CCDB.ref("profiles") : window.__ccRef("profiles");
            const snap = profilesRef ? await profilesRef.limitToFirst(40).once("value") : null;
            const profiles = (snap && typeof snap.val === "function" && snap.val()) ? Object.values(snap.val()) : [];
            const topUsers = profiles
                .filter(u => u && u.name)
                .sort((a, b) => ((b.rubies || 0) * 100 + (b.coins || 0)) - ((a.rubies || 0) * 100 + (a.coins || 0)))
                .slice(0, 15);

            if (!topUsers.length) {
                dropList.innerHTML = `<div class="text-xs text-slate-500 text-center py-4">لا توجد بيانات للأثرياء حالياً.</div>`;
                return;
            }

            dropList.innerHTML = topUsers.map((u, idx) => {
                const isVip = ["founder", "owner", "co_owner", "super_admin", "admin", "vip_diamond", "vip_gold"].includes(u.rank);
                const safeUid = String(u.uid || "").replace(/['"\\]/g, "");
                const safeName = String(u.name || "عضو").replace(/</g, "&lt;").replace(/>/g, "&gt;");
                const avatar = u.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}`;
                const crownColor = idx === 0 ? "text-amber-300" : (idx === 1 ? "text-slate-350" : (idx === 2 ? "text-amber-600" : "text-slate-500"));

                return `
                    <div onclick="if(typeof openProfileModal==='function') { openProfileModal('${safeUid}'); UIOrganizerModule.toggleRichDropdown(); }" class="flex items-center justify-between p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 cursor-pointer transition">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <span class="text-xs font-black w-4 text-center ${crownColor}">${idx + 1}</span>
                            <div class="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 overflow-hidden shrink-0">
                                <img src="${avatar}" class="w-full h-full object-cover">
                            </div>
                            <div class="truncate">
                                <div class="text-xs font-bold text-slate-200 truncate">${safeName}</div>
                                <div class="text-[10px] text-amber-400 font-bold">🪙 ${u.coins || 0} ذهب • 💎 ${u.rubies || 0} روبي</div>
                            </div>
                        </div>
                        <span class="text-[10px] px-2 py-0.5 rounded-full ${isVip ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-slate-700 text-slate-300'} font-bold">${isVip ? 'VIP' : 'عضو'}</span>
                    </div>
                `;
            }).join("");
        } catch (e) {
            dropList.innerHTML = `<div class="text-xs text-rose-400 text-center py-4">تعذر تحميل قائمة الأثرياء.</div>`;
        }
    },

    toggleRichDropdown(e) {
        if (e) e.stopPropagation();
        const menu = document.getElementById("cc-top-rich-dropdown-menu");
        if (!menu) return;
        const isHidden = menu.classList.contains("hidden");
        document.querySelectorAll(".cc-popover-menu").forEach(m => m.classList.add("hidden"));
        if (isHidden) {
            menu.classList.remove("hidden");
            const centerChat = document.getElementById("center-chat");
            if (centerChat) this.renderTopCirclesBar(centerChat);
        } else {
            menu.classList.add("hidden");
        }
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

    // 2. ضمان إظهار عمود المتصلين وإخفاء أي عناصر قديمة تحته فقط
    usersCol.classList.remove("hidden", "collapsed");
    usersCol.style.setProperty("display", "flex", "important");
    usersCol.style.setProperty("min-width", "240px", "important");
    const onlineList = document.getElementById("online-users-list");
    if (onlineList) {
        onlineList.style.setProperty("display", "block", "important");
        onlineList.style.setProperty("min-height", "120px", "important");
        let foundList = false;
        Array.from(usersCol.children).forEach(el => {
            if (el === onlineList || el.contains(onlineList)) {
                foundList = true;
            } else if (foundList) {
                el.style.setProperty("display", "none", "important");
            }
        });
    }
    if (typeof window.renderOnlineUsersList === "function") {
        window.renderOnlineUsersList();
    }
}, 900);

// === إصلاح جذري لشريط الإدخال: اللون اللبني/الأبيض + إزالة الفراغ + مسح النص بعد الإرسال ===
(function () {
  function fixChatInputBarAndClear() {
    const input = document.getElementById("chat-msg-input") || document.querySelector("input[placeholder*='رسالتك'], textarea[placeholder*='رسالتك']");
    if (!input) return;

    const isDark = document.body.classList.contains("dark-theme");

    if (!isDark) {
      input.style.setProperty("background", "#ffffff", "important");
      input.style.setProperty("background-color", "#ffffff", "important");
      input.style.setProperty("color", "#0f172a", "important");
      input.style.setProperty("border", "1.5px solid #93c5fd", "important");
      input.style.setProperty("border-radius", "12px", "important");
      input.style.setProperty("box-shadow", "0 2px 6px rgba(59, 153, 216, 0.08)", "important");
    }

    let bar = input.parentElement;
    while (bar && bar.parentElement && bar.offsetHeight < 140 && bar.parentElement.tagName !== "BODY" && bar.parentElement.id !== "cc-main-grid" && bar.parentElement.id !== "center-chat") {
      if (bar.parentElement.offsetHeight > 220) break;
      bar = bar.parentElement;
    }

    if (bar && !isDark) {
      const elementsToLighten = [bar, ...bar.querySelectorAll("div, form, section")];
      elementsToLighten.forEach((el) => {
        if (el === input || el.tagName === "BUTTON") return;
        const bg = window.getComputedStyle(el).backgroundColor;
        if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
          const rgb = bg.match(/\d+/g);
          if (rgb && (Number(rgb[0]) + Number(rgb[1]) + Number(rgb[2])) < 350) {
            el.style.setProperty("background", el === bar ? "linear-gradient(180deg, #eef7fd 0%, #dff0fb 100%)" : "transparent", "important");
            el.style.setProperty("background-color", el === bar ? "#e6f3fc" : "transparent", "important");
          }
        }
      });

      bar.style.setProperty("background", "linear-gradient(180deg, #eef7fd 0%, #dff0fb 100%)", "important");
      bar.style.setProperty("border-top", "1px solid #bae0f7", "important");
      bar.style.setProperty("color", "#1e3a5f", "important");

      bar.querySelectorAll("label, span, select").forEach((el) => {
        if (el.tagName === "SELECT") {
          el.style.setProperty("background-color", "#ffffff", "important");
          el.style.setProperty("color", "#0f172a", "important");
          el.style.setProperty("border", "1px solid #93c5fd", "important");
          el.style.setProperty("border-radius", "6px", "important");
        } else if (!el.querySelector("i")) {
          el.style.setProperty("color", "#1e3a5f", "important");
        }
      });
    }

    if (bar) {
      const style = window.getComputedStyle(bar);
      if (style.position === "fixed" || style.position === "absolute") {
        bar.style.setProperty("bottom", "46px", "important");
        bar.style.setProperty("margin-bottom", "0px", "important");
      } else {
        bar.style.setProperty("margin-bottom", "0px", "important");
        bar.style.setProperty("padding-bottom", "8px", "important");
        let sibling = bar.nextElementSibling;
        while (sibling) {
          if (sibling.id !== "cc-bottom-dock" && !sibling.querySelector("input, button") && sibling.innerText.trim() === "") {
            sibling.style.setProperty("display", "none", "important");
          }
          sibling = sibling.nextElementSibling;
        }
      }

      const msgBox = document.getElementById("messages-container");
      if (msgBox) {
        const barRect = bar.getBoundingClientRect();
        const msgRect = msgBox.getBoundingClientRect();
        if (barRect.top > msgRect.top + 80) {
          msgBox.style.setProperty("height", (barRect.top - msgRect.top) + "px", "important");
          msgBox.style.setProperty("max-height", (barRect.top - msgRect.top) + "px", "important");
        }
      }
    }

    if (!input.dataset.ccAutoClearAttached) {
      input.dataset.ccAutoClearAttached = "1";
      const clearInputSoon = () => {
        setTimeout(() => {
          if (input.value && input.value.trim() !== "") {
            input.value = "";
            input.dispatchEvent(new Event("input", { bubbles: true }));
          }
        }, 60);
      };

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) clearInputSoon();
      });

      const form = input.closest("form");
      if (form) form.addEventListener("submit", clearInputSoon);

      if (bar) {
        bar.querySelectorAll("button").forEach((btn) => {
          if (btn.type === "submit" || btn.innerHTML.includes("paper-plane") || btn.innerHTML.includes("send")) {
            btn.addEventListener("click", clearInputSoon);
          }
        });
      }
    }
  }

  setTimeout(fixChatInputBarAndClear, 150);
  window.addEventListener("resize", fixChatInputBarAndClear);
})();


// === ضبط موضع عمود المتصلين على اليمين مع دعم الطي والفرد الكامل ===
(function enforceRightUsersCol() {
  function ensureStyles() {
    if (document.getElementById("cc-collapsible-arabic-layout")) return;
    const style = document.createElement("style");
    style.id = "cc-collapsible-arabic-layout";
    style.textContent = `
      #cc-main-grid {
        display: flex !important;
        flex-direction: row !important;
        direction: rtl !important;
        width: 100% !important;
        overflow: hidden !important;
      }
      #cc-right-users-col {
        width: 268px !important;
        min-width: 240px !important;
        max-width: 290px !important;
        flex-shrink: 0 !important;
        order: 1 !important;
        transition: width 0.22s ease, min-width 0.22s ease, max-width 0.22s ease, opacity 0.2s ease !important;
      }
      #cc-right-users-col.collapsed {
        width: 0 !important;
        min-width: 0 !important;
        max-width: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        border: 0 !important;
        overflow: hidden !important;
        opacity: 0 !important;
      }
      #center-chat {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        order: 2 !important;
      }
      #voice-mics-bar.collapsed,
      #stories-bar.collapsed,
      #envelopes-bar.collapsed {
        display: none !important;
      }
      .cc-collapse-pill {
        background: rgba(15, 23, 42, 0.78);
        color: #e2e8f0;
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 9999px;
        padding: 2px 9px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .cc-collapse-pill:hover {
        background: rgba(30, 41, 59, 0.96);
        color: #ffffff;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureCollapseControls() {
    ensureStyles();
    const usersCol = document.getElementById("cc-right-users-col");
    const centerChat = document.getElementById("center-chat");

    if (usersCol && !document.getElementById("cc-toggle-users-btn")) {
      const headerRow = usersCol.querySelector("div");
      if (headerRow) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "cc-toggle-users-btn";
        btn.className = "cc-collapse-pill";
        btn.title = "طي أو إظهار قائمة المتصلين";
        btn.innerText = "طي ⇄";
        btn.onclick = (e) => {
          e.stopPropagation();
          const isCollapsed = usersCol.classList.toggle("collapsed");
          btn.innerText = isCollapsed ? "فتح ⇄" : "طي ⇄";
        };
        headerRow.appendChild(btn);
      }
    }

    if (centerChat && !document.getElementById("cc-top-bars-toggle-wrap")) {
      const wrap = document.createElement("div");
      wrap.id = "cc-top-bars-toggle-wrap";
      wrap.style.cssText = "display:flex;gap:6px;align-items:center;padding:6px 10px 2px;flex-wrap:wrap;";
      wrap.innerHTML = `
        <button type="button" class="cc-collapse-pill" onclick="document.getElementById('stories-bar')?.classList.toggle('collapsed')">📌 القصص</button>
        <button type="button" class="cc-collapse-pill" onclick="document.getElementById('voice-mics-bar')?.classList.toggle('collapsed')">🎙️ المايكات</button>
        <button type="button" class="cc-collapse-pill" onclick="document.getElementById('envelopes-bar')?.classList.toggle('collapsed')">✉️ الظروف</button>
      `;
      centerChat.prepend(wrap);
    }
  }

  function applyLayout() {
    const grid = document.getElementById("cc-main-grid");
    const usersCol = document.getElementById("cc-right-users-col");
    const centerChat = document.getElementById("center-chat");
    if (!grid || !usersCol || !centerChat) return;

    ensureCollapseControls();

    usersCol.classList.remove("hidden");
    usersCol.style.setProperty("display", "flex", "important");
    usersCol.style.setProperty("flex-direction", "column", "important");
    usersCol.style.setProperty("visibility", "visible", "important");

    if (typeof window.renderOnlineUsersList === "function") {
      window.renderOnlineUsersList();
    }
  }

  setTimeout(applyLayout, 350);
  setTimeout(applyLayout, 1100);
  window.addEventListener("resize", applyLayout);
})();

// === دمج بنر الخطوط واستغلال مساحته داخل منطقة الإدخال ===
(function compactFontBarIntoInput() {
  function packFontControls() {
    const msgInput = document.getElementById("chat-msg-input");
    const boldBtn = document.getElementById("fmt-bold-btn");
    const fontBar = boldBtn ? boldBtn.closest("div") : null;
    if (!msgInput) return;

    const form = msgInput.closest("form");

    if (fontBar && !fontBar.dataset.packedCompact) {
      fontBar.dataset.packedCompact = "1";
      fontBar.classList.remove("px-3", "py-1", "gap-1.5");
      fontBar.style.cssText = [
        "display:flex",
        "align-items:center",
        "justify-content:space-between",
        "gap:6px",
        "padding:2px 8px",
        "min-height:28px",
        "max-height:32px",
        "overflow:hidden",
        "font-size:11px"
      ].join(";");

      fontBar.querySelectorAll("span").forEach((sp) => {
        const t = sp.textContent.trim();
        if (t === "لون النص:" || t === "خلفية:") {
          sp.style.setProperty("display", "none", "important");
        }
      });

      fontBar.querySelectorAll("select, button, input").forEach((ctrl) => {
        ctrl.style.setProperty("height", "22px", "important");
        ctrl.style.setProperty("padding", "1px 6px", "important");
        ctrl.style.setProperty("font-size", "11px", "important");
      });
    }

    if (form) {
      form.style.setProperty("padding", "6px 8px", "important");
      form.style.setProperty("gap", "6px", "important");
    }

    msgInput.style.setProperty("flex", "1 1 auto", "important");
    msgInput.style.setProperty("min-width", "0", "important");
    msgInput.style.setProperty("height", "38px", "important");
    msgInput.style.setProperty("padding", "6px 12px", "important");
  }

  setTimeout(packFontControls, 350);
  setTimeout(packFontControls, 1100);
})();

// === إزالة شريط الخط من منطقة الإدخال وتكبير مستطيل الكتابة ===
(function expandChatInputOnly() {
  function applyInputExpansion() {
    const msgInput = document.getElementById("chat-msg-input");
    const boldBtn = document.getElementById("fmt-bold-btn");
    const fontBar = boldBtn ? boldBtn.closest("div") : null;

    if (fontBar) {
      fontBar.remove();
    }

    if (msgInput) {
      const form = msgInput.closest("form");
      if (form) {
        form.style.setProperty("padding", "8px 10px", "important");
        form.style.setProperty("gap", "8px", "important");

// === تثبيت مستطيل الكتابة في أقصى قاع الشاشة وفوقه شريط الأدوات الرفيع مباشرة ===
(function () {
  function forceBottomChatInputLayout() {
    const chatContainer = document.getElementById("center-chat");
    if (!chatContainer) return;

    const form = chatContainer.querySelector("form");
    if (!form) return;

    form.style.setProperty("position", "absolute", "important");
    form.style.setProperty("bottom", "46px", "important");
    form.style.setProperty("left", "0", "important");
    form.style.setProperty("right", "0", "important");
    form.style.setProperty("width", "100%", "important");
    form.style.setProperty("z-index", "20", "important");
    form.style.setProperty("background", "#ffffff", "important");
    form.style.setProperty("border-top", "1px solid #334155", "important");
    form.style.setProperty("padding", "10px 14px", "important");
    form.style.setProperty("box-sizing", "border-box", "important");

    const input = document.getElementById("chat-msg-input");
    if (input) {
      input.style.setProperty("flex", "1 1 auto", "important");
      input.style.setProperty("height", "46px", "important");
      input.style.setProperty("font-size", "15px", "important");
      input.style.setProperty("padding", "18px 16px", "important");
      input.style.setProperty("min-height", "72px", "important");
      input.style.setProperty("height", "72px", "important");
      input.style.setProperty("border-radius", "14px", "important");
      input.style.setProperty("background", "#ffffff", "important");
      input.style.setProperty("color", "#0f172a", "important");
      input.style.setProperty("border", "1.5px solid #475569", "important");
    }

    let toolbar = form.previousElementSibling;
    if (toolbar && (toolbar.id === "composer-context-bar" || toolbar.querySelector("button, select"))) {
      toolbar.style.setProperty("position", "absolute", "important");
      toolbar.style.setProperty("bottom", "102px", "important");
      toolbar.style.setProperty("left", "0", "important");
      toolbar.style.setProperty("right", "0", "important");
      toolbar.style.setProperty("height", "32px", "important");
      toolbar.style.setProperty("min-height", "32px", "important");
      toolbar.style.setProperty("max-height", "32px", "important");
      toolbar.style.setProperty("padding", "2px 10px", "important");
      toolbar.style.setProperty("z-index", "19", "important");
      toolbar.style.setProperty("background", "#090d16", "important");
      toolbar.style.setProperty("border-top", "1px solid #1e293b", "important");
      toolbar.style.setProperty("overflow", "hidden", "important");
    }

    const messagesContainer = document.getElementById("messages-container");
    if (messagesContainer) {
      messagesContainer.style.setProperty("position", "absolute", "important");
      messagesContainer.style.setProperty("top", "90px", "important");
      messagesContainer.style.setProperty("bottom", "102px", "important");
      messagesContainer.style.setProperty("left", "0", "important");
      messagesContainer.style.setProperty("right", "0", "important");
      messagesContainer.style.setProperty("height", "auto", "important");
      messagesContainer.style.setProperty("overflow-y", "auto", "important");
    }

    chatContainer.style.setProperty("position", "relative", "important");
    chatContainer.style.setProperty("overflow", "hidden", "important");
  }

  setTimeout(forceBottomChatInputLayout, 200);
  window.addEventListener("load", forceBottomChatInputLayout);
  window.addEventListener("resize", forceBottomChatInputLayout);
})();

        form.style.setProperty("min-height", "56px", "important");
      }
      msgInput.style.setProperty("flex", "1 1 auto", "important");
      msgInput.style.setProperty("width", "100%", "important");
      msgInput.style.setProperty("min-width", "0", "important");
      msgInput.style.setProperty("height", "44px", "important");
      msgInput.style.setProperty("font-size", "14px", "important");
      msgInput.style.setProperty("padding", "8px 14px", "important");
    }
  }

  setTimeout(applyInputExpansion, 300);
  setTimeout(applyInputExpansion, 1000);
})();

// === تحسين وضوح قائمة الأعضاء على اليمين وضمان إعادة رسمها ===
(function fixRightUsersListVisibility() {
  function refreshUsersCol() {
    const col = document.getElementById("cc-right-users-col");
    if (!col) return;

    col.style.setProperty("background", "rgba(248, 250, 252, 0.98)", "important");
    col.style.setProperty("color", "#0f172a", "important");
    col.style.setProperty("overflow-y", "auto", "important");

    const listEl = document.getElementById("online-users-list");
    if (listEl) {
      listEl.style.setProperty("display", "block", "important");
      listEl.style.setProperty("opacity", "1", "important");
      listEl.style.setProperty("visibility", "visible", "important");

      listEl.querySelectorAll("div, span, a, p, li, strong, small, label").forEach((el) => {
        if (el.closest("button")) return;
        const comp = window.getComputedStyle(el);
        const colRgb = comp.color || "";
        if (colRgb.includes("255, 255, 255") || parseFloat(comp.opacity || "1") < 0.5) {
          el.style.setProperty("color", "#0f172a", "important");
          el.style.setProperty("opacity", "1", "important");
        }
      });
    }

    if (typeof window.renderOnlineUsersList === "function") {
      try { window.renderOnlineUsersList(); } catch (_) {}
    }
  }

  [400, 1100, 2200, 3600].forEach((ms) => setTimeout(refreshUsersCol, ms));
})();

