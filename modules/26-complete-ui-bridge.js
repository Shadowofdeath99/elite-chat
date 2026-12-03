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
const __ccRef = (path) => {
  if (window.CCDB && typeof window.CCDB.ref === "function") {
    const r = window.CCDB.ref(path);
    if (r) return r;
  }
  const baseDb = (typeof db !== "undefined" && db) ? db : ((typeof firebase !== "undefined" && firebase.database) ? firebase.database() : null);
  return baseDb ? (path ? baseDb.ref(path) : baseDb.ref()) : null;
};
/**
 * الوحدة 26: الجسر الشامل لتفعيل كافة أزرار وتبويبات لوحة التحكم والمحادثة والبروفايل
 * يربط كل الدوال المستدعاة في index.html بقاعدة بيانات Firebase Realtime Database
 */
(function () {
  function getDb() {
    return typeof firebase !== "undefined" && firebase.database ? firebase.database() : null;
  }

  function getMyProfile() {
    return window.currentUserProfile || {};
  }

  function getMyUid() {
    const p = getMyProfile();
    if (p.uid) return p.uid;
    if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
      return firebase.auth().currentUser.uid;
    }
    return null;
  }

  function getRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function notify(msg) {
    if (window.LiveAlertsAndWall && typeof window.LiveAlertsAndWall.showLiveToast === "function") {
      window.LiveAlertsAndWall.showLiveToast("⚡ نظام النخبة", msg);
    } else {
      alert(msg);
    }
  }

  // =========================================================
  // 1. دليل الرتب الشامل (openRanksGuideModal)
  // =========================================================
  window.openRanksGuideModal = function () {
    const existing = document.getElementById("cc-ranks-guide-overlay");
    if (existing) existing.remove();

    const ranks = [
      { icon: "👑", name: "مؤسس المنصة (Founder)", desc: "صلاحيات كاملة على كافة الغرف، الرتب، الإعدادات، وسجلات النظام." },
      { icon: "💎", name: "أونر شرفي ومالك (Honor Owner / Owner)", desc: "إدارة عليا، منح الرتب، بث الإعلانات العامة، وإدارة المزادات." },
      { icon: "🛡️", name: "سوبر أدمن وأدمن (Super Admin / Admin)", desc: "إدارة الغرف، كتم وحظر المخالفين، وإدارة المايكات والمسابقات." },
      { icon: "💠", name: "VIP ماسي وملكي (VIP Diamond / Royal)", desc: "دخول ملكي بصوت وبانر، تحكم كامل في DJ الراديو، وأولوية المايك." },
      { icon: "✨", name: "VIP ذهبي وفضي (VIP Gold / Silver)", desc: "تلوين الاسم بتدرج ثلاثي، سعة تخزين أكبر، وميزات تفاعلية حصرية." },
      { icon: "👤", name: "عضو مسجل وزائر (Member / Guest)", desc: "المشاركة في الدردشة، الألعاب، المسابقات، وجمع الذهب والخبرة." }
    ];

    const overlay = document.createElement("div");
    overlay.id = "cc-ranks-guide-overlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.7);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;z-index:10090;padding:16px;direction:rtl;";
    overlay.innerHTML = `
      <div style="background:var(--cc-panel-bg,#fff);color:inherit;width:100%;max-width:480px;border-radius:18px;padding:20px;box-shadow:0 20px 45px rgba(0,0,0,0.3);border:1px solid rgba(59,153,216,0.3);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:16px;font-weight:900;">🏆 دليل رتب وصلاحيات شات النخبة VIP</h3>
          <button type="button" id="cc-close-ranks-guide" style="background:none;border:none;font-size:20px;cursor:pointer;color:inherit;">&times;</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:65vh;overflow-y:auto;">
          ${ranks.map(r => `
            <div style="padding:10px 12px;border-radius:12px;background:rgba(59,153,216,0.08);border:1px solid rgba(59,153,216,0.18);">
              <div style="font-weight:800;font-size:13px;margin-bottom:2px;">${r.icon} ${r.name}</div>
              <div style="font-size:12px;opacity:0.85;">${r.desc}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
    document.getElementById("cc-close-ranks-guide").addEventListener("click", () => overlay.remove());
  };

  // =========================================================
  // 2. لوحة إدارة التحكم الشاملة (AcpArchiveModule & UpdaterEngine)
  // =========================================================
  window.AcpArchiveModule = Object.assign(window.AcpArchiveModule || {}, {
    switchAcpTab(tabName) {
      document.querySelectorAll("[data-acp-panel], .acp-tab-panel").forEach((el) => {
        el.style.display = (el.dataset.acpPanel === tabName || el.id === `acp-panel-${tabName}` || el.id === tabName) ? "block" : "none";
      });
      document.querySelectorAll("[data-acp-tab], .acp-tab-btn").forEach((btn) => {
        const active = btn.dataset.acpTab === tabName || (btn.getAttribute("onclick") || "").includes(`'${tabName}'`);
        btn.style.opacity = active ? "1" : "0.7";
        btn.style.fontWeight = active ? "900" : "600";
      });
    },

    createDynamicRoom() {
      const db = getDb();
      if (!db) return;
      const nameInput = document.getElementById("acp-room-name") || document.querySelector("input[placeholder*='اسم الغرفة']");
      const descInput = document.getElementById("acp-room-desc") || document.querySelector("input[placeholder*='وصف']");
      const name = (nameInput ? nameInput.value : prompt("أدخل اسم الغرفة الجديدة:")) || "";
      if (!name.trim()) return notify("يرجى إدخال اسم الغرفة.");

      const roomId = "room_" + Date.now();
      window.__ccRef(`rooms_meta/${roomId}`).set({
        id: roomId,
        name: name.trim(),
        desc: descInput ? descInput.value.trim() : "غرفة تفاعلية في شات النخبة VIP",
        createdAt: Date.now()
      }).then(() => {
        if (nameInput) nameInput.value = "";
        if (descInput) descInput.value = "";
        notify(`✅ تم إنشاء غرفة «${name.trim()}» بنجاح!`);
      });
    },

    saveBotsConfig() {
      const db = getDb();
      if (!db) return;
      const welcomeInput = document.getElementById("acp-bot-welcome") || document.querySelector("textarea[id*='bot'], input[id*='bot']");
      const text = welcomeInput ? welcomeInput.value.trim() : "أهلاً بك في شات النخبة VIP!";
      window.__ccRef("admin_config/bots").set({
        welcomeMessage: text,
        updatedAt: Date.now(),
        updatedBy: getMyProfile().name || "الإدارة"
      }).then(() => notify("✅ تم حفظ إعدادات البوتات والترحيب بنجاح."));
    },

    sendGlobalBroadcast() {
      const db = getDb();
      if (!db) return;
      const input = document.getElementById("acp-global-msg") || document.querySelector("input[id*='broadcast'], textarea[id*='broadcast']");
      const msg = (input ? input.value : prompt("اكتب نص الإعلان الإداري العام:")) || "";
      if (!msg.trim()) return notify("يرجى كتابة نص الإعلان أولاً.");

      const roomId = getRoomId();
      window.__ccRef(`rooms/${roomId}/messages`).push({
        uid: "system_admin_broadcast",
        name: "📢 إعلان إدارة النخبة",
        text: msg.trim(),
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      }).then(() => {
        if (input) input.value = "";
        notify("📢 تم إرسال الإعلان العام في الغرفة بنجاح!");
      });
    },

    updateUserRankOrCoins(targetUid, newRank, addCoins) {
      const db = getDb();
      if (!db || !targetUid) return;
      const ref = window.__ccRef(`profiles/${targetUid}`);
      ref.once("value").then((snap) => {
        const p = snap.val() || {};
        const updates = {};
        if (newRank) updates.rank = newRank;
        if (addCoins) updates.coins = Number(p.coins || 0) + Number(addCoins);
        ref.update(updates).then(() => notify("✅ تم تحديث بيانات العضو في قاعدة البيانات بنجاح."));
      });
    }
  });

  window.UpdaterEngine = Object.assign(window.UpdaterEngine || {}, {
    publishNewRelease() {
      const db = getDb();
      if (!db) return;
      const verInput = document.getElementById("acp-release-version");
      const notesInput = document.getElementById("acp-release-notes");
      const version = (verInput ? verInput.value.trim() : "") || "v2.2-pro";
      const notes = (notesInput ? notesInput.value.trim() : "") || "تحديث شامل للميزات ولوحة التحكم";

      window.__ccRef("system/release").set({
        version,
        notes,
        publishedAt: Date.now(),
        by: getMyProfile().name || "المؤسس"
      }).then(() => notify(`🚀 تم نشر الإصدار ${version} بنجاح!`));
    }
  });

  // =========================================================
  // 3. أدوات تنسيق النص والكتابة (RoomsChatModule)
  // =========================================================
  window.RoomsChatModule = Object.assign(window.RoomsChatModule || {}, {
    toggleBold() {
      const input = document.getElementById("chat-msg-input");
      if (!input) return;
      const isBold = input.style.fontWeight === "900";
      input.style.fontWeight = isBold ? "400" : "900";
      notify(isBold ? "تم إلغاء الخط العريض" : "تم تفعيل الخط العريض (Bold)");
    },

    toggleItalic() {
      const input = document.getElementById("chat-msg-input");
      if (!input) return;
      const isItalic = input.style.fontStyle === "italic";
      input.style.fontStyle = isItalic ? "normal" : "italic";
      notify(isItalic ? "تم إلغاء الخط المائل" : "تم تفعيل الخط المائل (Italic)");
    },

    toggleEmojiDrawer() {
      let drawer = document.getElementById("cc-quick-emoji-drawer");
      if (drawer) {
        drawer.remove();
        return;
      }
      const input = document.getElementById("chat-msg-input");
      if (!input) return;

      const emojis = ["😀", "😂", "😍", "🥰", "😎", "👑", "🔥", "💎", "❤️", "🌹", "👏", "🎉", "🎵", "🎙️", "🪙", "✨", "🤝", "🙏", "💯", "🚀"];
      drawer = document.createElement("div");
      drawer.id = "cc-quick-emoji-drawer";
      drawer.style.cssText = "position:fixed;bottom:108px;right:285px;background:var(--cc-panel-bg,#fff);border:1px solid #93c5fd;border-radius:14px;padding:10px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;z-index:10060;box-shadow:0 12px 28px rgba(0,0,0,0.18);";
      drawer.innerHTML = emojis.map(em => `<button type="button" style="font-size:20px;background:none;border:none;cursor:pointer;padding:4px;border-radius:8px;">${em}</button>`).join("");

      drawer.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          input.value += btn.textContent;
          input.focus();
        });
      });

      document.body.appendChild(drawer);
    }
  });

  // =========================================================
  // 4. الصوتيات والتسجيل (VoiceMicsModule)
  // =========================================================
  let sfxEnabled = true;
  window.VoiceMicsModule = Object.assign(window.VoiceMicsModule || {}, {
    toggleSoundEffects() {
      sfxEnabled = !sfxEnabled;
      window.ccSoundEffectsEnabled = sfxEnabled;
      notify(sfxEnabled ? "🔊 تم تفعيل المؤثرات الصوتية" : "🔇 تم كتم المؤثرات الصوتية");
    },
    toggleVoiceNoteRecording() {
      if (window.VoiceMicsPro && typeof window.VoiceMicsPro.toggleRaiseHand === "function") {
        notify("🎙️ يمكنك التحدث مباشرة عبر شريط المايكات أعلى الدردشة أو طلب المايك.");
      }
    }
  });

  // =========================================================
  // 5. البريد الخاص والأصدقاء (PrivateChatModule & FriendsIgnoreModule)
  // =========================================================
  window.PrivateChatModule = Object.assign(window.PrivateChatModule || {}, {
    openInboxModal() {
      const existing = document.getElementById("cc-inbox-overlay");
      if (existing) existing.remove();

      const overlay = document.createElement("div");
      overlay.id = "cc-inbox-overlay";
      overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:10085;padding:16px;direction:rtl;";
      overlay.innerHTML = `
        <div style="background:var(--cc-panel-bg,#fff);color:inherit;width:100%;max-width:440px;border-radius:16px;padding:18px;box-shadow:0 20px 45px rgba(0,0,0,0.28);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;font-size:15px;font-weight:900;">✉️ صندوق المحادثات الخاصة</h3>
            <button type="button" id="cc-close-inbox" style="background:none;border:none;font-size:20px;cursor:pointer;color:inherit;">&times;</button>
          </div>
          <div id="cc-inbox-list" style="font-size:13px;opacity:0.85;padding:14px;text-align:center;border-radius:12px;background:rgba(59,153,216,0.08);">
            اضغط على أي عضو في قائمة المتصلين لبدء محادثة خاصة فورية معه.
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
      document.getElementById("cc-close-inbox").addEventListener("click", () => overlay.remove());
    },

    clearPrivateHistory() {
      const db = getDb();
      const uid = getMyUid();
      if (!db || !uid) return;
      window.__ccRef(`private_chats/${uid}`).remove().then(() => notify("🗑️ تم مسح سجل المحادثات الخاصة."));
    }
  });

  window.FriendsIgnoreModule = Object.assign(window.FriendsIgnoreModule || {}, {
    openFriendsModal() {
      const db = getDb();
      const uid = getMyUid();
      if (!db || !uid) return notify("يرجى تسجيل الدخول لعرض قائمة الأصدقاء.");

      window.__ccRef(`friends/${uid}`).once("value").then((snap) => {
        const friends = snap.val() || {};
        const names = Object.values(friends).map(f => f.name || "صديق").join("، ");
        notify(names ? `👥 أصدقاؤك الحاليون: ${names}` : "👥 قائمة أصدقائك فارغة حالياً — أضف أصدقاء من بروفايلهم!");
      });
    },

    sendFriendRequest(targetUid, targetName) {
      const db = getDb();
      const uid = getMyUid();
      if (!db || !uid || !targetUid) return;
      window.__ccRef(`friends/${uid}/${targetUid}`).set({
        uid: targetUid,
        name: targetName || "عضو النخبة",
        addedAt: Date.now()
      }).then(() => notify(`🤝 تمت إضافة «${targetName || "العضو"}» إلى قائمة أصدقائك!`));
    },

    toggleIgnoreUser(targetUid, targetName) {
      const db = getDb();
      const uid = getMyUid();
      if (!db || !uid || !targetUid) return;
      const ref = window.__ccRef(`ignored/${uid}/${targetUid}`);
      ref.once("value").then((snap) => {
        if (snap.exists()) {
          ref.remove().then(() => notify(`✅ تم إلغاء تجاهل «${targetName || "العضو"}».`));
        } else {
          ref.set({ uid: targetUid, name: targetName || "عضو", at: Date.now() })
             .then(() => notify(`🚫 تم تجاهل «${targetName || "العضو"}».`));
        }
      });
    }
  });

  // =========================================================
  // 6. إعدادات البروفايل (ProfileSystemModule)
  // =========================================================
  window.ProfileSystemModule = Object.assign(window.ProfileSystemModule || {}, {
    switchProfileTab(tab) {
      if (typeof window.openExtendedProfile === "function") {
        window.openExtendedProfile(getMyUid(), tab);
      }
    },
    saveProfileSettings() {
      const db = getDb();
      const uid = getMyUid();
      if (!db || !uid) return;
      const bioEl = document.getElementById("profile-bio-input");
      const nameEl = document.getElementById("profile-name-input");
      const updates = {};
      if (bioEl) updates.bio = bioEl.value.trim();
      if (nameEl && nameEl.value.trim()) updates.name = nameEl.value.trim();
      window.__ccRef(`profiles/${uid}`).update(updates).then(() => notify("✅ تم حفظ إعدادات البروفايل بنجاح!"));
    },
    changeAccountPassword() {
      if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
        const user = firebase.auth().currentUser;
        if (!user.email) return notify("حسابك مسجل كزائر أو عبر Google.");
        firebase.auth().sendPasswordResetEmail(user.email)
          .then(() => notify(`📧 تم إرسال رابط تغيير كلمة المرور إلى ${user.email}`))
          .catch((err) => notify("تعذر الإرسال: " + err.message));
      }
    }
  });

  // =========================================================
  // 7. مركز الألعاب والظروف (GamesEnvelopesModule)
  // =========================================================
  window.GamesEnvelopesModule = Object.assign(window.GamesEnvelopesModule || {}, {
    openGamesHubModal() {
      if (window.CodyModalsSuite && typeof window.CodyModalsSuite.openGamesCenter === "function") {
        window.CodyModalsSuite.openGamesCenter();
      } else if (typeof window.openGamesCenter === "function") {
        window.openGamesCenter();
      }
    },
    spinDailyWheel() { this.spinWheelAnimated(); },
    spinWheelAnimated() {
      const db = getDb();
      const uid = getMyUid();
      if (!db || !uid) return notify("سجل الدخول لتدوير عجلة الحظ!");
      const prizes = [50, 100, 150, 250, 500];
      const won = prizes[Math.floor(Math.random() * prizes.length)];
      const ref = window.__ccRef(`profiles/${uid}/coins`);
      ref.once("value").then((s) => {
        ref.set(Number(s.val() || 0) + won);
        notify(`🎡 مبروك! ربحت ${won} 🪙 من عجلة الحظ!`);
      });
    },
    createCustomRedEnvelope() {
      if (window.CodyModalsSuite && typeof window.CodyModalsSuite.openRedEnvelopeModal === "function") {
        window.CodyModalsSuite.openRedEnvelopeModal();
      } else if (typeof window.openRedEnvelopeModal === "function") {
        window.openRedEnvelopeModal();
      }
    },
    startRoomTriviaQuiz() {
      if (window.QuizBotModule && typeof window.QuizBotModule.askNow === "function") {
        window.QuizBotModule.askNow();
      }
    },
    rollDiceInRoom() {
      const db = getDb();
      if (!db) return;
      const num = Math.floor(Math.random() * 6) + 1;
      const name = getMyProfile().name || "عضو النخبة";
      window.__ccRef(`rooms/${getRoomId()}/messages`).push({
        uid: "system_dice",
        name: "🎲 نرد النخبة",
        text: `رمى «${name}» النرد وحصل على الرقم (${num})!`,
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      });
    }
  });

  // =========================================================
  // 8. تصدير السجلات (ExportLogsModule)
  // =========================================================
  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  window.ExportLogsModule = Object.assign(window.ExportLogsModule || {}, {
    exportCurrentRoomToTXT() {
      const box = document.getElementById("messages-container");
      const text = box ? box.innerText : "لا توجد رسائل حالياً";
      downloadTextFile(`elite-chat-room-${Date.now()}.txt`, text);
      notify("📥 تم تصدير سجل الغرفة إلى ملف TXT بنجاح!");
    },
    exportAdminArchiveToCSV() {
      const db = getDb();
      if (!db) return;
      window.__ccRef("admin_logs").limitToLast(100).once("value").then((snap) => {
        const logs = snap.val() || {};
        const rows = ["ID,Action,By,Timestamp"];
        Object.entries(logs).forEach(([k, v]) => {
          rows.push(`"${k}","${(v.action || v.text || "").replace(/"/g, "'")}","${v.by || "Admin"}","${v.timestamp || ""}"`);
        });
        downloadTextFile(`elite-chat-admin-logs-${Date.now()}.csv`, rows.join("\n"));
        notify("📥 تم تصدير أرشيف الإدارة بصيغة CSV!");
      });
    }
  });
})();
