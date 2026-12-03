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
// وحدة المايكات الصوتية الحية، تسجيل الرسائل الصوتية (Voice Notes)، تحكم الإدارة، والراديو
const VoiceMicsModule = {
    maxMics: 6,
    localStream: null,
    activeSlot: null,
    isSelfMuted: false,
    peers: {},
    rtcConfig: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },

    // تسجيل الرسائل الصوتية (Voice Notes)
    mediaRecorder: null,
    audioChunks: [],
    isRecordingNote: false,

    // التنبيهات الصوتية (Web Audio API بدون ملفات خارجية ثقيلة)
    soundEffectsEnabled: true,

    radioStations: [
        { id: "quran", name: "إذاعة القرآن الكريم 📻", url: "https://n0a.radiojar.com/8s5u5tpdtwzuv" },
        { id: "tarab", name: "طرب عربي أصيل 🎵", url: "https://stream.zeno.fm/0r0xa792kwzuv" },
        { id: "chill", name: "موسيقى هادئة ☕", url: "https://stream.zeno.fm/f3wvbbqmdg8uv" }
    ],

    playTone(type = "notify") {
        if (!this.soundEffectsEnabled) return;
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sine";
            osc.frequency.setValueAtTime(type === "pm" ? 880 : 620, ctx.currentTime);
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
            osc.start();
            osc.stop(ctx.currentTime + 0.18);
        } catch (e) {}
    },

    toggleSoundEffects() {
        this.soundEffectsEnabled = !this.soundEffectsEnabled;
        const btn = document.getElementById("sound-fx-btn");
        if (btn) btn.innerHTML = this.soundEffectsEnabled ? '<i class="fa-solid fa-volume-high text-emerald-400"></i>' : '<i class="fa-solid fa-volume-xmark text-slate-500"></i>';
    },

    async toggleVoiceNoteRecording() {
        const btn = document.getElementById("voice-note-btn");
        if (!this.isRecordingNote) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                this.audioChunks = [];
                this.mediaRecorder = new MediaRecorder(stream);
                this.mediaRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) this.audioChunks.push(e.data);
                };
                this.mediaRecorder.onstop = () => {
                    stream.getTracks().forEach(t => t.stop());
                    const blob = new Blob(this.audioChunks, { type: "audio/webm" });
                    if (blob.size > 280000) return alert("المقطع الصوتي طويل جداً، يرجى التسجيل أقل من 15 ثانية.");
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        window.__ccRef(`rooms/${currentRoom}/messages`).push({
                            uid: currentUser.uid,
                            name: currentUser.name,
                            rank: currentUser.rank,
                            avatarUrl: currentUser.avatarUrl || "",
                            mediaType: "voice_note",
                            audioData: reader.result,
                            timestamp: firebase.database.ServerValue.TIMESTAMP
                        });
                    };
                    reader.readAsDataURL(blob);
                };
                this.mediaRecorder.start();
                this.isRecordingNote = true;
                if (btn) btn.className = "w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center animate-pulse";
                // إيقاف تلقائي بعد 15 ثانية لحماية قاعدة البيانات
                setTimeout(() => { if (this.isRecordingNote) this.toggleVoiceNoteRecording(); }, 15000);
            } catch (err) {
                alert("يرجى السماح للمتصفح باستخدام الميكروفون لتسجيل رسالة صوتية.");
            }
        } else {
            this.mediaRecorder.stop();
            this.isRecordingNote = false;
            if (btn) btn.className = "w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 flex items-center justify-center";
        }
    },

    async takeMic(roomId, slotIndex) {
        if (this.activeSlot !== null) return alert("أنت تصعد على مايك بالفعل!");
        const micRef = window.__ccRef(`rooms/${roomId}/mics/${slotIndex}`);
        const snap = await micRef.once("value");
        if (snap.exists()) return alert("هذا المايك مشغول حالياً.");

        try {
            this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        } catch (err) {
            return alert("يرجى السماح للمتصفح بالوصول إلى الميكروفون للتحدث لايف.");
        }

        this.activeSlot = slotIndex;
        this.isSelfMuted = false;
        await micRef.set({
            uid: currentUser.uid,
            name: currentUser.name,
            rank: currentUser.rank,
            avatarUrl: currentUser.avatarUrl || "",
            muted: false,
            joinedAt: firebase.database.ServerValue.TIMESTAMP
        });
        micRef.onDisconnect().remove();
        this.startWebRTCSignaling(roomId, true);
        return true;
    },

    toggleSelfMicMute(roomId, slotIndex) {
        if (!this.localStream || this.activeSlot !== slotIndex) return;
        this.isSelfMuted = !this.isSelfMuted;
        this.localStream.getAudioTracks().forEach(t => t.enabled = !this.isSelfMuted);
        window.__ccRef(`rooms/${roomId}/mics/${slotIndex}/muted`).set(this.isSelfMuted);
    },

    async leaveMic(roomId, slotIndex) {
        if (this.localStream) {
            this.localStream.getTracks().forEach(t => t.stop());
            this.localStream = null;
        }
        Object.values(this.peers).forEach(pc => pc.close());
        this.peers = {};
        this.activeSlot = null;
        await window.__ccRef(`rooms/${roomId}/mics/${slotIndex}`).remove();
        await window.__ccRef(`rooms/${roomId}/rtc_signals/${currentUser.uid}`).remove();
    },

    async adminKickFromMic(roomId, slotIndex) {
        if (getRankObj(currentUser.rank).level < 7) return;
        await window.__ccRef(`rooms/${roomId}/mics/${slotIndex}`).remove();
    },

    async adminForceMuteMic(roomId, slotIndex, currentState) {
        if (getRankObj(currentUser.rank).level < 7) return;
        await window.__ccRef(`rooms/${roomId}/mics/${slotIndex}/muted`).set(!currentState);
    },

    selectRadioStation(url) {
        const audio = document.getElementById("live-radio-audio");
        if (!url) { audio.pause(); return; }
        audio.src = url;
        audio.play().catch(() => alert("اضغط مرة أخرى لتشغيل البث الإذاعي."));
    },

    startWebRTCSignaling(roomId, isBroadcaster) {
        const sigRef = window.__ccRef(`rooms/${roomId}/rtc_signals`);
        if (isBroadcaster) {
            sigRef.child(currentUser.uid).on("child_added", async (snap) => {
                const listenerUid = snap.key;
                const data = snap.val();
                if (!data || !data.offer) return;
                const pc = new RTCPeerConnection(this.rtcConfig);
                this.peers[listenerUid] = pc;
                this.localStream.getTracks().forEach(track => pc.addTrack(track, this.localStream));
                pc.onicecandidate = (e) => {
                    if (e.candidate) sigRef.child(`${listenerUid}/ice_${currentUser.uid}`).push(e.candidate.toJSON());
                };
                await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                await sigRef.child(`${listenerUid}/answer_${currentUser.uid}`).set(answer.toJSON());
            });
        }
    },

    async connectAsListener(roomId, broadcasterUid) {
        if (broadcasterUid === currentUser.uid || this.peers[broadcasterUid]) return;
        const pc = new RTCPeerConnection(this.rtcConfig);
        this.peers[broadcasterUid] = pc;
        pc.ontrack = (event) => {
            let audioEl = document.getElementById(`rtc-audio-${broadcasterUid}`);
            if (!audioEl) {
                audioEl = document.createElement("audio");
                audioEl.id = `rtc-audio-${broadcasterUid}`;
                audioEl.autoplay = true;
                document.body.appendChild(audioEl);
            }
            audioEl.srcObject = event.streams[0];
        };
        const sigRef = window.__ccRef(`rooms/${roomId}/rtc_signals`);
        pc.onicecandidate = (e) => {
            if (e.candidate) sigRef.child(`${broadcasterUid}/${currentUser.uid}/ice`).push(e.candidate.toJSON());
        };
        const offer = await pc.createOffer({ offerToReceiveAudio: true });
        await pc.setLocalDescription(offer);
        await sigRef.child(`${broadcasterUid}/${currentUser.uid}`).set({ offer: offer.toJSON() });
        sigRef.child(`${currentUser.uid}/answer_${broadcasterUid}`).on("value", async (snap) => {
            if (snap.exists() && !pc.currentRemoteDescription) {
                await pc.setRemoteDescription(new RTCSessionDescription(snap.val()));
            }
        });
    }
};
