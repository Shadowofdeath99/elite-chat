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
// وحدة الألعاب، عجلة الحظ التفاعلية، الظروف الحمراء المتقدمة، والمسابقات الكتابية
const GamesEnvelopesModule = {
    spinCooldownMs: 24 * 60 * 60 * 1000,
    isSpinning: false,

    wheelPrizes: [
        { label: "50 ذهب 🪙", coins: 50, rubies: 0, xp: 10 },
        { label: "150 ذهب 🪙", coins: 150, rubies: 0, xp: 20 },
        { label: "5 روبي 💎", coins: 0, rubies: 5, xp: 30 },
        { label: "100 ذهب 🪙", coins: 100, rubies: 0, xp: 15 },
        { label: "300 ذهب 🪙", coins: 300, rubies: 0, xp: 40 },
        { label: "10 روبي 💎", coins: 0, rubies: 10, xp: 50 },
        { label: "500 ذهب 👑", coins: 500, rubies: 0, xp: 80 },
        { label: "75 ذهب 🪙", coins: 75, rubies: 0, xp: 10 }
    ],

    triviaBank: [
        { q: "ما هي عاصمة المملكة العربية السعودية؟", a: "الرياض" },
        { q: "كم عدد سور القرآن الكريم؟", a: "114" },
        { q: "ما هو أطول نهر في العالم؟", a: "النيل" },
        { q: "كم عدد قارات العالم؟", a: "7" },
        { q: "ما هو الكوكب الملقب بالكوكب الأحمر؟", a: "المريخ" },
        { q: "حاصل ضرب 12 × 12 يساوي كم؟", a: "144" },
        { q: "ما هي أكبر دولة عربية من حيث المساحة؟", a: "الجزائر" },
        { q: "كم عدد ألوان قوس قزح؟", a: "7" },
        { q: "ما هو أسرع حيوان بري في العالم؟", a: "الفهد" },
        { q: "حاصل جمع 85 + 65 يساوي كم؟", a: "150" }
    ],

    openGamesHubModal() {
        document.getElementById("games-hub-modal").classList.remove("hidden");
    },

    async spinWheelAnimated() {
        if (this.isSpinning) return;
        const lastSpin = currentUser.lastSpinAt || 0;
        if (Date.now() - lastSpin < this.spinCooldownMs) {
            const remHrs = Math.ceil((this.spinCooldownMs - (Date.now() - lastSpin)) / 3600000);
            return alert(`لقد استخدمت عجلة الحظ اليوم! يمكنك تدويرها مجدداً بعد ${remHrs} ساعة.`);
        }

        this.isSpinning = true;
        const wheelEl = document.getElementById("lucky-wheel-spinner");
        const prizeIdx = Math.floor(Math.random() * this.wheelPrizes.length);
        const prize = this.wheelPrizes[prizeIdx];
        const deg = 1440 + (prizeIdx * 45);
        if (wheelEl) wheelEl.style.transform = `rotate(${deg}deg)`;

        setTimeout(async () => {
            await window.__ccRef(`profiles/${currentUser.uid}`).update({
                coins: firebase.database.ServerValue.increment(prize.coins),
                rubies: firebase.database.ServerValue.increment(prize.rubies),
                xp: firebase.database.ServerValue.increment(prize.xp),
                lastSpinAt: Date.now()
            });
            this.isSpinning = false;
            alert(`🎉 مبروك! ربحت من عجلة الحظ: ${prize.label} + ${prize.xp} XP`);
        }, 3100);
    },

    async createCustomRedEnvelope() {
        const totalCoins = parseInt(document.getElementById("env-total-coins").value) || 200;
        const maxClaims = parseInt(document.getElementById("env-max-claims").value) || 3;
        const note = document.getElementById("env-note-input").value.trim() || "عيدية ومكافأة للمتواجدين 🧧";

        if (totalCoins < 50) return alert("الحد الأدنى للظرف الأحمر هو 50 عملة ذهبية.");
        if (maxClaims < 1 || maxClaims > 15) return alert("عدد الفائزين يجب أن يكون بين 1 و 15.");
        if ((currentUser.coins || 0) < totalCoins) return alert("رصيدك من الذهب لا يكفي!");

        await window.__ccRef(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - totalCoins);
        const envRef = window.__ccRef(`rooms/${currentRoom}/envelopes`).push();
        await envRef.set({
            senderUid: currentUser.uid,
            senderName: currentUser.name,
            totalCoins: totalCoins,
            remainingCoins: totalCoins,
            maxClaims: maxClaims,
            claimedCount: 0,
            note: note,
            claims: {},
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });

        window.__ccRef(`rooms/${currentRoom}/messages`).push({
            uid: "system",
            name: "الظروف الحمراء 🧧",
            rank: "founder",
            text: `أطلق (${currentUser.name}) ظرفاً أحمر بقيمة (${totalCoins} ذهب) لـ ${maxClaims} فائزين: "${note}"`,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        document.getElementById("games-hub-modal").classList.add("hidden");
    },

    async claimRedEnvelope(roomId, envId) {
        const envRef = window.__ccRef(`rooms/${roomId}/envelopes/${envId}`);
        let wonAmount = 0;

        await envRef.transaction((env) => {
            if (!env || env.claimedCount >= env.maxClaims || env.remainingCoins <= 0) return;
            if (env.claims && env.claims[currentUser.uid]) return;

            const leftSlots = env.maxClaims - env.claimedCount;
            wonAmount = leftSlots === 1
                ? env.remainingCoins
                : Math.max(1, Math.floor((env.remainingCoins / leftSlots) * (0.6 + Math.random() * 0.8)));
            wonAmount = Math.min(wonAmount, env.remainingCoins);

            env.remainingCoins -= wonAmount;
            env.claimedCount += 1;
            env.claims = env.claims || {};
            env.claims[currentUser.uid] = { name: currentUser.name, amount: wonAmount };
            return env;
        });

        if (wonAmount > 0) {
            await window.__ccRef(`profiles/${currentUser.uid}/coins`).set(firebase.database.ServerValue.increment(wonAmount));
            VoiceMicsModule.playTone("pm");
            alert(`🧧 مبروك! حصلت على ${wonAmount} عملة ذهبية من الظرف الأحمر!`);
        } else {
            alert("عذراً، انتهى الظرف أو قمت بسحب حصتك منه مسبقاً.");
        }
    },

    async startRoomTriviaQuiz() {
        const item = this.triviaBank[Math.floor(Math.random() * this.triviaBank.length)];
        await window.__ccRef(`rooms/${currentRoom}/active_quiz`).set({
            question: item.q,
            answer: item.a,
            startedBy: currentUser.name,
            solved: false,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        window.__ccRef(`rooms/${currentRoom}/messages`).push({
            uid: "system",
            name: "مسابقة الغرفة 🏆",
            rank: "smart_admin",
            text: `❓ سؤال السرعة (الجائزة 150 ذهب + 50 XP): ${item.q}`,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        document.getElementById("games-hub-modal").classList.add("hidden");
    },

    async checkQuizAnswer(roomId, messageText) {
        const quizRef = window.__ccRef(`rooms/${roomId}/active_quiz`);
        const snap = await quizRef.once("value");
        const quiz = snap.val();
        if (!quiz || quiz.solved) return;

        if (messageText.trim().includes(quiz.answer)) {
            await quizRef.update({ solved: true, winnerName: currentUser.name });
            await window.__ccRef(`profiles/${currentUser.uid}`).update({
                coins: firebase.database.ServerValue.increment(150),
                xp: firebase.database.ServerValue.increment(50)
            });
            window.__ccRef(`rooms/${roomId}/messages`).push({
                uid: "system",
                name: "مسابقة الغرفة 🏆",
                rank: "smart_admin",
                text: `🎉 إجابة صحيحة من البطل (${currentUser.name})! الإجابة هي: [${quiz.answer}] — فاز بـ 150 ذهب و 50 XP!`,
                timestamp: firebase.database.ServerValue.TIMESTAMP
            });
        }
    },

    rollDiceInRoom() {
        const num = Math.floor(Math.random() * 6) + 1;
        const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
        window.__ccRef(`rooms/${currentRoom}/messages`).push({
            uid: "system",
            name: "نرد الحظ 🎲",
            rank: "smart_admin",
            text: `رمى (${currentUser.name}) النرد وحصل على الرقم: ${faces[num - 1]} (${num})`,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        document.getElementById("games-hub-modal").classList.add("hidden");
    }
};
