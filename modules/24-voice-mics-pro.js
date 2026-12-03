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
 * الوحدة 24: التطوير الاحترافي للمايكات الصوتية (Voice Mics Pro)
 * - مؤشر نبض صوتي حي (Live Audio Visualizer Ring)
 * - كتم سريع للميكروفون (Quick Mute)
 * - نظام طلب المايك ورفع اليد للأعضاء (Raise Hand / Request Mic)
 */
(function () {
  let isMuted = false;
  let localStream = null;
  let analyser = null;
  let audioCtx = null;
  let attachedRoom = null;
  let speakingStateMap = {};
  let requestsMap = {};

  function injectVoiceProStyles() {
    if (document.getElementById("cc-voice-pro-styles")) return;
    const style = document.createElement("style");
    style.id = "cc-voice-pro-styles";
    style.textContent = `
      #cc-voice-pro-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 12px;
        margin-bottom: 6px;
        border-radius: 10px;
        background: rgba(59, 153, 216, 0.1);
        border: 1px solid rgba(59, 153, 216, 0.22);
        font-size: 12px;
        direction: rtl;
      }
      body.dark-theme #cc-voice-pro-toolbar {
        background: rgba(30, 41, 59, 0.85);
        border-color: rgba(59, 153, 216, 0.32);
        color: #f1f5f9;
      }
      .cc-vpro-btn {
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
      .cc-vpro-btn:hover { transform: translateY(-1px); opacity: 0.92; }
      .cc-vpro-mute { background: #22c55e; color: #fff; }
      .cc-vpro-mute.muted { background: #ef4444; color: #fff; }
      .cc-vpro-hand { background: #f58220; color: #fff; }
      .cc-vpro-hand.active { background: #0ea5e9; color: #fff; }

      /* حلقة النبض الصوتي حول صورة المتحدث */
      .cc-mic-speaking-ring {
        box-shadow: 0 0 0 3px #22c55e, 0 0 14px rgba(34, 197, 94, 0.85) !important;
        animation: ccMicPulse 0.75s infinite alternate ease-in-out !important;
      }
      .cc-mic-muted-badge {
        position: relative;
      }
      .cc-mic-muted-badge::after {
        content: "🔇";
        position: absolute;
        bottom: -2px;
        left: -2px;
        background: #ef4444;
        color: #fff;
        font-size: 10px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1.5px solid #fff;
      }
      @keyframes ccMicPulse {
        0% { transform: scale(1); box-shadow: 0 0 0 2px #22c55e, 0 0 8px rgba(34, 197, 94, 0.6); }
        100% { transform: scale(1.06); box-shadow: 0 0 0 4px #4ade80, 0 0 18px rgba(34, 197, 94, 0.95); }
      }
    `;
    document.head.appendChild(style);
  }

  function getActiveRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function getCurrentUser() {
    const p = window.currentUserProfile || {};
    const uid = p.uid || (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
    return { uid, name: p.name || "عضو النخبة" };
  }

  function enhanceMicsBar() {
    const micsBar = document.getElementById("voice-mics-bar");
    if (!micsBar) return;

    if (!document.getElementById("cc-voice-pro-toolbar")) {
      const toolbar = document.createElement("div");
      toolbar.id = "cc-voice-pro-toolbar";
      toolbar.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;font-weight:800;">
          <i class="fas fa-microphone-lines" style="color:#3b99d8;"></i>
          <span>المايكات الصوتية التفاعلية</span>
          <span id="cc-vpro-requests-badge" style="display:none;background:#ef4444;color:#fff;padding:1px 7px;border-radius:999px;font-size:11px;">0 طلبات</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" id="cc-vpro-mute-btn" class="cc-vpro-btn cc-vpro-mute" title="كتم / فتح الميكروفون">
            <i class="fas fa-microphone"></i> <span>الميكروفون مفتوح</span>
          </button>
          <button type="button" id="cc-vpro-hand-btn" class="cc-vpro-btn cc-vpro-hand" title="طلب التحدث على المايك">
            <i class="fas fa-hand-paper"></i> <span>طلب مايك</span>
          </button>
        </div>
      `;
      micsBar.prepend(toolbar);

      document.getElementById("cc-vpro-mute-btn").addEventListener("click", toggleQuickMute);
      document.getElementById("cc-vpro-hand-btn").addEventListener("click", toggleRaiseHand);
    }

    // تطبيق حلقات النبض الصوتي وشارات الكتم على بطاقات المايكات الظاهرة
    const slots = micsBar.querySelectorAll("[data-uid], .mic-slot, .voice-mic-slot");
    slots.forEach((slot) => {
      const slotUid = slot.getAttribute("data-uid") || slot.dataset.uid;
      if (!slotUid) return;
      const st = speakingStateMap[slotUid];
      const avatar = slot.querySelector("img") || slot;

      if (st && st.muted) {
        avatar.classList.remove("cc-mic-speaking-ring");
        slot.classList.add("cc-mic-muted-badge");
      } else {
        slot.classList.remove("cc-mic-muted-badge");
        if (st && st.speaking) {
          avatar.classList.add("cc-mic-speaking-ring");
        } else {
          avatar.classList.remove("cc-mic-speaking-ring");
        }
      }
    });
  }

  function syncMyMicStatus(speaking) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const { uid, name } = getCurrentUser();
    if (!uid) return;
    const roomId = getActiveRoomId();
    firebase.database().ref(`rooms/${roomId}/mics_status/${uid}`).set({
      uid,
      name,
      speaking: Boolean(speaking && !isMuted),
      muted: Boolean(isMuted),
      updatedAt: Date.now()
    });
  }

  function toggleQuickMute() {
    isMuted = !isMuted;
    const btn = document.getElementById("cc-vpro-mute-btn");
    if (btn) {
      if (isMuted) {
        btn.classList.add("muted");
        btn.innerHTML = `<i class="fas fa-microphone-slash"></i> <span>مكتوم</span>`;
      } else {
        btn.classList.remove("muted");
        btn.innerHTML = `<i class="fas fa-microphone"></i> <span>الميكروفون مفتوح</span>`;
      }
    }

    // كتم مسارات الصوت الحية إن وجدت
    if (localStream) {
      localStream.getAudioTracks().forEach((t) => { t.enabled = !isMuted; });
    }
    if (window.localStream && window.localStream.getAudioTracks) {
      window.localStream.getAudioTracks().forEach((t) => { t.enabled = !isMuted; });
    }

    syncMyMicStatus(false);
  }

  function toggleRaiseHand() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const { uid, name } = getCurrentUser();
    if (!uid) return alert("يرجى تسجيل الدخول أولاً.");

    const roomId = getActiveRoomId();
    const db = firebase.database();
    const reqRef = window.__ccRef(`rooms/${roomId}/mic_requests/${uid}`);
    const btn = document.getElementById("cc-vpro-hand-btn");

    if (requestsMap[uid]) {
      reqRef.remove();
      if (btn) {
        btn.classList.remove("active");
        btn.innerHTML = `<i class="fas fa-hand-paper"></i> <span>طلب مايك</span>`;
      }
    } else {
      reqRef.set({ uid, name, timestamp: Date.now() });
      if (btn) {
        btn.classList.add("active");
        btn.innerHTML = `<i class="fas fa-check"></i> <span>تم إرسال الطلب</span>`;
      }
      window.__ccRef(`rooms/${roomId}/messages`).push({
        uid: "system_mic",
        name: "🎙️ إدارة المايكات",
        text: `✋ رفع «${name}» يده لطلب التحدث على المايك!`,
        isSystem: true,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      });
    }
  }

  function hookGetUserMediaForVisualizer() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || navigator.mediaDevices.getUserMedia._ccHooked) return;
    const origGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);

    navigator.mediaDevices.getUserMedia = async function (constraints) {
      const stream = await origGetUserMedia(constraints);
      if (constraints && constraints.audio) {
        localStream = stream;
        stream.getAudioTracks().forEach((t) => { t.enabled = !isMuted; });
        startAudioLevelMonitor(stream);
      }
      return stream;
    };
    navigator.mediaDevices.getUserMedia._ccHooked = true;
  }

  function startAudioLevelMonitor(stream) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let lastSpoke = false;

      setInterval(() => {
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / dataArray.length;
        const speakingNow = !isMuted && avg > 18;

        if (speakingNow !== lastSpoke) {
          lastSpoke = speakingNow;
          syncMyMicStatus(speakingNow);
        }
      }, 350);
    } catch (_) {}
  }

  function attachVoiceProListeners() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const roomId = getActiveRoomId();
    if (attachedRoom === roomId) return;

    const db = firebase.database();
    if (attachedRoom) {
      window.__ccRef(`rooms/${attachedRoom}/mics_status`).off();
      window.__ccRef(`rooms/${attachedRoom}/mic_requests`).off();
    }
    attachedRoom = roomId;

    window.__ccRef(`rooms/${roomId}/mics_status`).on("value", (snap) => {
      speakingStateMap = snap.val() || {};
      enhanceMicsBar();
    });

    window.__ccRef(`rooms/${roomId}/mic_requests`).on("value", (snap) => {
      requestsMap = snap.val() || {};
      const count = Object.keys(requestsMap).length;
      const badge = document.getElementById("cc-vpro-requests-badge");
      if (badge) {
        if (count > 0) {
          badge.style.display = "inline-block";
          badge.textContent = `${count} طلب مايك`;
        } else {
          badge.style.display = "none";
        }
      }
    });
  }

  function initVoiceMicsPro() {
    injectVoiceProStyles();
    hookGetUserMediaForVisualizer();
    enhanceMicsBar();
    attachVoiceProListeners();
    setInterval(() => {
      enhanceMicsBar();
      attachVoiceProListeners();
    }, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVoiceMicsPro);
  } else {
    initVoiceMicsPro();
  }

  window.VoiceMicsPro = { toggleQuickMute, toggleRaiseHand };
})();
