const CodyModalsSuite = {
    RANK_STORAGE_MB: {
        guest: 5,
        member: 25,
        vip_gold: 100,
        vip_diamond: 250,
        moderator: 500,
        admin: 1024,
        super_admin: 2048,
        co_owner: 5120,
        owner: 10240,
        founder: 20480
    },

    init() {
        this.injectModalShell();
        this.hookProfileTriggers();
    },

    injectModalShell() {
        if (document.getElementById("cc-universal-modal")) return;
        const overlay = document.createElement("div");
        overlay.id = "cc-universal-modal";
        overlay.style.cssText = "display:none;position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(4px);z-index:2000;align-items:center;justify-content:center;padding:14px;";
        overlay.onclick = (e) => { if (e.target === overlay) this.close(); };
        overlay.innerHTML = `
            <div style="background:var(--cc-panel-bg,#fff);color:var(--cc-text,#1e293b);width:100%;max-width:640px;max-height:88vh;border-radius:18px;border:1px solid var(--cc-border,#dce3ec);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.25);">
                <div style="padding:14px 18px;background:var(--cc-header-bg,#546e86);color:#fff;display:flex;align-items:center;justify-content:space-between;">
                    <div id="cc-modal-title" style="font-weight:800;font-size:15px;">نافذة</div>
                    <button onclick="CodyModalsSuite.close()" style="background:rgba(255,255,255,0.18);border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-weight:800;">✕</button>
                </div>
                <div id="cc-modal-body" style="padding:16px 18px;overflow-y:auto;flex:1;"></div>
            </div>
        `;
        document.body.appendChild(overlay);
    },

    open(title, html) {
        this.injectModalShell();
        document.getElementById("cc-modal-title").innerHTML = title;
        document.getElementById("cc-modal-body").innerHTML = html;
        document.getElementById("cc-universal-modal").style.display = "flex";
    },

    close() {
        const el = document.getElementById("cc-universal-modal");
        if (el) el.style.display = "none";
    },

    // القائمة المنسدلة الأنيقة لملفي
    toggleProfileDropdown() {
        let drop = document.getElementById("cc-profile-dropdown");
        if (drop) { drop.remove(); return; }

        const u = typeof currentUser !== "undefined" && currentUser ? currentUser : { name: "عضو", rank: "member", coins: 0, rubies: 0 };
        drop = document.createElement("div");
        drop.id = "cc-profile-dropdown";
        drop.style.cssText = "position:fixed;bottom:54px;left:12px;width:265px;background:var(--cc-panel-bg,#fff);color:var(--cc-text,#1e293b);border:1px solid var(--cc-border,#dce3ec);border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.2);z-index:1900;padding:12px;display:grid;gap:6px;";
        drop.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--cc-border,#dce3ec);">
                <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;">
                <div>
                    <div style="font-weight:800;font-size:14px;">${u.name}</div>
                    <div style="font-size:11px;color:#64748b;">🪙 ${u.coins || 0} ذهب • 💎 ${u.rubies || 0} روبي</div>
                </div>
            </div>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openExtendedProfile(currentUser.uid,'about')" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">👤 ملفي الشخصي الكامل (7 تابات)</button>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openExtendedProfile(currentUser.uid,'appearance')" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">🎨 مظهري والتدرج الثلاثي</button>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openExtendedProfile(currentUser.uid,'sarahah')" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">💌 صندوق الصراحة السري</button>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openBankModal()" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">🏦 المحفظة والمكافأة اليومية</button>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openSettingsPanel()" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">⚙️ الإعدادات والخصوصية</button>
        `;
        document.body.appendChild(drop);
    },

    closeDrop() {
        document.getElementById("cc-profile-dropdown")?.remove();
    },

    // البروفايل الموسّع بـ 7 تابات حصرية
    async openExtendedProfile(targetUid, activeTab = "about") {
        if (!targetUid && typeof currentUser !== "undefined") targetUid = currentUser.uid;
        if (!targetUid || typeof db === "undefined") return;

        const snap = await db.ref(`profiles/${targetUid}`).once("value");
        const u = snap.val() || { uid: targetUid, name: "عضو", rank: "member", coins: 0, rubies: 0, xp: 0 };
        const isMe = typeof currentUser !== "undefined" && currentUser && currentUser.uid === targetUid;
        const maxStorage = this.RANK_STORAGE_MB[u.rank || "member"] || 25;
        const usedStorage = Number(u.usedStorageMb || 1.2).toFixed(1);

        const grad = u.triGradient || ["#3b99d8", "#8b5cf6", "#ec4899"];
        const nameStyle = `background:linear-gradient(90deg,${grad[0]},${grad[1]},${grad[2]});-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:900;font-size:18px;`;

        const tabs = [
            { id: "about", label: "📋 نبذة" },
            { id: "compat", label: "🧬 التوافق" },
            { id: "duel", label: "⚔️ رهان ذهب" },
            { id: "sarahah", label: "💌 صراحة" },
            { id: "gifts", label: "🎁 الهدايا" },
            { id: "appearance", label: "🎨 المظهر" },
            { id: "admin", label: "🛡️ الإدارة" }
        ];

        let tabContent = "";
        if (activeTab === "about") {
            tabContent = `
                <div style="display:grid;gap:10px;font-size:13px;">
                    <div style="padding:12px;border-radius:12px;background:var(--cc-body-bg,#f8fafc);border:1px solid var(--cc-border,#dce3ec);">
                        <b>💬 الحالة / النبذة:</b> ${u.bio || "مرحباً بكم في ملفي الشخصي!"}
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
                        <div style="padding:10px;border-radius:12px;border:1px solid var(--cc-border,#dce3ec);"><b>🪙 الذهب</b><div style="color:#f59e0b;font-weight:800;">${u.coins || 0}</div></div>
                        <div style="padding:10px;border-radius:12px;border:1px solid var(--cc-border,#dce3ec);"><b>💎 الروبي</b><div style="color:#3b99d8;font-weight:800;">${u.rubies || 0}</div></div>
                        <div style="padding:10px;border-radius:12px;border:1px solid var(--cc-border,#dce3ec);"><b>⭐ الخبرة</b><div style="color:#22c55e;font-weight:800;">${u.xp || 0} XP</div></div>
                    </div>
                    <div style="padding:10px 12px;border-radius:12px;border:1px solid var(--cc-border,#dce3ec);">
                        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
                            <span>💾 مساحة التخزين السحابية للرتبة</span>
                            <b>${usedStorage} MB / ${maxStorage} MB</b>
                        </div>
                        <div style="height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden;">
                            <div style="width:${Math.min(100, (usedStorage / maxStorage) * 100)}%;height:100%;background:#3b99d8;"></div>
                        </div>
                    </div>
                </div>
            `;
        } else if (activeTab === "compat") {
            const score = isMe ? 100 : (68 + ((targetUid.charCodeAt(0) + (currentUser?.uid?.charCodeAt(0) || 5)) % 31));
            tabContent = `
                <div style="text-align:center;padding:14px;display:grid;gap:10px;">
                    <div style="font-size:32px;font-weight:900;color:#3b99d8;">${score}%</div>
                    <div style="font-weight:800;font-size:14px;">🧬 مؤشر التوافق السلوكي والتزامن الزمني</div>
                    <div style="display:grid;gap:6px;text-align:right;font-size:12px;background:var(--cc-body-bg,#f8fafc);padding:12px;border-radius:12px;">
                        <div>⏱️ <b>التزامن الزمني في الغرف:</b> تواجد مشترك مرتفع في أوقات المساء</div>
                        <div>✍️ <b>كثافة الكتابة والتفاعل:</b> متقاربة (${Math.min(99, score + 3)}%)</div>
                        <div>🎯 <b>اهتمامات الألعاب والمسابقات:</b> متوافقة</div>
                    </div>
                </div>
            `;
        } else if (activeTab === "duel") {
            tabContent = `
                <div style="display:grid;gap:10px;text-align:center;padding:10px;">
                    <div style="font-weight:800;font-size:14px;">⚔️ تحدي رهان حر بالذهب ضد ${u.name}</div>
                    <p style="margin:0;font-size:12px;color:#64748b;">حدّد أي مبلغ ذهب للرهان الحر (بدون حد أقصى) وسيتم إرسال التحدي فوراً:</p>
                    <input id="cc-duel-stake" type="number" min="10" value="250" style="max-width:200px;margin:0 auto;padding:10px;border-radius:10px;border:1px solid #cbd5e1;text-align:center;font-weight:800;">
                    <button onclick="CodyModalsSuite.sendGoldDuel('${targetUid}','${u.name}')" style="max-width:220px;margin:0 auto;padding:10px 20px;border-radius:10px;border:none;background:#f58220;color:#fff;font-weight:800;cursor:pointer;">🔥 إرسال التحدي الآن</button>
                </div>
            `;
        } else if (activeTab === "sarahah") {
            const sSnap = await db.ref(`sarahah/${targetUid}`).limitToLast(10).once("value");
            const msgs = sSnap.val() ? Object.values(sSnap.val()).reverse() : [];
            tabContent = `
                <div style="display:grid;gap:10px;">
                    <textarea id="cc-sarahah-msg" rows="2" placeholder="اكتب رسالة صراحة سرية (لن يظهر اسمك)..." style="width:100%;padding:10px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;"></textarea>
                    <button onclick="CodyModalsSuite.sendSarahah('${targetUid}')" style="padding:9px;border-radius:10px;border:none;background:#8b5cf6;color:#fff;font-weight:700;cursor:pointer;">💌 إرسال رسالة صراحة سرية</button>
                    ${isMe ? `
                        <div style="margin-top:8px;font-weight:800;font-size:13px;">📥 رسائل الصراحة الواردة لك (${msgs.length}):</div>
                        <div style="display:grid;gap:6px;max-height:180px;overflow-y:auto;">
                            ${msgs.length ? msgs.map(m => `<div style="padding:10px;border-radius:10px;background:var(--cc-body-bg,#f1f5f9);font-size:12px;">🕵️ مجهول: ${m.text}</div>`).join("") : `<div style="font-size:12px;color:#94a3b8;">لا توجد رسائل صراحة بعد.</div>`}
                        </div>
                    ` : ""}
                </div>
            `;
        } else if (activeTab === "appearance") {
            tabContent = `
                <div style="display:grid;gap:10px;">
                    <div style="font-weight:800;font-size:13px;">🎨 التدرج الثلاثي لاسمك وإطارك:</div>
                    <div style="display:flex;gap:10px;align-items:center;">
                        <input id="tri-c1" type="color" value="${grad[0]}" style="flex:1;height:38px;border:none;border-radius:8px;">
                        <input id="tri-c2" type="color" value="${grad[1]}" style="flex:1;height:38px;border:none;border-radius:8px;">
                        <input id="tri-c3" type="color" value="${grad[2]}" style="flex:1;height:38px;border:none;border-radius:8px;">
                    </div>
                    <button onclick="CodyModalsSuite.saveTriGradient()" style="padding:10px;border-radius:10px;border:none;background:#3b99d8;color:#fff;font-weight:700;cursor:pointer;">💾 حفظ التدرج الثلاثي</button>
                </div>
            `;
        } else if (activeTab === "gifts") {
            tabContent = `
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
                    ${[
                        { icon: "🌹", name: "وردة حمراء", price: 20 },
                        { icon: "💎", name: "ألماسة VIP", price: 150 },
                        { icon: "👑", name: "تاج الملك", price: 500 }
                    ].map(g => `
                        <div onclick="CodyModalsSuite.sendQuickGift('${targetUid}','${u.name}','${g.icon} ${g.name}',${g.price})" style="padding:12px;border:1px solid var(--cc-border,#dce3ec);border-radius:12px;cursor:pointer;">
                            <div style="font-size:26px;">${g.icon}</div>
                            <div style="font-weight:700;font-size:12px;margin-top:4px;">${g.name}</div>
                            <div style="font-size:11px;color:#f59e0b;font-weight:800;">${g.price} 🪙</div>
                        </div>
                    `).join("")}
                </div>
            `;
        } else {
            tabContent = `
                <div style="display:grid;gap:8px;">
                    <div style="font-size:12px;color:#64748b;">خيارات الإشراف والإدارة السريعة على العضو:</div>
                    <button onclick="alert('تم إرسال تنبيه إداري للعضو ${u.name}')" style="padding:9px;border-radius:10px;border:none;background:#f59e0b;color:#fff;font-weight:700;cursor:pointer;">⚠️ إرسال تحذير</button>
                    <button onclick="if(typeof openAcpModal==='function') openAcpModal()" style="padding:9px;border-radius:10px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">🛡️ فتح لوحة الإدارة والتحكم</button>
                </div>
            `;
        }

        this.open(`👤 البروفايل الشخصي`, `
            <div style="display:grid;gap:12px;">
                <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:linear-gradient(135deg,${grad[0]}22,${grad[2]}22);border:1px solid var(--cc-border,#dce3ec);">
                    <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}" style="width:62px;height:62px;border-radius:50%;object-fit:cover;border:3px solid ${grad[1]};">
                    <div>
                        <div style="${nameStyle}">${u.name}</div>
                        <div style="font-size:12px;color:#64748b;">الرتبة: <b>${u.rank || "عضو"}</b></div>
                    </div>
                </div>

                <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;">
                    ${tabs.map(t => `
                        <button onclick="CodyModalsSuite.openExtendedProfile('${targetUid}','${t.id}')" style="white-space:nowrap;padding:6px 11px;border-radius:9px;border:none;font-size:11px;font-weight:700;cursor:pointer;background:${activeTab === t.id ? '#3b99d8' : 'var(--cc-body-bg,#eef2f6)'};color:${activeTab === t.id ? '#fff' : 'inherit'};">${t.label}</button>
                    `).join("")}
                </div>

                <div>${tabContent}</div>
            </div>
        `);
    },

    async sendGoldDuel(targetUid, targetName) {
        const stake = Math.floor(Number(document.getElementById("cc-duel-stake")?.value));
        if (!currentUser || isNaN(stake) || stake < 10) return alert("الحد الأدنى للرهان 10 ذهب.");
        if ((currentUser.coins || 0) < stake) return alert("رصيدك من الذهب لا يكفي.");
        await db.ref(`duels/${targetUid}`).push({
            fromUid: currentUser.uid,
            fromName: currentUser.name,
            amount: stake,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        alert(`⚔️ تم إرسال تحدي رهان بقيمة ${stake} ذهب إلى ${targetName}!`);
    },

    async sendSarahah(targetUid) {
        const text = document.getElementById("cc-sarahah-msg")?.value.trim();
        if (!text) return alert("اكتب رسالتك أولاً.");
        await db.ref(`sarahah/${targetUid}`).push({
            text,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        alert("💌 تم إرسال رسالة الصراحة السرية بنجاح!");
        this.openExtendedProfile(targetUid, "sarahah");
    },

    async saveTriGradient() {
        if (!currentUser) return;
        const c1 = document.getElementById("tri-c1")?.value || "#3b99d8";
        const c2 = document.getElementById("tri-c2")?.value || "#8b5cf6";
        const c3 = document.getElementById("tri-c3")?.value || "#ec4899";
        await db.ref(`profiles/${currentUser.uid}`).update({ triGradient: [c1, c2, c3] });
        currentUser.triGradient = [c1, c2, c3];
        alert("🎨 تم حفظ التدرج الثلاثي لاسمك وإطارك!");
        this.openExtendedProfile(currentUser.uid, "about");
    },

    async sendQuickGift(targetUid, targetName, giftLabel, price) {
        if (!currentUser || (currentUser.coins || 0) < price) return alert("رصيدك الذهبي لا يكفي.");
        await db.ref(`profiles/${currentUser.uid}`).update({ coins: currentUser.coins - price });
        currentUser.coins -= price;
        alert(`🎁 أرسلت ${giftLabel} إلى ${targetName}!`);
    },

    hookProfileTriggers() {
        // ربط زر ملفي في الشريط السفلي بالقائمة المنسدلة
        setTimeout(() => {
            const myBtn = document.querySelector("#cc-bottom-dock .settings-highlight");
            if (myBtn) myBtn.onclick = () => this.toggleProfileDropdown();
        }, 800);
    }
};

CodyModalsSuite.init();
