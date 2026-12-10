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
            <div style="background:var(--cc-panel-bg,#fff);color:var(--cc-text,var(--text-main));width:100%;max-width:640px;max-height:88vh;border-radius:18px;border:1px solid var(--cc-border,var(--border-subtle));display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.25);">
                <div style="padding:14px 18px;background:var(--cc-header-bg,var(--accent));color:#fff;display:flex;align-items:center;justify-content:space-between;">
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
        drop.style.cssText = "position:fixed;bottom:54px;left:12px;width:265px;background:var(--cc-panel-bg,#fff);color:var(--cc-text,var(--text-main));border:1px solid var(--cc-border,var(--border-subtle));border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.2);z-index:1900;padding:12px;display:grid;gap:6px;";
        drop.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--cc-border,var(--border-subtle));">
                <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;">
                <div>
                    <div style="font-weight:800;font-size:14px;">${ccSafeEscapeHtml(u.name)}</div>
                    <div style="font-size:11px;color:#64748b;">🪙 ${u.coins || 0} ذهب • 💎 ${u.rubies || 0} روبي</div>
                </div>
            </div>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openMegaMenu('account')" style="text-align:right;padding:9px 11px;border:none;border-radius:10px;background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;font-size:13px;cursor:pointer;">🧭 القائمة الشاملة الكاملة (4 تابات)</button>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openMegaMenu('social')" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">💬 التواصل والصراحة والحائط</button>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openMegaMenu('economy')" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">🏦 المحفظة والمتجر والألعاب</button>
            <button onclick="CodyModalsSuite.closeDrop();CodyModalsSuite.openMegaMenu('rooms_admin')" style="text-align:right;padding:8px 10px;border:none;border-radius:10px;background:transparent;color:inherit;font-weight:700;font-size:13px;cursor:pointer;">🏠 الغرف والإعدادات والإدارة</button>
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

        const snap = await window.__ccRef(`profiles/${targetUid}`).once("value");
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
                    <div style="padding:12px;border-radius:12px;background:var(--cc-body-bg,var(--bg-surface-solid));border:1px solid var(--cc-border,var(--border-subtle));">
                        <b>💬 الحالة / النبذة:</b> ${u.bio || "مرحباً بكم في ملفي الشخصي!"}
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
                        <div style="padding:10px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));"><b>🪙 الذهب</b><div style="color:#f59e0b;font-weight:800;">${u.coins || 0}</div></div>
                        <div style="padding:10px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));"><b>💎 الروبي</b><div style="color:#3b99d8;font-weight:800;">${u.rubies || 0}</div></div>
                        <div style="padding:10px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));"><b>⭐ الخبرة</b><div style="color:#22c55e;font-weight:800;">${u.xp || 0} XP</div></div>
                    </div>
                    <div style="padding:10px 12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));">
                        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
                            <span>💾 مساحة التخزين السحابية للرتبة</span>
                            <b>${usedStorage} MB / ${maxStorage} MB</b>
                        </div>
                        <div style="height:7px;background:var(--border-subtle);border-radius:99px;overflow:hidden;">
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
                    <div style="display:grid;gap:6px;text-align:right;font-size:12px;background:var(--cc-body-bg,var(--bg-surface-solid));padding:12px;border-radius:12px;">
                        <div>⏱️ <b>التزامن الزمني في الغرف:</b> تواجد مشترك مرتفع في أوقات المساء</div>
                        <div>✍️ <b>كثافة الكتابة والتفاعل:</b> متقاربة (${Math.min(99, score + 3)}%)</div>
                        <div>🎯 <b>اهتمامات الألعاب والمسابقات:</b> متوافقة</div>
                    </div>
                </div>
            `;
        } else if (activeTab === "duel") {
            tabContent = `
                <div style="display:grid;gap:10px;text-align:center;padding:10px;">
                    <div style="font-weight:800;font-size:14px;">⚔️ تحدي رهان حر بالذهب ضد ${ccSafeEscapeHtml(u.name)}</div>
                    <p style="margin:0;font-size:12px;color:#64748b;">حدّد أي مبلغ ذهب للرهان الحر (بدون حد أقصى) وسيتم إرسال التحدي فوراً:</p>
                    <input id="cc-duel-stake" type="number" min="10" value="250" style="max-width:200px;margin:0 auto;padding:10px;border-radius:10px;border:1px solid #cbd5e1;text-align:center;font-weight:800;">
                    <button onclick="CodyModalsSuite.sendGoldDuel('${targetUid}','${ccSafeEscapeHtml(u.name)}')" style="max-width:220px;margin:0 auto;padding:10px 20px;border-radius:10px;border:none;background:#f58220;color:#fff;font-weight:800;cursor:pointer;">🔥 إرسال التحدي الآن</button>
                </div>
            `;
        } else if (activeTab === "sarahah") {
            const sSnap = await window.__ccRef(`sarahah/${targetUid}`).limitToLast(10).once("value");
            const msgs = sSnap.val() ? Object.values(sSnap.val()).reverse() : [];
            tabContent = `
                <div style="display:grid;gap:10px;">
                    <textarea id="cc-sarahah-msg" rows="2" placeholder="اكتب رسالة صراحة سرية (لن يظهر اسمك)..." style="width:100%;padding:10px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;"></textarea>
                    <button onclick="CodyModalsSuite.sendSarahah('${targetUid}')" style="padding:9px;border-radius:10px;border:none;background:#8b5cf6;color:#fff;font-weight:700;cursor:pointer;">💌 إرسال رسالة صراحة سرية</button>
                    ${isMe ? `
                        <div style="margin-top:8px;font-weight:800;font-size:13px;">📥 رسائل الصراحة الواردة لك (${msgs.length}):</div>
                        <div style="display:grid;gap:6px;max-height:180px;overflow-y:auto;">
                            ${msgs.length ? msgs.map(m => `<div style="padding:10px;border-radius:10px;background:var(--cc-body-bg,var(--bg-elevated));font-size:12px;">🕵️ مجهول: ${m.text}</div>`).join("") : `<div style="font-size:12px;color:var(--text-muted);">لا توجد رسائل صراحة بعد.</div>`}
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
                        <div onclick="CodyModalsSuite.sendQuickGift('${targetUid}','${ccSafeEscapeHtml(u.name)}','${g.icon} ${g.name}',${g.price})" style="padding:12px;border:1px solid var(--cc-border,var(--border-subtle));border-radius:12px;cursor:pointer;">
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
                    <button onclick="alert('تم إرسال تنبيه إداري للعضو ${ccSafeEscapeHtml(u.name)}')" style="padding:9px;border-radius:10px;border:none;background:#f59e0b;color:#fff;font-weight:700;cursor:pointer;">⚠️ إرسال تحذير</button>
                    ${(() => { const au = (typeof firebase !== 'undefined' && typeof firebase.auth === 'function' && firebase.auth().currentUser) ? firebase.auth().currentUser : null; const me = window.currentUserProfile || window.currentUser || {}; const uid = String(me.uid || (au && au.uid) || ''); const fUid = String((typeof APP_CONFIG !== 'undefined' && APP_CONFIG.FOUNDER_UID) || 'gveONO4LahXiInaCgPio48GFenX2'); const isDev = String(me.rank || '').toLowerCase() === 'founder' || Boolean(me.isDeveloper) || (uid !== '' && uid === fUid); return isDev ? `<button type="button" onclick="if (typeof window.openFullAdminControlPanel === 'function') window.openFullAdminControlPanel(); else if (typeof openFullAdminControlPanel === 'function') openFullAdminControlPanel();" style="padding:9px;border-radius:10px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">🛡️ فتح لوحة الإدارة والتحكم</button>` : ''; })()}
                </div>
            `;
        }

        this.open(`👤 البروفايل الشخصي`, `
            <div style="display:grid;gap:12px;">
                <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:linear-gradient(135deg,${grad[0]}22,${grad[2]}22);border:1px solid var(--cc-border,var(--border-subtle));">
                    <img src="${u.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(u.name)}" style="width:62px;height:62px;border-radius:50%;object-fit:cover;border:3px solid ${grad[1]};">
                    <div>
                        <div style="${nameStyle}">${ccSafeEscapeHtml(u.name)}</div>
                        <div style="font-size:12px;color:#64748b;">الرتبة: <b>${u.rank || "عضو"}</b></div>
                    </div>
                </div>

                <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;">
                    ${tabs.map(t => `
                        <button onclick="CodyModalsSuite.openExtendedProfile('${targetUid}','${t.id}')" style="white-space:nowrap;padding:6px 11px;border-radius:9px;border:none;font-size:11px;font-weight:700;cursor:pointer;background:${activeTab === t.id ? '#3b99d8' : 'var(--cc-body-bg,var(--bg-elevated))'};color:${activeTab === t.id ? '#fff' : 'inherit'};">${t.label}</button>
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
        await window.__ccRef(`duels/${targetUid}`).push({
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
        await window.__ccRef(`sarahah/${targetUid}`).push({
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
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ triGradient: [c1, c2, c3] });
        currentUser.triGradient = [c1, c2, c3];
        alert("🎨 تم حفظ التدرج الثلاثي لاسمك وإطارك!");
        this.openExtendedProfile(currentUser.uid, "about");
    },

    async sendQuickGift(targetUid, targetName, giftLabel, price) {
        if (!currentUser || (currentUser.coins || 0) < price) return alert("رصيدك الذهبي لا يكفي.");
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ coins: currentUser.coins - price });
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

// === المرحلة الرابعة: الغرف، البنك والمحفظة، المتجر، الظرف الأحمر، مركز الألعاب، والإعدادات ===
Object.assign(CodyModalsSuite, {
    async openRoomsBrowser() {
        const snap = await window.__ccRef("rooms_meta").once("value");
        const customRooms = snap.val() ? Object.entries(snap.val()).map(([id, r]) => ({ id, ...r })) : [];
        const baseRooms = [
            { id: "general", name: "🏠 الغرفة العامة", desc: "الدردشة الرئيسية للجميع" },
            { id: "games", name: "🏆 غرفة المسابقات والتحديات", desc: "ألعاب وألغاز وجوائز ذهبية" },
            { id: "vip", name: "👑 غرفة النخبة VIP", desc: "مجلس كبار الشخصيات" }
        ];
        const allRooms = [...baseRooms, ...customRooms];
        const pinned = JSON.parse(localStorage.getItem("cc_pinned_rooms") || '["general"]');
        allRooms.sort((a, b) => (pinned.includes(b.id) ? 1 : 0) - (pinned.includes(a.id) ? 1 : 0));

        this.open("🏠 الغرف النشطة والمفضلة", `
            <div style="display:grid;gap:10px;">
                <div style="display:flex;gap:8px;">
                    <input id="cc-new-room-name" placeholder="اسم غرفة جديدة..." style="flex:1;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;">
                    <button onclick="CodyModalsSuite.createRoomQuick()" style="padding:9px 14px;border-radius:10px;border:none;background:#22c55e;color:#fff;font-weight:700;cursor:pointer;">+ إنشاء</button>
                </div>
                <div style="display:grid;gap:8px;">
                    ${allRooms.map(r => {
                        const isPinned = pinned.includes(r.id);
                        return `
                            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--cc-border,var(--border-subtle));border-radius:12px;">
                                <div onclick="CodyModalsSuite.joinRoom('${r.id}','${r.name}')" style="cursor:pointer;flex:1;">
                                    <div style="font-weight:800;font-size:13px;">${r.name}</div>
                                    <div style="font-size:11px;color:#64748b;">${r.desc || "غرفة دردشة نشطة"}</div>
                                </div>
                                <div style="display:flex;gap:6px;align-items:center;">
                                    <button onclick="CodyModalsSuite.togglePinRoom('${r.id}')" title="تثبيت في المفضلة" style="background:transparent;border:none;font-size:18px;cursor:pointer;">${isPinned ? "⭐" : "☆"}</button>
                                    <button onclick="CodyModalsSuite.joinRoom('${r.id}','${r.name}')" style="padding:6px 12px;border-radius:8px;border:none;background:#3b99d8;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">دخول</button>
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>
            </div>
        `);
    },

    togglePinRoom(roomId) {
        let pinned = JSON.parse(localStorage.getItem("cc_pinned_rooms") || '["general"]');
        pinned = pinned.includes(roomId) ? pinned.filter(id => id !== roomId) : [...pinned, roomId];
        localStorage.setItem("cc_pinned_rooms", JSON.stringify(pinned));
        this.openRoomsBrowser();
    },

    async createRoomQuick() {
        const name = document.getElementById("cc-new-room-name")?.value.trim();
        if (!name) return alert("اكتب اسم الغرفة أولاً.");
        const ref = window.__ccRef("rooms_meta").push();
        await ref.set({ name: "💬 " + name, desc: "غرفة أنشأها " + (currentUser?.name || "عضو"), createdAt: Date.now() });
        this.openRoomsBrowser();
    },

    joinRoom(roomId, roomName) {
        if (typeof switchRoom === "function") switchRoom(roomId);
        else window.currentRoom = roomId;
        const titleEl = document.getElementById("active-room-title");
        if (titleEl) titleEl.textContent = roomName;
        this.close();
    },

    openBankModal() {
        const u = currentUser || { coins: 0, rubies: 0 };
        this.open("🏦 البنك والمحفظة والمكافأة اليومية", `
            <div style="display:grid;gap:12px;">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center;">
                    <div style="padding:14px;border-radius:14px;background:rgba(245,158,11,0.1);border:1px solid #f59e0b;">
                        <div style="font-size:12px;color:#b45309;">رصيد الذهب</div>
                        <div style="font-size:20px;font-weight:900;color:#d97706;">${u.coins || 0} 🪙</div>
                    </div>
                    <div style="padding:14px;border-radius:14px;background:rgba(59,153,216,0.1);border:1px solid #3b99d8;">
                        <div style="font-size:12px;color:#1d4ed8;">رصيد الروبي</div>
                        <div style="font-size:20px;font-weight:900;color:#2563eb;">${u.rubies || 0} 💎</div>
                    </div>
                </div>
                <button onclick="CodyModalsSuite.claimDailyReward()" style="padding:11px;border-radius:12px;border:none;background:#22c55e;color:#fff;font-weight:800;font-size:13px;cursor:pointer;">🎁 استلام المكافأة اليومية (+150 ذهب)</button>
                <div style="padding:12px;border:1px solid var(--cc-border,var(--border-subtle));border-radius:12px;display:grid;gap:8px;">
                    <div style="font-weight:800;font-size:13px;">💎 تصريف الروبي إلى ذهب (1 روبي = 100 ذهب)</div>
                    <div style="display:flex;gap:8px;">
                        <input id="cc-exchange-rubies" type="number" min="1" value="1" style="flex:1;padding:8px;border-radius:8px;border:1px solid #cbd5e1;text-align:center;">
                        <button onclick="CodyModalsSuite.exchangeRubiesToCoins()" style="padding:8px 16px;border-radius:8px;border:none;background:#3b99d8;color:#fff;font-weight:700;cursor:pointer;">تحويل الآن</button>
                    </div>
                </div>
            </div>
        `);
    },

    async claimDailyReward() {
        if (!currentUser) return;
        const today = new Date().toDateString();
        if (localStorage.getItem("cc_daily_" + currentUser.uid) === today) {
            return alert("لقد استلمت مكافأتك اليومية بالفعل! عد غداً.");
        }
        const next = (currentUser.coins || 0) + 150;
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ coins: next });
        currentUser.coins = next;
        localStorage.setItem("cc_daily_" + currentUser.uid, today);
        alert("🎉 تم إضافة +150 ذهب إلى محفظتك!");
        this.openBankModal();
    },

    async exchangeRubiesToCoins() {
        const amt = Math.floor(Number(document.getElementById("cc-exchange-rubies")?.value));
        if (!currentUser || isNaN(amt) || amt < 1 || (currentUser.rubies || 0) < amt) return alert("رصيد الروبي لا يكفي.");
        const nextRubies = currentUser.rubies - amt;
        const nextCoins = (currentUser.coins || 0) + (amt * 100);
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ rubies: nextRubies, coins: nextCoins });
        currentUser.rubies = nextRubies;
        currentUser.coins = nextCoins;
        alert(`✅ تم تحويل ${amt} روبي إلى ${amt * 100} ذهب!`);
        this.openBankModal();
    },

    openFullStore() {
        const items = [
            { id: "vip_gold", icon: "👑", name: "عضوية VIP الذهبية (شهر)", price: 1000, type: "rank", val: "vip_gold" },
            { id: "vip_diamond", icon: "💎", name: "عضوية VIP الماسية (شهر)", price: 2500, type: "rank", val: "vip_diamond" },
            { id: "badge_star", icon: "🌟", name: "شارة نجم الغرفة", price: 400, type: "badge", val: "🌟" },
            { id: "entry_royal", icon: "🚀", name: "تأثير دخول ملكي", price: 600, type: "entry", val: "royal" }
        ];
        this.open("🏪 متجر النخبة والعضويات", `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
                ${items.map(it => `
                    <div style="padding:14px;border:1px solid var(--cc-border,var(--border-subtle));border-radius:14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                        <div>
                            <div style="font-size:28px;">${it.icon}</div>
                            <div style="font-weight:800;font-size:13px;margin-top:4px;">${it.name}</div>
                        </div>
                        <button onclick="CodyModalsSuite.buyStoreItem('${it.name}',${it.price},'${it.type}','${it.val}')" style="padding:8px;border-radius:10px;border:none;background:#f58220;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">شراء بـ ${it.price} 🪙</button>
                    </div>
                `).join("")}
            </div>
        `);
    },

    async buyStoreItem(name, price, type, val) {
        if (!currentUser || (currentUser.coins || 0) < price) return alert("رصيدك من الذهب لا يكفي.");
        const updates = { coins: currentUser.coins - price };
        if (type === "rank") updates.rank = val;
        await window.__ccRef(`profiles/${currentUser.uid}`).update(updates);
        Object.assign(currentUser, updates);
        alert(`🎉 مبروك! تم شراء (${name}) بنجاح!`);
        this.openFullStore();
    },

    openRedEnvelopeModal() {
        if (!currentUser) return;
        this.open("🧧 إسقاط ظرف أحمر في الغرفة", `
            <div style="display:grid;gap:10px;">
                <div style="font-size:12px;color:#dc2626;font-weight:700;">🧧 وزّع ذهباً عشوائياً على المتواجدين في الغرفة الحالية (رصيدك: ${currentUser.coins || 0} 🪙)</div>
                <input id="env-coins" type="number" min="10" value="200" placeholder="مبلغ الذهب (الحد الأدنى 10)" style="padding:10px;border-radius:10px;border:1px solid #cbd5e1;">
                <input id="env-shares" type="number" min="2" max="50" value="5" placeholder="عدد الحصص (من 2 إلى 50)" style="padding:10px;border-radius:10px;border:1px solid #cbd5e1;">
                <input id="env-note" type="text" value="هدية لأهل الغرفة! 🎉" placeholder="رسالة مرفقة" style="padding:10px;border-radius:10px;border:1px solid #cbd5e1;">
                <button onclick="CodyModalsSuite.dropRedEnvelope()" style="padding:11px;border-radius:12px;border:none;background:#dc2626;color:#fff;font-weight:800;cursor:pointer;">🧧 إسقاط الظرف الآن</button>
            </div>
        `);
    },

    async dropRedEnvelope() {
        const totalCoins = Math.floor(Number(document.getElementById("env-coins")?.value));
        const shares = Math.floor(Number(document.getElementById("env-shares")?.value));
        const note = document.getElementById("env-note")?.value.trim() || "هدية لأهل الغرفة!";
        if (isNaN(totalCoins) || totalCoins < 10 || isNaN(shares) || shares < 2 || shares > 50) return alert("تحقق من المبلغ وعدد الحصص.");
        if ((currentUser.coins || 0) < totalCoins) return alert("رصيدك لا يكفي.");
        const roomId = typeof currentRoom !== "undefined" ? currentRoom : "general";
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ coins: currentUser.coins - totalCoins });
        currentUser.coins -= totalCoins;
        await window.__ccRef(`rooms/${roomId}/messages`).push({
            uid: currentUser.uid,
            name: currentUser.name,
            text: `🧧 أسقط ظرفاً أحمر بقيمة ${totalCoins} ذهب (${shares} حصص): "${ccSafeEscapeHtml(note)}"`,
            isSystem: true,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        alert("🧧 تم إسقاط الظرف الأحمر في الغرفة بنجاح!");
        this.close();
    },

    openGamesCenter(tab = "wheel") {
        this.open("🎮 مركز الألعاب والمسابقات", `
            <div style="display:grid;gap:12px;text-align:center;">
                <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
                    <button onclick="CodyModalsSuite.openGamesCenter('wheel')" style="padding:7px 12px;border-radius:9px;border:none;font-weight:700;cursor:pointer;background:${tab === 'wheel' ? '#3b99d8' : 'var(--bg-elevated)'};color:${tab === 'wheel' ? '#fff' : 'var(--text-main)'};">🎡 عجلة الحظ</button>
                    <button onclick="CodyModalsSuite.openGamesCenter('dice')" style="padding:7px 12px;border-radius:9px;border:none;font-weight:700;cursor:pointer;background:${tab === 'dice' ? '#3b99d8' : 'var(--bg-elevated)'};color:${tab === 'dice' ? '#fff' : 'var(--text-main)'};">🎲 النرد السريع</button>
                    <button onclick="CodyModalsSuite.openGamesCenter('riddle')" style="padding:7px 12px;border-radius:9px;border:none;font-weight:700;cursor:pointer;background:${tab === 'riddle' ? '#3b99d8' : 'var(--bg-elevated)'};color:${tab === 'riddle' ? '#fff' : 'var(--text-main)'};">🧠 لغز (+50 ذهب)</button>
                </div>
                ${tab === "wheel" ? `
                    <div style="padding:14px;">
                        <div id="cc-wheel-disc" style="width:140px;height:140px;margin:0 auto 14px;border-radius:50%;background:conic-gradient(#ef4444 0 60deg,#f59e0b 60deg 120deg,#10b981 120deg 180deg,#3b82f6 180deg 240deg,#8b5cf6 240deg 300deg,#ec4899 300deg 360deg);display:flex;align-items:center;justify-content:center;border:4px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,0.15);transition:transform 2.2s ease-out;">
                            <div style="width:38px;height:38px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;">🎁</div>
                        </div>
                        <button onclick="CodyModalsSuite.spinWheel()" style="padding:10px 22px;border-radius:10px;border:none;background:#3b99d8;color:#fff;font-weight:800;cursor:pointer;">أدِر العجلة الآن</button>
                    </div>
                ` : tab === "dice" ? `
                    <div style="padding:14px;display:grid;gap:10px;">
                        <div>اربح ضعف رهانك إذا ظهر 5 أو 6:</div>
                        <input id="cc-dice-bet" type="number" min="10" value="50" style="max-width:160px;margin:0 auto;padding:8px;border-radius:8px;border:1px solid #cbd5e1;text-align:center;">
                        <button onclick="CodyModalsSuite.rollDice()" style="max-width:180px;margin:0 auto;padding:9px 18px;border-radius:10px;border:none;background:#f58220;color:#fff;font-weight:800;cursor:pointer;">🎲 ارمِ النرد</button>
                    </div>
                ` : `
                    <div style="padding:14px;display:grid;gap:10px;">
                        <div style="font-weight:700;">ما هو الشيء الذي كلما أخذت منه كبر؟</div>
                        <input id="cc-riddle-inp" placeholder="اكتب الإجابة..." style="max-width:220px;margin:0 auto;padding:8px;border-radius:8px;border:1px solid #cbd5e1;text-align:center;">
                        <button onclick="CodyModalsSuite.solveRiddle()" style="max-width:160px;margin:0 auto;padding:8px 16px;border-radius:9px;border:none;background:#22c55e;color:#fff;font-weight:700;cursor:pointer;">تحقق</button>
                    </div>
                `}
            </div>
        `);
    },

    async spinWheel() {
        const disc = document.getElementById("cc-wheel-disc");
        if (disc) disc.style.transform = `rotate(${1080 + Math.floor(Math.random() * 360)}deg)`;
        const prize = [50, 100, 150, 300][Math.floor(Math.random() * 4)];
        setTimeout(async () => {
            if (currentUser) {
                const next = (currentUser.coins || 0) + prize;
                await window.__ccRef(`profiles/${currentUser.uid}`).update({ coins: next });
                currentUser.coins = next;
            }
            alert(`🎉 مبروك! ربحت ${prize} ذهب!`);
        }, 2250);
    },

    async rollDice() {
        const bet = Math.floor(Number(document.getElementById("cc-dice-bet")?.value));
        if (!currentUser || isNaN(bet) || bet < 10 || (currentUser.coins || 0) < bet) return alert("تأكد من رصيدك.");
        const n = Math.floor(Math.random() * 6) + 1;
        const win = n >= 5;
        const next = (currentUser.coins || 0) + (win ? bet : -bet);
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ coins: next });
        currentUser.coins = next;
        alert(`🎲 النتيجة: (${n}) — ${win ? `ربحت +${bet} ذهب!` : `خسرت ${bet} ذهب.`}`);
    },

    async solveRiddle() {
        const val = document.getElementById("cc-riddle-inp")?.value.trim() || "";
        if (val.includes("حفرة") || val.includes("الحفرة")) {
            if (currentUser) {
                const next = (currentUser.coins || 0) + 50;
                await window.__ccRef(`profiles/${currentUser.uid}`).update({ coins: next });
                currentUser.coins = next;
            }
            alert("🎉 إجابة صحيحة (الحفرة)! +50 ذهب");
            this.close();
        } else alert("❌ حاول مرة أخرى!");
    },

    openMegaMenu(activeTab = "account") {
        const u = typeof currentUser !== "undefined" && currentUser ? currentUser : {};
        const uid = u.uid || "";
        const fUid = String((typeof APP_CONFIG !== "undefined" && APP_CONFIG.FOUNDER_UID) || "gveONO4LahXiInaCgPio48GFenX2");
        const isStaff = ["founder", "admin", "moderator", "owner", "supervisor"].includes(String(u.rank || "").toLowerCase()) || Boolean(u.isDeveloper) || (uid !== "" && uid === fUid);
        const tabs = [
            { id: "account", label: "👤 الحساب والتخصيص" },
            { id: "social", label: "💬 التفاعل والتواصل" },
            { id: "economy", label: "🪙 الاقتصاد والترفيه" },
            { id: "rooms_admin", label: "🛡️ الغرف والإدارة" }
        ];
        let bodyHtml = "";
        if (activeTab === "account") {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🪪 البروفيل الكامل والتفاصيل</button>
                    <button onclick="CodyModalsSuite.close();CodyModalsSuite.openExtendedProfile('${uid}','appearance')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🎨 المظهر والتدرج الثلاثي</button>
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.switchTab?.('voice');ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🎙️ البصمة الصوتية والموسيقى</button>
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.switchTab?.('guestbook');ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">📖 سجل الزوار والذكريات</button>
                </div>
            `;
        } else if (activeTab === "social") {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.close();PrivateChatModule?.openPrivate?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">💬 الرسائل الخاصة</button>
                    <button onclick="CodyModalsSuite.close();CodyModalsSuite.openExtendedProfile('${uid}','sarahah')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">💌 صندوق الصراحة السري</button>
                    <button onclick="CodyModalsSuite.close();UIOrganizerModule?.showCenterSection?.('wall')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">📰 الحائط والمنشورات</button>
                    <button onclick="CodyModalsSuite.close();document.getElementById('cc-notif-toggle-btn')?.click()" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🔔 مركز الإشعارات الحية</button>
                </div>
            `;
        } else if (activeTab === "economy") {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.openBankModal()" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🏦 المحفظة والذهب والروبي</button>
                    <button onclick="CodyModalsSuite.close();UIOrganizerModule?.showCenterSection?.('shop')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🛍️ المتجر والهدايا</button>
                    <button onclick="CodyModalsSuite.openGamesCenter('wheel')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🎡 مركز الألعاب والحظ</button>
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.switchTab?.('compatibility');ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">⚔️ التحديات والتوافق</button>
                </div>
            `;
        } else {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.close();UIOrganizerModule?.showCenterSection?.('chat')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🏠 العودة إلى ساحة الغرف</button>
                    <button onclick="CodyModalsSuite.openSettingsPanel()" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">⚙️ الإعدادات والخصوصية</button>
                    ${isStaff ? '<button onclick="CodyModalsSuite.close();if(typeof window.openFullAdminControlPanel===\'function\')window.openFullAdminControlPanel();" style="padding:12px;border-radius:12px;border:none;background:#dc2626;color:#fff;font-weight:800;cursor:pointer;text-align:right;">🛡️ لوحة التحكم الكاملة (ACP)</button>' : '<div style="padding:12px;border-radius:12px;border:1px dashed var(--cc-border,var(--border-subtle));font-size:12px;color:var(--text-muted);">أدوات الإدارة متاحة للرتب الإدارية.</div>'}
                </div>
            `;
        }
        this.open("🧭 القائمة الشاملة لنظام الشات", `
            <div style="display:grid;gap:14px;">
                <div style="display:flex;flex-wrap:wrap;gap:6px;border-bottom:1px solid var(--cc-border,var(--border-subtle));padding-bottom:10px;">
                    ${tabs.map(t => '<button onclick="CodyModalsSuite.openMegaMenu(\'' + t.id + '\')" style="padding:7px 12px;border-radius:10px;border:none;font-size:12px;font-weight:800;cursor:pointer;background:' + (activeTab === t.id ? '#3b99d8' : 'var(--cc-body-bg,var(--bg-elevated))') + ';color:' + (activeTab === t.id ? '#fff' : 'inherit') + ';">' + t.label + '</button>').join("")}
                </div>
                <div>${bodyHtml}</div>
            </div>
        `);
    },

    openMegaMenu(activeTab = "account") {
        const u = typeof currentUser !== "undefined" && currentUser ? currentUser : {};
        const uid = u.uid || "";
        const fUid = String((typeof APP_CONFIG !== "undefined" && APP_CONFIG.FOUNDER_UID) || "gveONO4LahXiInaCgPio48GFenX2");
        const isStaff = ["founder", "admin", "moderator", "owner", "supervisor"].includes(String(u.rank || "").toLowerCase()) || Boolean(u.isDeveloper) || (uid !== "" && uid === fUid);
        const tabs = [
            { id: "account", label: "👤 الحساب والتخصيص" },
            { id: "social", label: "💬 التفاعل والتواصل" },
            { id: "economy", label: "🪙 الاقتصاد والترفيه" },
            { id: "rooms_admin", label: "🛡️ الغرف والإدارة" }
        ];
        let bodyHtml = "";
        if (activeTab === "account") {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🪪 البروفيل الكامل والتفاصيل</button>
                    <button onclick="CodyModalsSuite.close();CodyModalsSuite.openExtendedProfile('${uid}','appearance')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🎨 المظهر والتدرج الثلاثي</button>
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.switchTab?.('voice');ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🎙️ البصمة الصوتية والموسيقى</button>
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.switchTab?.('guestbook');ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">📖 سجل الزوار والذكريات</button>
                </div>
            `;
        } else if (activeTab === "social") {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.close();PrivateChatModule?.openPrivate?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">💬 الرسائل الخاصة</button>
                    <button onclick="CodyModalsSuite.close();CodyModalsSuite.openExtendedProfile('${uid}','sarahah')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">💌 صندوق الصراحة السري</button>
                    <button onclick="CodyModalsSuite.close();UIOrganizerModule?.showCenterSection?.('wall')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">📰 الحائط والمنشورات</button>
                    <button onclick="CodyModalsSuite.close();document.getElementById('cc-notif-toggle-btn')?.click()" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🔔 مركز الإشعارات الحية</button>
                </div>
            `;
        } else if (activeTab === "economy") {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.openBankModal()" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🏦 المحفظة والذهب والروبي</button>
                    <button onclick="CodyModalsSuite.close();UIOrganizerModule?.showCenterSection?.('shop')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🛍️ المتجر والهدايا</button>
                    <button onclick="CodyModalsSuite.openGamesCenter('wheel')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🎡 مركز الألعاب والحظ</button>
                    <button onclick="CodyModalsSuite.close();ProfileSystemModule?.switchTab?.('compatibility');ProfileSystemModule?.openProfile?.('${uid}')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">⚔️ التحديات والتوافق</button>
                </div>
            `;
        } else {
            bodyHtml = `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                    <button onclick="CodyModalsSuite.close();UIOrganizerModule?.showCenterSection?.('chat')" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">🏠 العودة إلى ساحة الغرف</button>
                    <button onclick="CodyModalsSuite.openSettingsPanel()" style="padding:12px;border-radius:12px;border:1px solid var(--cc-border,var(--border-subtle));background:var(--cc-body-bg,var(--bg-elevated));color:inherit;font-weight:800;cursor:pointer;text-align:right;">⚙️ الإعدادات والخصوصية</button>
                    ${isStaff ? '<button onclick="CodyModalsSuite.close();if(typeof window.openFullAdminControlPanel===\'function\')window.openFullAdminControlPanel();" style="padding:12px;border-radius:12px;border:none;background:#dc2626;color:#fff;font-weight:800;cursor:pointer;text-align:right;">🛡️ لوحة التحكم الكاملة (ACP)</button>' : '<div style="padding:12px;border-radius:12px;border:1px dashed var(--cc-border,var(--border-subtle));font-size:12px;color:var(--text-muted);">أدوات الإدارة متاحة للرتب الإدارية.</div>'}
                </div>
            `;
        }
        this.open("🧭 القائمة الشاملة لنظام الشات", `
            <div style="display:grid;gap:14px;">
                <div style="display:flex;flex-wrap:wrap;gap:6px;border-bottom:1px solid var(--cc-border,var(--border-subtle));padding-bottom:10px;">
                    ${tabs.map(t => '<button onclick="CodyModalsSuite.openMegaMenu(\'' + t.id + '\')" style="padding:7px 12px;border-radius:10px;border:none;font-size:12px;font-weight:800;cursor:pointer;background:' + (activeTab === t.id ? '#3b99d8' : 'var(--cc-body-bg,var(--bg-elevated))') + ';color:' + (activeTab === t.id ? '#fff' : 'inherit') + ';">' + t.label + '</button>').join("")}
                </div>
                <div>${bodyHtml}</div>
            </div>
        `);
    },

    openSettingsPanel() {
        const u = currentUser || {};
        this.open("⚙️ الإعدادات والخصوصية", `
            <div style="display:grid;gap:10px;font-size:13px;">
                <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--cc-border,var(--border-subtle));border-radius:10px;">
                    <span>🙈 إخفاء رصيد الذهب من لوحة الشرف</span>
                    <input type="checkbox" ${u.hideCoins ? "checked" : ""} onchange="window.__ccRef('profiles/'+currentUser.uid).update({hideCoins:this.checked})">
                </label>
                <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--cc-border,var(--border-subtle));border-radius:10px;">
                    <span>🔒 إغلاق الرسائل الخاصة من غير الأصدقاء</span>
                    <input type="checkbox" ${u.pmFriendsOnly ? "checked" : ""} onchange="window.__ccRef('profiles/'+currentUser.uid).update({pmFriendsOnly:this.checked})">
                </label>
                <button onclick="if(typeof handleLogout==='function') handleLogout(); else auth.signOut().then(()=>location.reload());" style="padding:10px;border-radius:10px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">🚪 تسجيل الخروج</button>
            </div>
        `);
    }
});

