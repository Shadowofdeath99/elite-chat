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
const ProfileSystemModule = {
    activeProfileUid: null,
    activeTab: "overview",
    mediaRecorder: null,
    audioChunks: [],

    async openProfile(uid) {
        if (!uid) return;
        this.activeProfileUid = uid;
        this.activeTab = "overview";

        const modal = document.getElementById("profile-modal");
        if (modal) modal.style.display = "flex";

        if (typeof AdvancedProfileEngine !== "undefined") {
            AdvancedProfileEngine.recordProfileVisit(uid).catch(() => {});
        }
        await this.renderFullProfile();
    },

    switchTab(tabName) {
        this.activeTab = tabName;
        this.renderFullProfile();
    },

    buildGradientStyle(c1, c2, c3, angle = 90) {
        if (!c1) return "";
        const col2 = c2 || c1;
        const col3 = c3 || col2;
        return `linear-gradient(${angle}deg, ${c1}, ${col2}, ${col3})`;
    },

    async renderFullProfile() {
        const container = document.getElementById("profile-modal-content");
        if (!container || !this.activeProfileUid) return;

        const snap = await window.__ccRef(`profiles/${this.activeProfileUid}`).once("value");
        const prof = snap.val();
        if (!prof) {
            container.innerHTML = `<div style="padding:30px;text-align:center;">تعذر تحميل بيانات العضو.</div>`;
            return;
        }

        const isOwner = currentUser && currentUser.uid === prof.uid;
        const isStaff = currentUser && ["mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"].includes(currentUser.rank);
        const rankInfo = typeof RanksRegistry !== "undefined" ? RanksRegistry.getRank(prof.rank) : { name: prof.rank || "عضو", color: "#fbbf24" };

        // حساب حصة التخزين بالميجابايت
        const usedMB = typeof AdvancedProfileEngine !== "undefined" ? AdvancedProfileEngine.calculateUsedStorageMB(prof) : 0;
        const limitMB = typeof AdvancedProfileEngine !== "undefined" ? AdvancedProfileEngine.getQuotaLimitMB(prof.rank) : 2;
        const limitLabel = limitMB >= 999999 ? "غير محدود ∞" : `${limitMB} MB`;
        const quotaPct = limitMB >= 999999 ? 15 : Math.min(100, Math.round((usedMB / limitMB) * 100));

        // التدرجات الثلاثية المخصصة
        const nameGrad = prof.nameGrad1 ? `background:${this.buildGradientStyle(prof.nameGrad1, prof.nameGrad2, prof.nameGrad3)};-webkit-background-clip:text;-webkit-text-fill-color:transparent;` : `color:${prof.nameColor || "#fff"};`;
        const rankGrad = prof.rankGrad1 ? `background:${this.buildGradientStyle(prof.rankGrad1, prof.rankGrad2, prof.rankGrad3)};` : `background:${rankInfo.color};`;
        const fullBgStyle = prof.fullBgUrl
            ? `background-image:linear-gradient(rgba(10,14,26,0.82), rgba(10,14,26,0.92)), url('${prof.fullBgUrl}');background-size:cover;background-position:center;`
            : (prof.bgGrad1 ? `background:${this.buildGradientStyle(prof.bgGrad1, prof.bgGrad2, prof.bgGrad3, 135)};` : `background:var(--bg-surface-solid);`);

        const tabs = [
            { id: "overview", label: "👤 نظرة عامة" },
            { id: "voice", label: "🎙️ البصمة والراديو" },
            { id: "trophy", label: "🏆 الكؤوس والألبوم" },
            { id: "compatibility", label: "💘 التوافق والتحدي" },
            { id: "saraha", label: "🎭 الصراحة" },
            { id: "guestbook", label: "✍️ الذكريات والزوار" },
            ...(isOwner || isStaff ? [{ id: "studio", label: isStaff && !isOwner ? "🛡️ الرقابة" : "🎨 استوديو الفخامة" }] : [])
        ];

        let tabBody = "";
        if (this.activeTab === "overview") tabBody = this.renderOverviewTab(prof, rankInfo, usedMB, limitLabel, quotaPct, isOwner);
        else if (this.activeTab === "info") tabBody = this.renderDetailsTab(prof, rankInfo, usedMB, limitLabel);
        else if (this.activeTab === "voice") tabBody = this.renderVoiceTab(prof, isOwner);
        else if (this.activeTab === "trophy") tabBody = await this.renderTrophyTab(prof, isOwner, usedMB, limitLabel);
        else if (this.activeTab === "compatibility") tabBody = await this.renderCompatibilityTab(prof);
        else if (this.activeTab === "saraha") tabBody = await this.renderSarahaTab(prof, isOwner);
        else if (this.activeTab === "guestbook") tabBody = await this.renderGuestbookTab(prof, isOwner);
        else if (this.activeTab === "studio") tabBody = this.renderStudioAndAdminTab(prof, isOwner, isStaff);

        container.style.cssText = `${fullBgStyle} border-radius:18px; border:1px solid rgba(251,191,36,0.35); color:var(--text-main); overflow:hidden; max-height:90vh; display:flex; flex-direction:column;`;
        container.innerHTML = `
            <!-- الغلاف العلوي -->
            <div style="position:relative; height:120px; background:${prof.coverImageUrl ? `url('${prof.coverImageUrl}') center/cover` : 'var(--bg-elevated)'}; flex-shrink:0;">
                <button onclick="document.getElementById('profile-modal').style.display='none'" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,0.65);color:#fff;border:none;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;">✕</button>
                <div style="position:absolute;bottom:-36px;right:20px;display:flex;align-items:flex-end;gap:12px;">
                    <img src="${prof.avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(prof.name)}" style="width:76px;height:76px;border-radius:50%;object-fit:cover;border:3px solid #fbbf24;background:var(--bg-elevated);">
                    <div style="margin-bottom:6px;">
                        <div style="font-size:19px;font-weight:800;${nameGrad}">${prof.name}</div>
                        <span style="${rankGrad} color:#000;font-weight:700;font-size:11px;padding:2px 10px;border-radius:12px;">${rankInfo.name}</span>
                    </div>
                </div>
            </div>

            <!-- شريط الإحصائيات وحصة التخزين -->
            <div style="padding:44px 18px 10px;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.08);font-size:12px;">
                <div style="display:flex;gap:14px;">
                    <span>🪙 ذهب: <b>${prof.coins || 0}</b></span>
                    <span>💎 روبي: <b>${prof.rubies || 0}</b></span>
                    <span>⭐ مستوى: <b>${Math.floor((prof.xp || 0) / 100) + 1}</b></span>
                    <span>⚠️ تنبيهات: <b>${prof.warningsCount || 0}</b></span>
                </div>
                <div style="min-width:170px;">
                    <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;">
                        <span>حصة البروفايل</span>
                        <span>${usedMB} / ${limitLabel}</span>
                    </div>
                    <div style="height:6px;background:rgba(255,255,255,0.12);border-radius:4px;overflow:hidden;margin-top:3px;">
                        <div style="width:${quotaPct}%;height:100%;background:${quotaPct > 85 ? '#ef4444' : '#10b981'};"></div>
                    </div>
                </div>
            </div>

            <!-- شريط التبويبات الـ 7 -->
            <div style="display:flex;overflow-x:auto;gap:6px;padding:10px 14px;background:var(--bg-elevated);border-bottom:1px solid rgba(255,255,255,0.08);flex-shrink:0;">
                ${tabs.map(t => `
                    <button onclick="ProfileSystemModule.switchTab('${t.id}')" style="white-space:nowrap;padding:7px 13px;border-radius:10px;border:none;cursor:pointer;font-size:12px;font-weight:700;background:${this.activeTab === t.id ? '#fbbf24' : 'rgba(255,255,255,0.08)'};color:${this.activeTab === t.id ? '#000' : '#e2e8f0'};">
                        ${t.label}
                    </button>
                `).join("")}
            </div>

            <!-- محتوى التبويب النشط -->
            <div style="padding:16px;overflow-y:auto;flex:1;">
                ${tabBody}
            </div>
        `;
    },

    renderOverviewTab(prof, rankInfo, usedMB, limitLabel, quotaPct, isOwner) {
        return `
            <div style="display:grid;gap:12px;">
                <div style="background:var(--bg-elevated);padding:12px;border-radius:12px;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">النبذة الشخصية</div>
                    <div style="font-size:14px;">${prof.bio || "لا توجد نبذة شخصية بعد."}</div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;font-size:13px;">
                    <div style="background:var(--bg-elevated);padding:10px;border-radius:10px;">🌍 الدولة: <b>${prof.country || "غير محدد"}</b></div>
                    <div style="background:var(--bg-elevated);padding:10px;border-radius:10px;">🏙️ المدينة: <b>${prof.city || "غير محدد"}</b></div>
                    <div style="background:var(--bg-elevated);padding:10px;border-radius:10px;">🎭 المزاج: <b>${prof.mood || "رايق ✨"}</b></div>
                    <div style="background:var(--bg-elevated);padding:10px;border-radius:10px;">💾 التخزين: <b>${usedMB} / ${limitLabel}</b></div>
                </div>
                <div style="background:var(--bg-elevated);padding:12px;border-radius:12px;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">🏅 الشارات والإنجازات</div>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;">
                        <span style="background:var(--bg-surface-solid);border:1px solid var(--border-subtle);padding:5px 10px;border-radius:999px;font-size:11px;font-weight:700;">⭐ ${rankInfo.label || "عضو"}</span>
                        <span style="background:var(--bg-surface-solid);border:1px solid var(--border-subtle);padding:5px 10px;border-radius:999px;font-size:11px;font-weight:700;">🪙 رصيد: ${prof.coins || 0}</span>
                        <span style="background:var(--bg-surface-solid);border:1px solid var(--border-subtle);padding:5px 10px;border-radius:999px;font-size:11px;font-weight:700;">✨ خبرة: ${prof.xp || 0} XP</span>
                        ${prof.voiceIntroData ? '<span style="background:var(--bg-surface-solid);border:1px solid var(--border-subtle);padding:5px 10px;border-radius:999px;font-size:11px;font-weight:700;">🎙️ بصمة صوتية</span>' : ""}
                        ${prof.profileMusicUrl ? '<span style="background:var(--bg-surface-solid);border:1px solid var(--border-subtle);padding:5px 10px;border-radius:999px;font-size:11px;font-weight:700;">🎵 موسيقى شخصية</span>' : ""}
                    </div>
                </div>
                ${!isOwner ? `
                    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
                        <button onclick="PrivateChatModule?.openPrivate?.('${prof.uid}')" style="flex:1;padding:10px;border-radius:10px;border:none;background:#3b82f6;color:#fff;font-weight:700;cursor:pointer;">💬 رسالة خاصة</button>
                        <button onclick="ProfileSystemModule.switchTab('compatibility')" style="flex:1;padding:10px;border-radius:10px;border:none;background:#f59e0b;color:#000;font-weight:700;cursor:pointer;">⚔️ تحدي بالذهب</button>
                        <button onclick="ProfileSystemModule.switchTab('saraha')" style="flex:1;padding:10px;border-radius:10px;border:none;background:#8b5cf6;color:#fff;font-weight:700;cursor:pointer;">🎭 صارحه سراً</button>
                    </div>
                ` : ""}
            </div>
        `;
    },

    renderDetailsTab(prof, rankInfo, usedMB, limitLabel) {
        return `
            <div style="display:grid;gap:12px;">
                <div style="background:var(--bg-elevated);padding:14px;border-radius:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;font-size:13px;">
                    <div style="background:var(--bg-surface-solid);padding:10px;border-radius:10px;border:1px solid var(--border-subtle);">👤 النوع: <b>${prof.gender || "غير محدد"}</b></div>
                    <div style="background:var(--bg-surface-solid);padding:10px;border-radius:10px;border:1px solid var(--border-subtle);">🎂 العمر: <b>${prof.age || "غير محدد"}</b></div>
                    <div style="background:var(--bg-surface-solid);padding:10px;border-radius:10px;border:1px solid var(--border-subtle);">💍 الحالة الاجتماعية: <b>${prof.relationship || "غير محدد"}</b></div>
                    <div style="background:var(--bg-surface-solid);padding:10px;border-radius:10px;border:1px solid var(--border-subtle);">🌍 الدولة / المدينة: <b>${prof.country || "-"} / ${prof.city || "-"}</b></div>
                    <div style="background:var(--bg-surface-solid);padding:10px;border-radius:10px;border:1px solid var(--border-subtle);">🛡️ الرتبة: <b>${rankInfo.label || "عضو"}</b></div>
                    <div style="background:var(--bg-surface-solid);padding:10px;border-radius:10px;border:1px solid var(--border-subtle);">📦 المساحة المستخدمة: <b>${usedMB} / ${limitLabel}</b></div>
                </div>
                <div style="background:var(--bg-elevated);padding:12px;border-radius:12px;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">✨ الاهتمامات والروابط</div>
                    <div style="font-size:13px;">${prof.interests || "لم يضف العضو اهتمامات أو روابط بعد."}</div>
                </div>
            </div>
        `;
    },

    renderVoiceTab(prof, isOwner) {
        return `
            <div style="display:grid;gap:14px;">
                <div style="background:var(--bg-elevated);padding:14px;border-radius:12px;">
                    <h4 style="margin:0 0 8px;color:#fbbf24;">🎙️ البصمة الصوتية الترحيبية (10 ثوانٍ)</h4>
                    ${prof.voiceIntroData ? `<audio controls src="${prof.voiceIntroData}" style="width:100%;margin-bottom:8px;"></audio>` : `<p style="font-size:13px;color:var(--text-muted);">لم يقم العضو بتسجيل بصمة صوتية بعد.</p>`}
                    ${isOwner ? `
                        <div style="display:flex;gap:8px;margin-top:8px;">
                            <button onclick="ProfileSystemModule.startVoiceRecord()" style="padding:8px 14px;border-radius:8px;border:none;background:#ef4444;color:#fff;font-weight:700;cursor:pointer;">⏺️ بدء التسجيل (10ث)</button>
                            <button onclick="ProfileSystemModule.stopVoiceRecord()" style="padding:8px 14px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:700;cursor:pointer;">⏹️ إيقاف وحفظ</button>
                        </div>
                    ` : ""}
                </div>
                <div style="background:var(--bg-elevated);padding:14px;border-radius:12px;">
                    <h4 style="margin:0 0 8px;color:#38bdf8;">🎵 الراديو الشخصي وأغنية البروفايل</h4>
                    ${prof.profileMusicUrl ? `<audio controls src="${prof.profileMusicUrl}" style="width:100%;"></audio>` : `<p style="font-size:13px;color:var(--text-muted);">لا توجد موسيقى مضافة.</p>`}
                    ${isOwner ? `
                        <div style="display:flex;gap:8px;margin-top:8px;">
                            <input id="prof-music-input" value="${prof.profileMusicUrl || ''}" placeholder="ضع رابط MP3 مباشر..." style="flex:1;padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                            <button onclick="ProfileSystemModule.saveMusicUrl()" style="padding:8px 14px;border-radius:8px;border:none;background:#fbbf24;color:#000;font-weight:700;cursor:pointer;">حفظ</button>
                        </div>
                    ` : ""}
                </div>
            </div>
        `;
    },

    async renderTrophyTab(prof, isOwner, usedMB, limitLabel) {
        const album = prof.album ? Object.entries(prof.album) : [];
        const gifts = prof.gifts ? Object.values(prof.gifts) : [];
        return `
            <div style="display:grid;gap:14px;">
                <div style="background:var(--bg-elevated);padding:12px;border-radius:12px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <h4 style="margin:0;color:#fbbf24;">🖼️ ألبوم الصور والخلفيات المتحركة (${usedMB} / ${limitLabel})</h4>
                        ${isOwner ? `<label style="background:#10b981;color:#000;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">+ رفع صورة/GIF<input type="file" accept="image/*" onchange="ProfileSystemModule.uploadAlbumAsset(event)" style="display:none;"></label>` : ""}
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;">
                        ${album.length ? album.map(([id, url]) => `
                            <div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.15);">
                                <img src="${url}" style="width:100%;height:95px;object-fit:cover;display:block;">
                                ${isOwner ? `<button onclick="ProfileSystemModule.deleteAlbumAsset('${id}')" style="position:absolute;top:4px;right:4px;background:rgba(239,68,68,0.9);color:#fff;border:none;border-radius:6px;padding:2px 6px;font-size:10px;cursor:pointer;">حذف</button>` : ""}
                            </div>
                        `).join("") : `<div style="font-size:12px;color:var(--text-muted);">الألبوم فارغ حالياً.</div>`}
                    </div>
                </div>
                <div style="background:var(--bg-elevated);padding:12px;border-radius:12px;">
                    <h4 style="margin:0 0 8px;color:#f472b6;">🎁 الهدايا والمقتنيات (${gifts.length})</h4>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">
                        ${gifts.length ? gifts.map(g => `<span style="background:rgba(255,255,255,0.08);padding:6px 10px;border-radius:10px;font-size:12px;">${g.icon || "🎁"} ${g.name || "هدية"}</span>`).join("") : `<span style="font-size:12px;color:var(--text-muted);">لا توجد هدايا مستلمة بعد.</span>`}
                    </div>
                </div>
            </div>
        `;
    },

    async renderCompatibilityTab(prof) {
        const comp = typeof AdvancedProfileEngine !== "undefined" && currentUser
            ? await AdvancedProfileEngine.calculateBehavioralCompatibility(currentUser.uid, prof.uid)
            : { score: 80, details: ["توافق جيد!"] };

        return `
            <div style="display:grid;gap:14px;">
                <div style="background:var(--bg-elevated);padding:16px;border-radius:14px;text-align:center;">
                    <div style="font-size:13px;color:#cbd5e1;">مقياس التوافق السلوكي والزمني</div>
                    <div style="font-size:38px;font-weight:900;color:#fbbf24;margin:6px 0;">${comp.score}%</div>
                    <div style="text-align:right;display:grid;gap:6px;margin-top:10px;font-size:12px;background:var(--bg-app);padding:10px;border-radius:10px;">
                        ${comp.details.map(d => `<div>${d}</div>`).join("")}
                    </div>
                </div>

                ${currentUser && currentUser.uid !== prof.uid ? `
                    <div style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.4);padding:14px;border-radius:14px;">
                        <h4 style="margin:0 0 8px;color:#fbbf24;">⚔️ تحدي الرهان الحر بالذهب (بلا قيود)</h4>
                        <p style="font-size:12px;color:#cbd5e1;margin:0 0 10px;">حدد أي مبلغ من رصيدك الذهبي (رصيدك: ${currentUser.coins || 0} 🪙) وتحدَّ ${prof.name} مباشرة!</p>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <input id="duel-bet-amount" type="number" min="1" placeholder="أدخل مبلغ الذهب..." style="flex:1;min-width:120px;padding:9px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                            <select id="duel-game-type" style="padding:9px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                                <option value="dice">🎲 نرد الحظ</option>
                                <option value="rps">✊✋✌️ حجر ورقة مقص</option>
                            </select>
                            <button onclick="ProfileSystemModule.triggerOpenDuel('${prof.uid}')" style="padding:9px 16px;border-radius:8px;border:none;background:#fbbf24;color:#000;font-weight:800;cursor:pointer;">إرسال التحدي</button>
                        </div>
                    </div>
                ` : ""}
            </div>
        `;
    },

    async renderSarahaTab(prof, isOwner) {
        const snap = await window.__ccRef(`saraha/${prof.uid}`).limitToLast(25).once("value");
        const msgs = snap.val() ? Object.entries(snap.val()).reverse() : [];
        const visibleMsgs = isOwner ? msgs : msgs.filter(([, m]) => m.isPublic);

        return `
            <div style="display:grid;gap:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <h4 style="margin:0;color:#c084fc;">🎭 صندوق الصراحة السري</h4>
                    ${isOwner ? `
                        <button onclick="ProfileSystemModule.toggleSaraha(${!prof.sarahaLocked})" style="padding:6px 12px;border-radius:8px;border:none;background:${prof.sarahaLocked ? '#10b981' : '#ef4444'};color:#fff;font-size:12px;font-weight:700;cursor:pointer;">
                            ${prof.sarahaLocked ? "🔓 فتح الصراحة" : "🔒 قفل الصراحة"}
                        </button>
                    ` : ""}
                </div>

                ${!isOwner ? (prof.sarahaLocked ? `<div style="padding:12px;background:rgba(239,68,68,0.15);border-radius:10px;font-size:13px;">🔒 صاحب البروفايل أغلق استقبال رسائل الصراحة حالياً.</div>` : `
                    <div style="display:grid;gap:8px;background:var(--bg-elevated);padding:12px;border-radius:12px;">
                        <textarea id="saraha-msg-input" rows="2" placeholder="اكتب رسالة صراحة مجهولة الهوية لـ ${prof.name}..." style="width:100%;padding:9px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);resize:none;"></textarea>
                        <button onclick="ProfileSystemModule.submitSaraha('${prof.uid}')" style="padding:9px;border-radius:8px;border:none;background:#8b5cf6;color:#fff;font-weight:700;cursor:pointer;">إرسال بسرية تامة 🎭</button>
                    </div>
                `) : ""}

                <div style="display:grid;gap:8px;">
                    ${visibleMsgs.length ? visibleMsgs.map(([id, m]) => `
                        <div style="background:var(--bg-elevated);padding:10px;border-radius:10px;border-right:3px solid #8b5cf6;">
                            <div style="font-size:13px;">"${m.text}"</div>
                            ${currentUser?.uid === APP_CONFIG.FOUNDER_UID ? `<div style="font-size:10px;color:#f59e0b;margin-top:3px;">[رقابة المؤسس: ${m.senderUid} - ${m.senderHint || ""}]</div>` : ""}
                            ${m.reply ? `<div style="margin-top:6px;padding:6px 10px;background:rgba(139,92,246,0.18);border-radius:8px;font-size:12px;">↩️ <b>الرد:</b> ${m.reply}</div>` : ""}
                            ${isOwner ? `
                                <div style="display:flex;gap:6px;margin-top:6px;">
                                    <input id="reply-${id}" placeholder="اكتب رداً علنياً..." style="flex:1;padding:5px 8px;border-radius:6px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);font-size:12px;">
                                    <button onclick="ProfileSystemModule.replySaraha('${id}')" style="padding:5px 10px;border-radius:6px;border:none;background:#10b981;color:#000;font-size:11px;font-weight:700;cursor:pointer;">نشر الرد</button>
                                </div>
                            ` : ""}
                        </div>
                    `).join("") : `<div style="font-size:12px;color:var(--text-muted);">لا توجد رسائل صراحة منشورة بعد.</div>`}
                </div>
            </div>
        `;
    },

    async renderGuestbookTab(prof, isOwner) {
        const [notesSnap, visitsSnap] = await Promise.all([
            window.__ccRef(`guestbook/${prof.uid}`).limitToLast(20).once("value"),
            window.__ccRef(`profile_visits/${prof.uid}`).limitToLast(12).once("value")
        ]);
        const notes = notesSnap.val() ? Object.entries(notesSnap.val()).reverse() : [];
        const visits = visitsSnap.val() ? Object.values(visitsSnap.val()).reverse() : [];

        return `
            <div style="display:grid;gap:14px;">
                <div style="background:var(--bg-elevated);padding:10px;border-radius:12px;">
                    <div style="font-size:12px;color:#fbbf24;margin-bottom:6px;">👀 آخر زوار البروفايل (${visits.length})</div>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;">
                        ${visits.length ? visits.map(v => `<span onclick="ProfileSystemModule.openProfile('${v.uid}')" style="cursor:pointer;background:rgba(255,255,255,0.08);padding:4px 9px;border-radius:12px;font-size:11px;">${v.name}</span>`).join("") : `<span style="font-size:11px;color:var(--text-muted);">لا يوجد زوار مسجلون بعد.</span>`}
                    </div>
                </div>

                ${!isOwner ? `
                    <div style="display:flex;gap:8px;">
                        <input id="guestbook-input" placeholder="اترك توقيعاً أو ذكرى جميلة..." style="flex:1;padding:9px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                        <button onclick="ProfileSystemModule.postGuestbook('${prof.uid}')" style="padding:9px 14px;border-radius:8px;border:none;background:#fbbf24;color:#000;font-weight:700;cursor:pointer;">توقيع ✍️</button>
                    </div>
                ` : ""}

                <div style="display:grid;gap:8px;">
                    ${notes.length ? notes.map(([, n]) => `
                        <div style="background:var(--bg-elevated);padding:9px 12px;border-radius:10px;">
                            <div style="font-size:12px;font-weight:700;color:#38bdf8;">${n.fromName}</div>
                            <div style="font-size:13px;margin-top:3px;">${n.text}</div>
                        </div>
                    `).join("") : `<div style="font-size:12px;color:var(--text-muted);">دفتر الذكريات فارغ حالياً.</div>`}
                </div>
            </div>
        `;
    },

    renderStudioAndAdminTab(prof, isOwner, isStaff) {
        return `
            <div style="display:grid;gap:14px;">
                ${isOwner ? `
                    <div style="background:var(--bg-elevated);padding:12px;border-radius:12px;display:grid;gap:10px;">
                        <h4 style="margin:0;color:#fbbf24;">🎨 استوديو الفخامة الحر (تدرج ثلاثي + خلفيات متحركة)</h4>
                        <input id="edit-prof-name" value="${prof.name || ''}" placeholder="الاسم المستعار" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                        <input id="edit-prof-bio" value="${prof.bio || ''}" placeholder="النبذة الشخصية" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;">
                            <input id="edit-prof-country" value="${prof.country || ''}" placeholder="الدولة" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                            <input id="edit-prof-city" value="${prof.city || ''}" placeholder="المدينة" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                            <input id="edit-prof-mood" value="${prof.mood || ''}" placeholder="المزاج الحالي" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                        </div>
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;">
                            <select id="edit-prof-gender" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                                <option value="" ${!prof.gender ? "selected" : ""}>النوع (غير محدد)</option>
                                <option value="ذكر" ${prof.gender === "ذكر" ? "selected" : ""}>ذكر</option>
                                <option value="أنثى" ${prof.gender === "أنثى" ? "selected" : ""}>أنثى</option>
                            </select>
                            <input id="edit-prof-age" value="${prof.age || ''}" placeholder="العمر" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                            <input id="edit-prof-rel" value="${prof.relationship || ''}" placeholder="الحالة الاجتماعية" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                        </div>
                        <input id="edit-prof-interests" value="${prof.interests || ''}" placeholder="الاهتمامات أو الروابط (مثال: برمجة، موسيقى، سفر)" style="padding:8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-main);">
                        <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;">
                            <input type="checkbox" id="edit-prof-hide-visits" ${prof.hideVisitors ? "checked" : ""}>
                            <span>إخفاء اسمي من سجل زوار البروفيل</span>
                        </label>

                        <div style="font-size:12px;color:#cbd5e1;">تدرج الاسم الثلاثي (3 ألوان):</div>
                        <div style="display:flex;gap:8px;">
                            <input type="color" id="name-g1" value="${prof.nameGrad1 || '#fbbf24'}">
                            <input type="color" id="name-g2" value="${prof.nameGrad2 || '#f43f5e'}">
                            <input type="color" id="name-g3" value="${prof.nameGrad3 || '#38bdf8'}">
                        </div>

                        <div style="font-size:12px;color:#cbd5e1;">تدرج شارة الرتبة الثلاثي (3 ألوان):</div>
                        <div style="display:flex;gap:8px;">
                            <input type="color" id="rank-g1" value="${prof.rankGrad1 || '#fbbf24'}">
                            <input type="color" id="rank-g2" value="${prof.rankGrad2 || '#f59e0b'}">
                            <input type="color" id="rank-g3" value="${prof.rankGrad3 || '#fde047'}">
                        </div>

                        <div style="font-size:12px;color:#cbd5e1;">تدرج خلفية البروفايل الثلاثي (3 ألوان):</div>
                        <div style="display:flex;gap:8px;">
                            <input type="color" id="bg-g1" value="${prof.bgGrad1 || '#0f172a'}">
                            <input type="color" id="bg-g2" value="${prof.bgGrad2 || '#1e1b4b'}">
                            <input type="color" id="bg-g3" value="${prof.bgGrad3 || '#311042'}">
                        </div>

                        <div style="display:flex;flex-wrap:wrap;gap:8px;">
                            <label style="background:#3b82f6;color:#fff;padding:7px 12px;border-radius:8px;font-size:12px;cursor:pointer;">🖼️ صورة/GIF البروفايل<input type="file" accept="image/*" onchange="ProfileSystemModule.uploadDirectImage(event,'avatarUrl')" style="display:none;"></label>
                            <label style="background:#8b5cf6;color:#fff;padding:7px 12px;border-radius:8px;font-size:12px;cursor:pointer;">🌄 غلاف/GIF علوي<input type="file" accept="image/*" onchange="ProfileSystemModule.uploadDirectImage(event,'coverImageUrl')" style="display:none;"></label>
                            <label style="background:#ec4899;color:#fff;padding:7px 12px;border-radius:8px;font-size:12px;cursor:pointer;">🌌 خلفية البروفايل الكاملة (GIF)<input type="file" accept="image/*" onchange="ProfileSystemModule.uploadDirectImage(event,'fullBgUrl')" style="display:none;"></label>
                        </div>

                        <button onclick="ProfileSystemModule.saveLuxuryStudio()" style="padding:10px;border-radius:10px;border:none;background:#10b981;color:#000;font-weight:800;cursor:pointer;">💾 حفظ كافة التعديلات</button>
                    </div>
                ` : ""}

                ${isStaff && !isOwner ? `
                    <div style="background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.4);padding:14px;border-radius:12px;display:grid;gap:10px;">
                        <h4 style="margin:0;color:#f87171;">🛡️ غرفة العمليات والرقابة والحظر المتسلسل</h4>
                        <div style="font-size:11px;color:#cbd5e1;">
                            IP: <b>${prof.lastIdentity?.ip || "غير مسجل"}</b> | النطاق: <b>${prof.lastIdentity?.subnet || "-"}</b> | البصمة: <b>${prof.lastIdentity?.dna || "-"}</b>
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:8px;">
                            <button onclick="ProfileSystemModule.issueBehavioralWarning('${prof.uid}')" style="padding:8px 12px;border-radius:8px;border:none;background:#f59e0b;color:#000;font-weight:700;cursor:pointer;">⚠️ تسجيل تنبيه سلوكي (-8% توافق)</button>
                            <button onclick="ProfileSystemModule.executeCascadingBan('${prof.uid}', false)" style="padding:8px 12px;border-radius:8px;border:none;background:#ef4444;color:#fff;font-weight:700;cursor:pointer;">🚫 حظر ثنائي متسلسل (IP + جهاز + عدوى)</button>
                            <button onclick="ProfileSystemModule.executeCascadingBan('${prof.uid}', true)" style="padding:8px 12px;border-radius:8px;border:none;background:#7f1d1d;color:#fff;font-weight:700;cursor:pointer;">☢️ حظر شامل للنطاق بالكامل (Subnet)</button>
                        </div>
                    </div>
                ` : ""}
            </div>
        `;
    },

    // === الدوال التنفيذية ===
    async saveLuxuryStudio() {
        if (!currentUser) return;
        const updates = {
            name: document.getElementById("edit-prof-name")?.value.trim() || currentUser.name,
            bio: document.getElementById("edit-prof-bio")?.value.trim() || "",
            country: document.getElementById("edit-prof-country")?.value.trim() || "",
            city: document.getElementById("edit-prof-city")?.value.trim() || "",
            mood: document.getElementById("edit-prof-mood")?.value.trim() || "رايق ✨",
            gender: document.getElementById("edit-prof-gender")?.value || "",
            age: document.getElementById("edit-prof-age")?.value.trim() || "",
            relationship: document.getElementById("edit-prof-rel")?.value.trim() || "",
            interests: document.getElementById("edit-prof-interests")?.value.trim() || "",
            hideVisitors: Boolean(document.getElementById("edit-prof-hide-visits")?.checked),
            nameGrad1: document.getElementById("name-g1")?.value || "",
            nameGrad2: document.getElementById("name-g2")?.value || "",
            nameGrad3: document.getElementById("name-g3")?.value || "",
            rankGrad1: document.getElementById("rank-g1")?.value || "",
            rankGrad2: document.getElementById("rank-g2")?.value || "",
            rankGrad3: document.getElementById("rank-g3")?.value || "",
            bgGrad1: document.getElementById("bg-g1")?.value || "",
            bgGrad2: document.getElementById("bg-g2")?.value || "",
            bgGrad3: document.getElementById("bg-g3")?.value || ""
        };
        await window.__ccRef(`profiles/${currentUser.uid}`).update(updates);
        Object.assign(currentUser, updates);
        alert("تم حفظ إعدادات الفخامة بنجاح ✨");
        this.renderFullProfile();
    },

    uploadDirectImage(event, fieldName) {
        const file = event.target.files?.[0];
        if (!file || !currentUser) return;
        const check = AdvancedProfileEngine.canUploadAsset(currentUser, file.size);
        if (!check.allowed) return alert(check.message);

        const reader = new FileReader();
        reader.onload = async (e) => {
            await window.__ccRef(`profiles/${currentUser.uid}`).update({ [fieldName]: e.target.result });
            currentUser[fieldName] = e.target.result;
            this.renderFullProfile();
        };
        reader.readAsDataURL(file);
    },

    uploadAlbumAsset(event) {
        const file = event.target.files?.[0];
        if (!file || !currentUser) return;
        const check = AdvancedProfileEngine.canUploadAsset(currentUser, file.size);
        if (!check.allowed) return alert(check.message);

        const reader = new FileReader();
        reader.onload = async (e) => {
            await window.__ccRef(`profiles/${currentUser.uid}/album`).push(e.target.result);
            this.renderFullProfile();
        };
        reader.readAsDataURL(file);
    },

    async deleteAlbumAsset(id) {
        if (!currentUser) return;
        await window.__ccRef(`profiles/${currentUser.uid}/album/${id}`).remove();
        this.renderFullProfile();
    },

    async startVoiceRecord() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.audioChunks = [];
            this.mediaRecorder = new MediaRecorder(stream);
            this.mediaRecorder.ondataavailable = e => this.audioChunks.push(e.data);
            this.mediaRecorder.onstop = () => {
                const blob = new Blob(this.audioChunks, { type: "audio/webm" });
                const check = AdvancedProfileEngine.canUploadAsset(currentUser, blob.size);
                if (!check.allowed) return alert(check.message);
                const reader = new FileReader();
                reader.onload = async (ev) => {
                    await window.__ccRef(`profiles/${currentUser.uid}`).update({ voiceIntroData: ev.target.result });
                    currentUser.voiceIntroData = ev.target.result;
                    this.renderFullProfile();
                };
                reader.readAsDataURL(blob);
                stream.getTracks().forEach(t => t.stop());
            };
            this.mediaRecorder.start();
            setTimeout(() => { if (this.mediaRecorder?.state === "recording") this.mediaRecorder.stop(); }, 10000);
            alert("بدأ التسجيل الصوتي (الحد الأقصى 10 ثوانٍ)...");
        } catch (e) {
            alert("تعذر الوصول للميكروفون: " + e.message);
        }
    },

    stopVoiceRecord() {
        if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
            this.mediaRecorder.stop();
        }
    },

    async saveMusicUrl() {
        const url = document.getElementById("prof-music-input")?.value.trim() || "";
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ profileMusicUrl: url });
        currentUser.profileMusicUrl = url;
        alert("تم حفظ رابط الموسيقى 🎵");
        this.renderFullProfile();
    },

    async triggerOpenDuel(targetUid) {
        try {
            const amount = document.getElementById("duel-bet-amount")?.value;
            const game = document.getElementById("duel-game-type")?.value;
            await AdvancedProfileEngine.sendOpenStakeDuel(targetUid, amount, game);
            alert(`تم إرسال التحدي بقيمة ${amount} ذهب بنجاح ⚔️`);
        } catch (e) {
            alert(e.message);
        }
    },

    async submitSaraha(targetUid) {
        try {
            const text = document.getElementById("saraha-msg-input")?.value;
            await AdvancedProfileEngine.sendSarahaMessage(targetUid, text);
            alert("تم إرسال رسالتك بسرية تامة 🎭");
            this.renderFullProfile();
        } catch (e) {
            alert(e.message);
        }
    },

    async replySaraha(msgId) {
        const reply = document.getElementById(`reply-${msgId}`)?.value;
        if (!reply?.trim()) return;
        await AdvancedProfileEngine.replyToSaraha(msgId, reply);
        this.renderFullProfile();
    },

    async toggleSaraha(lockState) {
        await AdvancedProfileEngine.toggleSarahaLock(lockState);
        this.renderFullProfile();
    },

    async postGuestbook(targetUid) {
        const text = document.getElementById("guestbook-input")?.value.trim();
        if (!text || !currentUser) return;
        await window.__ccRef(`guestbook/${targetUid}`).push({
            fromUid: currentUser.uid,
            fromName: currentUser.name,
            text,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        this.renderFullProfile();
    },

    async issueBehavioralWarning(targetUid) {
        const snap = await window.__ccRef(`profiles/${targetUid}/warningsCount`).once("value");
        const nextCount = (snap.val() || 0) + 1;
        await window.__ccRef(`profiles/${targetUid}`).update({ warningsCount: nextCount });
        alert(`تم تسجيل تنبيه سلوكي على العضو (إجمالي التنبيهات: ${nextCount}).`);
        this.renderFullProfile();
    },

    async executeCascadingBan(targetUid, strictSubnet) {
        if (!confirm("تأكيد تنفيذ الحظر الثنائي المتسلسل؟ سيتم ربط الجهاز والشبكة وحظر أي حساب يدخل منهما تلقائياً.")) return;
        await CascadingBanSystem.banUserCascading(targetUid, "حظر إداري متسلسل", strictSubnet);
        alert("تم تنفيذ الحظر المتسلسل بنجاح 🚫");
        this.renderFullProfile();
    }
};
