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
 * الوحدة 22: البوت التفاعلي الذكي والمسابقات التلقائية (Quiz & Interactive Bot)
 * متوافق مع Firebase Realtime Database ونظام الذهب والخبرة لشات النخبة VIP
 */
(function () {
  const QUESTIONS_BANK = [
    { q: "ما هي عاصمة سلطنة عُمان؟", a: ["مسقط"] },
    { q: "كم عدد لاعبي فريق كرة القدم الأساسيين داخل الملعب؟", a: ["11", "احد عشر", "احدى عشر"] },
    { q: "ما هو أسرع حيوان بري في العالم؟", a: ["الفهد", "فهد"] },
    { q: "ما هي أكبر قارة في العالم من حيث المساحة؟", a: ["اسيا", "آسيا", "قارة اسيا", "قارة آسيا"] },
    { q: "ما هو الكوكب الملقب بالكوكب الأحمر؟", a: ["المريخ", "مريخ", "كوكب المريخ"] },
    { q: "كم عدد ألوان قوس قزح؟", a: ["7", "سبعة", "سبعه"] },
    { q: "ما هو المعدن السائل في درجة حرارة الغرفة؟", a: ["الزئبق", "زئبق"] },
    { q: "في أي مدينة يقع برج إيفل؟", a: ["باريس"] },
    { q: "ما هو أطول نهر في العالم؟", a: ["النيل", "نهر النيل"] },
    { q: "ما هو الشيء الذي يكتب ولا يقرأ؟", a: ["القلم", "قلم"] },
    { q: "ما هو الشيء الذي كلما أخذت منه كبر؟", a: ["الحفرة", "حفرة", "الحفره", "حفره"] },
    { q: "كم عدد أيام السنة الكبيسة؟", a: ["366"] },
    { q: "ما هي العملة الرسمية لليابان؟", a: ["الين", "ين"] },
    { q: "ما هو الحيوان الذي يُلقب بسفينة الصحراء؟", a: ["الجمل", "جمل"] },
    { q: "كم عدد قلوب الأخطبوط؟", a: ["3", "ثلاثة", "ثلاثه"] }
  ];

  let attachedRoom = null;
  let activeQuiz = null;
  let lastHandledMsgKey = null;

  function normalizeArabic(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[\u064B-\u065F]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ");
  }

  function getActiveRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function getCurrentUserUid() {
    if (window.currentUserProfile && window.currentUserProfile.uid) return window.currentUserProfile.uid;
    if (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser) {
      return firebase.auth().currentUser.uid;
    }
    return null;
  }

  function postBotMessage(roomId, text) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    firebase.database().ref(`rooms/${roomId}/messages`).push({
      uid: "system_quiz_bot",
      name: "🤖 بوت النخبة الذكي",
      text: text,
      isSystem: true,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
  }

  function launchNewQuiz(roomId, force) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const db = firebase.database();
    const quizRef = window.__ccRef(`rooms/${roomId}/active_quiz`);

    quizRef.once("value").then((snap) => {
      const current = snap.val();
      const now = Date.now();
      // منع التكرار إذا كان هناك سؤال نشط لم يمضِ عليه دقيقتان إلا إذا طُلب يدوياً
      if (!force && current && current.active && (now - (current.startedAt || 0)) < 120000) {
        return;
      }

      const item = QUESTIONS_BANK[Math.floor(Math.random() * QUESTIONS_BANK.length)];
      const quizId = "q_" + now;

      quizRef.set({
        id: quizId,
        active: true,
        question: item.q,
        answers: item.a,
        rewardCoins: 100,
        rewardXp: 50,
        startedAt: now
      });

      postBotMessage(roomId, `🎯 مسابقة النخبة السريعة (الجائزة: 100 🪙 + 50 XP): ${item.q} — اكتب الإجابة في الشات الآن!`);
    });
  }

  function awardWinner(uid, name, coins, xp) {
    if (typeof firebase === "undefined" || !firebase.database || !uid) return;
    const profileRef = firebase.database().ref(`profiles/${uid}`);
    profileRef.once("value").then((snap) => {
      const p = snap.val() || {};
      profileRef.update({
        coins: Number(p.coins || 0) + coins,
        xp: Number(p.xp || 0) + xp
      });
    });
  }

  function attachQuizListener() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const roomId = getActiveRoomId();
    if (attachedRoom === roomId) return;

    const db = firebase.database();
    if (attachedRoom) {
      window.__ccRef(`rooms/${attachedRoom}/active_quiz`).off();
      window.__ccRef(`rooms/${attachedRoom}/messages`).off();
    }
    attachedRoom = roomId;

    window.__ccRef(`rooms/${roomId}/active_quiz`).on("value", (snap) => {
      activeQuiz = snap.val() || null;
    });

    window.__ccRef(`rooms/${roomId}/messages`).limitToLast(1).on("child_added", (snap) => {
      const msgKey = snap.key;
      if (lastHandledMsgKey === msgKey) return;
      lastHandledMsgKey = msgKey;

      const msg = snap.val();
      if (!msg || msg.isSystem || !msg.text) return;

      // فقط مرسل الرسالة يعالج أمره أو فوزه لتجنب تكرار التنفيذ لدى باقي المتصلين
      const myUid = getCurrentUserUid();
      if (!myUid || msg.uid !== myUid) return;

      const rawText = String(msg.text).trim();
      const normText = normalizeArabic(rawText);

      // أوامر البوت الفورية
      if (rawText === "!مسابقة" || rawText === "!سؤال") {
        launchNewQuiz(roomId, true);
        return;
      }

      if (rawText === "!تلميح" && activeQuiz && activeQuiz.active && Array.isArray(activeQuiz.answers)) {
        const mainAns = String(activeQuiz.answers[0] || "");
        postBotMessage(roomId, `💡 تلميح: الإجابة تتكون من (${mainAns.length}) حروف وتبدأ بحرف «${mainAns.charAt(0)}».`);
        return;
      }

      if (rawText === "!حظي") {
        const luck = Math.floor(Math.random() * 41) + 60; // 60% - 100%
        postBotMessage(roomId, `🍀 نسبة حظ ${msg.name || "عضو النخبة"} اليوم هي ${luck}% — يومك مليء بالتوفيق والذهب!`);
        return;
      }

      // التحقق من إجابة المسابقة النشطة
      if (activeQuiz && activeQuiz.active && Array.isArray(activeQuiz.answers)) {
        const matched = activeQuiz.answers.some((ans) => normalizeArabic(ans) === normText);
        if (matched) {
          const coins = Number(activeQuiz.rewardCoins || 100);
          const xp = Number(activeQuiz.rewardXp || 50);

          window.__ccRef(`rooms/${roomId}/active_quiz`).update({
            active: false,
            winnerUid: myUid,
            winnerName: msg.name || "عضو النخبة",
            solvedAt: Date.now()
          });

          awardWinner(myUid, msg.name, coins, xp);
          postBotMessage(roomId, `🏆 إجابة صحيحة! مبروك لـ «${msg.name || "عضو النخبة"}» الفوز بـ ${coins} 🪙 و ${xp} XP! (الإجابة: ${activeQuiz.answers[0]})`);
        }
      }
    });
  }

  function initQuizBot() {
    attachQuizListener();
    setInterval(attachQuizListener, 3000);
    // طرح مسابقة تلقائية كل 4 دقائق إذا لم يكن هناك سؤال نشط
    setInterval(() => {
      const roomId = getActiveRoomId();
      if (roomId && getCurrentUserUid()) {
        launchNewQuiz(roomId, false);
      }
    }, 240000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initQuizBot);
  } else {
    initQuizBot();
  }

  window.QuizBotModule = {
    askNow: () => launchNewQuiz(getActiveRoomId(), true)
  };
})();