// ربط أزرار الشريط السفلي بالنوافذ الجديدة بالكامل
setTimeout(() => {
    const dock = document.getElementById("cc-bottom-dock");
    if (dock) {
        dock.innerHTML = `
            <button class="cc-dock-btn" onclick="document.getElementById('cc-right-users-col')?.classList.toggle('collapsed')"><span>👥</span><span>المتصلون</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.showCenterSection('chat')"><span>💬</span><span>الشات</span></button>
            <button class="cc-dock-btn" onclick="CodyModalsSuite.openRoomsBrowser()"><span>🏠</span><span>الغرف</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.showCenterSection('wall')"><span>📰</span><span>المنشورات</span></button>
            <button class="cc-dock-btn" onclick="CodyModalsSuite.openRedEnvelopeModal()"><span>🧧</span><span>ظرف أحمر</span></button>
            <button class="cc-dock-btn" onclick="CodyModalsSuite.openFullStore()"><span>🏪</span><span>المتجر</span></button>
            <button class="cc-dock-btn" onclick="CodyModalsSuite.openGamesCenter('wheel')"><span>🎮</span><span>الألعاب</span></button>
            <button class="cc-dock-btn" onclick="document.getElementById('voice-mics-bar')?.classList.toggle('collapsed')"><span>🎙️</span><span>المايكات</span></button>
            <button class="cc-dock-btn" onclick="UIOrganizerModule.toggleTheme()"><span>🌓</span><span>السمات</span></button>
            <button class="cc-dock-btn settings-highlight" onclick="CodyModalsSuite.toggleProfileDropdown()"><span>👤</span><span>ملفي</span></button>
        `;
    }
}, 1000);

