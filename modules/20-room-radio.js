/**
 * الوحدة 20: راديو وموسيقى الغرفة المباشرة (Room Radio & DJ)
 * متوافق مع Firebase Realtime Database والهوية البصرية لشات النخبة VIP
 */
(function () {
  const DEFAULT_STATIONS = [
    { name: "🎵 موسيقى هادئة واسترخاء (Chill Lounge)", url: "https://streams.ilovemusic.de/iloveradio17.mp3" },
    { name: "🎷 جاز وكلاسيكيات راقية (Smooth Jazz)", url: "https://streams.ilovemusic.de/iloveradio10.mp3" },
    { name: "🔥 هيتس عربي وعالمي (Top Hits)", url: "https://streams.ilovemusic.de/iloveradio1.mp3" },
    { name: "🌙 سهرة ليلية (Night Vibes)", url: "https://streams.ilovemusic.de/iloveradio7.mp3" }
  ];

  let audioEl = null;
  let isLocalPlaying = false;
  let currentRadioData = { active: false, title: "راديو النخبة متوقف حالياً", url: "", djName: "" };
  let activeListenerRoom = null;

  function injectRadioStyles() {
    if (document.getElementById("cc-radio-styles")) return;
    const style = document.createElement("style");
    style.id = "cc-radio-styles";
    style.textContent = `
      #cc-room-radio-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 7px 14px;
        margin: 6px 10px 2px 10px;
        border-radius: 12px;
        background: linear-gradient(135deg, rgba(84, 110, 134, 0.12), rgba(59, 153, 216, 0.14));
        border: 1px solid rgba(59, 153, 216, 0.25);
        backdrop-filter: blur(6px);
        font-size: 13px;
        transition: all 0.25s ease;
        z-index: 20;
      }
      body.dark-theme #cc-room-radio-bar {
        background: linear-gradient(135deg, rgba(22, 32, 50, 0.92), rgba(30, 48, 74, 0.88));
        border-color: rgba(59, 153, 216, 0.35);
        color: #f1f5f9;
      }
      .cc-radio-info {
        display: flex;
        align-items: center;
        gap: 9px;
        overflow: hidden;
        flex: 1;
      }
      .cc-radio-equalizer {
        display: inline-flex;
        align-items: flex-end;
        gap: 2px;
        height: 14px;
        width: 16px;
        flex-shrink: 0;
      }
      .cc-radio-equalizer span {
        display: block;
        width: 3px;
        height: 4px;
        background: #3b99d8;
        border-radius: 2px;
        transition: height 0.2s ease;
      }
      .cc-radio-equalizer.playing span:nth-child(1) { animation: ccEqPulse 0.6s infinite alternate; }
      .cc-radio-equalizer.playing span:nth-child(2) { animation: ccEqPulse 0.4s infinite alternate 0.2s; }
      .cc-radio-equalizer.playing span:nth-child(3) { animation: ccEqPulse 0.7s infinite alternate 0.1s; }
      @keyframes ccEqPulse {
        0% { height: 4px; background: #3b99d8; }
        100% { height: 14px; background: #f58220; }
      }
      .cc-radio-title {
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .cc-radio-dj {
        font-size: 11px;
        opacity: 0.75;
        white-space: nowrap;
      }
      .cc-radio-controls {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .cc-radio-btn {
        border: none;
        border-radius: 8px;
        padding: 5px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: transform 0.15s ease, opacity 0.15s ease;
      }
      .cc-radio-btn:hover { transform: translateY(-1px); opacity: 0.92; }
      .cc-radio-btn-play { background: #22c55e; color: #fff; }
      .cc-radio-btn-play.paused { background: #3b99d8; color: #fff; }
      .cc-radio-btn-dj { background: #f58220; color: #fff; }
      .cc-radio-vol {
        width: 65px;
        accent-color: #3b99d8;
        cursor: pointer;
      }
      #cc-dj-modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.65);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 16px;
      }
      .cc-dj-modal {
        background: var(--cc-panel-bg, #ffffff);
        color: inherit;
        width: 100%;
        max-width: 440px;
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
        border: 1px solid rgba(59, 153, 216, 0.25);
      }
      body.dark-theme .cc-dj-modal {
        background: #1e293b;
        color: #f8fafc;
      }
      .cc-dj-station-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 9px 12px;
        border-radius: 10px;
        margin-bottom: 6px;
        background: rgba(59, 153, 216, 0.08);
        cursor: pointer;
        font-weight: 600;
        font-size: 13px;
        transition: background 0.2s;
      }
      .cc-dj-station-item:hover {
        background: rgba(59, 153, 216, 0.2);
      }
    `;
    document.head.appendChild(style);
  }

  function getActiveRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function ensureAudioElement() {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.crossOrigin = "anonymous";
      audioEl.volume = 0.6;
      audioEl.addEventListener("error", () => {
        isLocalPlaying = false;
        updateRadioBarUI();
      });
    }
    return audioEl;
  }

  function createRadioBar() {
    const centerChat = document.getElementById("center-chat");
    if (!centerChat || document.getElementById("cc-room-radio-bar")) return;

    const bar = document.createElement("div");
    bar.id = "cc-room-radio-bar";
    bar.innerHTML = `
      <div class="cc-radio-info">
        <div class="cc-radio-equalizer" id="cc-radio-eq">
          <span></span><span></span><span></span>
        </div>
        <div style="overflow:hidden;">
          <div class="cc-radio-title" id="cc-radio-title-text">📻 راديو النخبة المباشر — في انتظار البث</div>
          <div class="cc-radio-dj" id="cc-radio-dj-text">اضغط على DJ لاختيار محطة أو تشغيل رابط صوتي</div>
        </div>
      </div>
      <div class="cc-radio-controls">
        <input type="range" id="cc-radio-vol-slider" class="cc-radio-vol" min="0" max="1" step="0.05" value="0.6" title="مستوى الصوت">
        <button type="button" id="cc-radio-toggle-btn" class="cc-radio-btn cc-radio-btn-play paused" title="تشغيل / إيقاف الصوت لديك">
          <i class="fas fa-play"></i> <span>استماع</span>
        </button>
        <button type="button" id="cc-radio-dj-btn" class="cc-radio-btn cc-radio-btn-dj" title="إدارة راديو الغرفة">
          <i class="fas fa-broadcast-tower"></i> <span>DJ</span>
        </button>
      </div>
    `;

    const messagesBox = document.getElementById("messages-container");
    if (messagesBox && messagesBox.parentNode === centerChat) {
      centerChat.insertBefore(bar, messagesBox);
    } else {
      centerChat.prepend(bar);
    }

    document.getElementById("cc-radio-toggle-btn").addEventListener("click", toggleLocalAudio);
    document.getElementById("cc-radio-dj-btn").addEventListener("click", openDjModal);
    document.getElementById("cc-radio-vol-slider").addEventListener("input", (e) => {
      const a = ensureAudioElement();
      a.volume = parseFloat(e.target.value);
    });
  }

  function updateRadioBarUI() {
    const titleEl = document.getElementById("cc-radio-title-text");
    const djEl = document.getElementById("cc-radio-dj-text");
    const eqEl = document.getElementById("cc-radio-eq");
    const toggleBtn = document.getElementById("cc-radio-toggle-btn");
    if (!titleEl) return;

    if (currentRadioData && currentRadioData.active && currentRadioData.url) {
      titleEl.textContent = currentRadioData.title || "بث مباشر في الغرفة";
      djEl.textContent = currentRadioData.djName ? `بواسطة DJ: ${currentRadioData.djName}` : "بث مباشر للغرفة";
    } else {
      titleEl.textContent = "📻 راديو النخبة متوقف حالياً";
      djEl.textContent = "يمكن للمشرفين و VIP بدء البث من زر DJ";
    }

    if (isLocalPlaying) {
      eqEl.classList.add("playing");
      toggleBtn.classList.remove("paused");
      toggleBtn.innerHTML = `<i class="fas fa-pause"></i> <span>إيقاف</span>`;
    } else {
      eqEl.classList.remove("playing");
      toggleBtn.classList.add("paused");
      toggleBtn.innerHTML = `<i class="fas fa-play"></i> <span>استماع</span>`;
    }
  }

  function toggleLocalAudio() {
    const a = ensureAudioElement();
    if (!currentRadioData || !currentRadioData.active || !currentRadioData.url) {
      openDjModal();
      return;
    }
    if (isLocalPlaying) {
      a.pause();
      isLocalPlaying = false;
    } else {
      if (a.src !== currentRadioData.url) {
        a.src = currentRadioData.url;
      }
      a.play().then(() => {
        isLocalPlaying = true;
        updateRadioBarUI();
      }).catch(() => {
        isLocalPlaying = false;
        updateRadioBarUI();
      });
    }
    updateRadioBarUI();
  }

  function canControlDj() {
    const profile = window.currentUserProfile || {};
    const rank = String(profile.rank || "").toLowerCase();
    const allowed = ["vip_silver", "vip_gold", "vip_royal", "vip_diamond", "mod", "smart_admin", "admin", "super_admin", "co_owner", "owner", "honor_owner", "founder"];
    return allowed.includes(rank) || !rank;
  }

  function broadcastRadioState(active, title, url) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const roomId = getActiveRoomId();
    const profile = window.currentUserProfile || {};
    const djName = profile.name || "إدارة النخبة";

    firebase.database().ref(`rooms/${roomId}/radio_state`).set({
      active: Boolean(active),
      title: title || "بث مباشر",
      url: url || "",
      djName: djName,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    });

    if (active && title) {
      firebase.database().ref(`rooms/${roomId}/messages`).push({
        uid: "system_radio",
        name: "📻 راديو النخبة",
        text: `قام ${djName} بتشغيل البث المباشر: ${title}`,
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      });
    }
  }

  function openDjModal() {
    const existing = document.getElementById("cc-dj-modal-overlay");
    if (existing) existing.remove();

    const allowed = canControlDj();
    const overlay = document.createElement("div");
    overlay.id = "cc-dj-modal-overlay";
    overlay.innerHTML = `
      <div class="cc-dj-modal" dir="rtl">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px;">
            <i class="fas fa-broadcast-tower" style="color:#f58220;"></i>
            <span>إدارة راديو الغرفة المباشر (DJ)</span>
          </h3>
          <button type="button" id="cc-dj-close-btn" style="background:none;border:none;font-size:18px;cursor:pointer;color:inherit;">&times;</button>
        </div>

        <p style="font-size:12px;opacity:0.8;margin-bottom:12px;">
          اختر إحدى المحطات الجاهزة أو أدخل رابط بث مباشر (MP3 / Stream) ليظهر لجميع المتواجدين في الغرفة.
        </p>

        <div id="cc-dj-stations-list" style="margin-bottom:14px;">
          ${DEFAULT_STATIONS.map((st, idx) => `
            <div class="cc-dj-station-item" data-idx="${idx}">
              <span>${st.name}</span>
              <span style="font-size:11px;color:#3b99d8;">تشغيل للجميع <i class="fas fa-play-circle"></i></span>
            </div>
          `).join("")}
        </div>

        <div style="border-top:1px solid rgba(148,163,184,0.25);padding-top:12px;">
          <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">عنوان البث المخصص:</label>
          <input type="text" id="cc-dj-custom-title" placeholder="مثال: سهرة طرب أصيل" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.4);margin-bottom:8px;background:transparent;color:inherit;font-size:13px;">
          
          <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">رابط الصوت المباشر (MP3 / Stream URL):</label>
          <input type="url" id="cc-dj-custom-url" placeholder="https://example.com/stream.mp3" style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.4);margin-bottom:12px;background:transparent;color:inherit;font-size:13px;direction:ltr;">

          <div style="display:flex;gap:8px;justify-content:space-between;">
            <button type="button" id="cc-dj-start-custom" class="cc-radio-btn cc-radio-btn-play" style="flex:1;justify-content:center;padding:8px;">
              <i class="fas fa-broadcast-tower"></i> بث الرابط للغرفة
            </button>
            <button type="button" id="cc-dj-stop-all" class="cc-radio-btn" style="background:#ef4444;color:#fff;padding:8px 12px;">
              <i class="fas fa-stop-circle"></i> إيقاف البث
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.remove();
    });
    document.getElementById("cc-dj-close-btn").addEventListener("click", () => overlay.remove());

    overlay.querySelectorAll(".cc-dj-station-item").forEach((el) => {
      el.addEventListener("click", () => {
        if (!allowed) return alert("هذه الميزة متاحة للمشرفين ورتب VIP فقط.");
        const st = DEFAULT_STATIONS[Number(el.dataset.idx)];
        broadcastRadioState(true, st.name, st.url);
        overlay.remove();
      });
    });

    document.getElementById("cc-dj-start-custom").addEventListener("click", () => {
      if (!allowed) return alert("هذه الميزة متاحة للمشرفين ورتب VIP فقط.");
      const title = document.getElementById("cc-dj-custom-title").value.trim() || "بث صوتي مخصص";
      const url = document.getElementById("cc-dj-custom-url").value.trim();
      if (!url) return alert("يرجى إدخال رابط صوتي صحيح.");
      broadcastRadioState(true, title, url);
      overlay.remove();
    });

    document.getElementById("cc-dj-stop-all").addEventListener("click", () => {
      if (!allowed) return alert("هذه الميزة متاحة للمشرفين ورتب VIP فقط.");
      broadcastRadioState(false, "", "");
      if (audioEl) {
        audioEl.pause();
        isLocalPlaying = false;
      }
      updateRadioBarUI();
      overlay.remove();
    });
  }

  function attachRoomRadioListener() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const roomId = getActiveRoomId();
    if (activeListenerRoom === roomId) return;

    if (activeListenerRoom) {
      firebase.database().ref(`rooms/${activeListenerRoom}/radio_state`).off();
    }
    activeListenerRoom = roomId;

    firebase.database().ref(`rooms/${roomId}/radio_state`).on("value", (snap) => {
      const val = snap.val();
      currentRadioData = val || { active: false, title: "راديو النخبة متوقف حالياً", url: "", djName: "" };

      const a = ensureAudioElement();
      if (!currentRadioData.active || !currentRadioData.url) {
        a.pause();
        isLocalPlaying = false;
      } else if (isLocalPlaying && a.src !== currentRadioData.url) {
        a.src = currentRadioData.url;
        a.play().catch(() => { isLocalPlaying = false; });
      }
      updateRadioBarUI();
    });
  }

  function initRoomRadio() {
    injectRadioStyles();
    createRadioBar();
    attachRoomRadioListener();
    setInterval(() => {
      createRadioBar();
      attachRoomRadioListener();
    }, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRoomRadio);
  } else {
    initRoomRadio();
  }

  window.RoomRadioModule = { openDjModal, toggleLocalAudio };
})();
