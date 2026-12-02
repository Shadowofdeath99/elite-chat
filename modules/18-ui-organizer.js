const UIOrganizerModule = {
    isDark: false,

    init() {
        const apply = () => this.renderAuthScreen();
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", apply);
        } else {
            apply();
        }
    },

    renderAuthScreen() {
        const authScreen = document.getElementById("auth-screen");
        if (!authScreen) return;

        authScreen.innerHTML = `
            <div style="width:100%;display:flex;flex-direction:column;align-items:center;">
                <div class="cc-landing-header">
                    <h2 style="margin:0 0 6px;font-size:24px;font-weight:800;">💎 شات النخبة VIP</h2>
                    <p style="margin:0;font-size:13px;opacity:0.92;">شات عربي مميز للتعارف والدردشة في أجواء محترمة وآمنة وسهلة الاستخدام عبر الجوال والكمبيوتر بدون تعقيد.</p>
                </div>

                <div class="cc-auth-card">
                    <h3 style="margin:0 0 4px;font-size:22px;font-weight:800;color:#1e293b;">أهلاً بعودتك</h3>
                    <p style="margin:0;font-size:12px;color:#64748b;">سجّل دخولك الآن وشارك في الحديث</p>

                    <div class="cc-auth-tabs">
                        <button type="button" class="cc-auth-tab active" onclick="UIOrganizerModule.switchAuthTab('member', this)">عضو</button>
                        <button type="button" class="cc-auth-tab" onclick="UIOrganizerModule.switchAuthTab('guest', this)">زائر</button>
                        <button type="button" class="cc-auth-tab" onclick="UIOrganizerModule.switchAuthTab('register', this)">عضوية جديدة</button>
                    </div>

                    <div id="cc-tab-member">
                        <input id="login-email" type="email" class="cc-input" placeholder="البريد الإلكتروني...">
                        <input id="login-pass" type="password" class="cc-input" placeholder="كلمة المرور...">
                        <button type="button" class="cc-btn-primary" onclick="handleMemberLogin()">↪ دخول</button>
                    </div>

                    <div id="cc-tab-guest" style="display:none;">
                        <input id="guest-name-input" type="text" class="cc-input" placeholder="اكتب اسماً مستعاراً للدخول...">
                        <button type="button" class="cc-btn-primary" onclick="handleGuestLogin()">⚡ دخول زائر</button>
                    </div>

                    <div id="cc-tab-register" style="display:none;">
                        <input id="reg-name" type="text" class="cc-input" placeholder="الاسم المستعار...">
                        <input id="reg-email" type="email" class="cc-input" placeholder="البريد الإلكتروني...">
                        <input id="reg-pass" type="password" class="cc-input" placeholder="كلمة المرور...">
                        <button type="button" class="cc-btn-primary" onclick="handleRegister()">✨ إنشاء العضوية والدخول</button>
                    </div>

                    <div style="margin:12px 0;font-size:12px;color:#94a3b8;">أو</div>

                    <div style="display:flex;gap:8px;">
                        <button type="button" class="cc-btn-orange" onclick="handleGoogleLogin()">🌐 الدخول السريع بحساب Google</button>
                        <button type="button" style="flex:1;padding:10px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;color:#1e293b;font-weight:700;font-size:13px;cursor:pointer;" onclick="UIOrganizerModule.switchAuthTab('guest', document.querySelectorAll('.cc-auth-tab')[1])">👤 دخول زائر</button>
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

    switchAuthTab(tab, btn) {
        document.querySelectorAll(".cc-auth-tab").forEach(b => b.classList.remove("active"));
        if (btn) btn.classList.add("active");
        ["member", "guest", "register"].forEach(t => {
            const el = document.getElementById(`cc-tab-${t}`);
            if (el) el.style.display = t === tab ? "block" : "none";
        });
    }
};

UIOrganizerModule.init();