// === ربط كل ضغطة على أي عضو (في قائمة المتصلين أو الشات أو الدوائر) بالبروفايل الموسّع ===
window.openProfileModal = function(uid) {
    if (typeof CodyModalsSuite !== "undefined" && CodyModalsSuite.openExtendedProfile) {
        CodyModalsSuite.openExtendedProfile(uid, "about");
    }
};

// مراقبة الضغط على أي عنصر داخل قائمة المتواجدين أو الرسائل يحمل معرف عضو
document.addEventListener("click", (e) => {
    if (e.target && e.target.closest && e.target.closest("img[alt=\"صورة\"], [data-normal-image=\"1\"]")) return;
    const userCard = e.target.closest("#online-users-list [data-uid], #online-users-list > div, #messages-container [data-uid]");
    if (!userCard) return;

    const uid = userCard.getAttribute("data-uid") || userCard.dataset?.uid;
    if (uid) {
        e.preventDefault();
        e.stopPropagation();
        CodyModalsSuite.openExtendedProfile(uid, "about");
    }
}, true);

// === تطوير إرسال الهدايا: إعلان على العام + ظهور الهدية بملء الشاشة بالمنتصف وتكبر للجميع ===
Object.assign(CodyModalsSuite, {
    triggerFullscreenGiftAnimation(icon, senderName, receiverName, giftName) {
        document.getElementById("cc-gift-fullscreen-overlay")?.remove();
        const overlay = document.createElement("div");
        overlay.id = "cc-gift-fullscreen-overlay";
        overlay.innerHTML = `
            <div class="cc-gift-hero-icon">${icon}</div>
            <div class="cc-gift-hero-banner">🎁 أرسل <b>${senderName}</b> هدية <b>${giftName}</b> إلى <b>${receiverName}</b>! ✨</div>
        `;
        document.body.appendChild(overlay);
        setTimeout(() => overlay.remove(), 3700);
    },

    async sendQuickGift(targetUid, targetName, giftLabel, price) {
        if (!currentUser) return;
        if ((currentUser.coins || 0) < price) return alert("رصيدك الذهبي لا يكفي.");

        const roomId = typeof currentRoom !== "undefined" ? currentRoom : "general";
        const icon = giftLabel.trim().split(" ")[0] || "🎁";
        const cleanName = giftLabel.replace(icon, "").trim() || giftLabel;

        // 1. خصم الذهب من المُرسل
        const newCoins = currentUser.coins - price;
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ coins: newCoins });
        currentUser.coins = newCoins;

        // 2. إعلان الهدية على العام في الغرفة
        await window.__ccRef(`rooms/${roomId}/messages`).push({
            uid: currentUser.uid,
            name: currentUser.name,
            text: `🎁 أرسل ${currentUser.name} هدية (${giftLabel}) بقيمة ${price} 🪙 إلى ${targetName}!`,
            isSystem: true,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });

        // 3. بث أنيميشن الهدية بملء الشاشة لكل المتواجدين في الغرفة
        await window.__ccRef(`rooms/${roomId}/gift_broadcast`).set({
            id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            icon,
            giftName: cleanName,
            senderName: currentUser.name,
            receiverName: targetName,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });

        this.close();
    },

    listenRoomGiftBroadcast() {
        let lastId = null;
        setInterval(() => {
            if (typeof db === "undefined") return;
            const roomId = typeof currentRoom !== "undefined" ? currentRoom : "general";
            if (this._boundGiftRoom === roomId) return;
            this._boundGiftRoom = roomId;

            window.__ccRef(`rooms/${roomId}/gift_broadcast`).limitToLast(50).on("value", (snap) => {
                const g = snap.val();
                if (!g || !g.id || g.id === lastId) return;
                // تجاهل الهدايا القديمة التي مر عليها أكثر من 8 ثوانٍ عند دخول الغرفة
                if (g.timestamp && Date.now() - g.timestamp > 8000) {
                    lastId = g.id;
                    return;
                }
                lastId = g.id;
                this.triggerFullscreenGiftAnimation(g.icon || "🎁", g.senderName, g.receiverName, g.giftName);
            });
        }, 1200);
    }
});

CodyModalsSuite.listenRoomGiftBroadcast();

window.CodyModalsSuite = CodyModalsSuite;
