/**
 * الوحدة 10: نظام المستويات والخبرة التفاعلي (Levels & XP Progression)
 */
(function () {
  let lastXpGainAt = 0;

  function calculateLevel(xp) {
    const val = Math.max(0, Number(xp || 0));
    return Math.floor(Math.sqrt(val / 100)) + 1;
  }

  function getNextLevelXp(level) {
    return Math.pow(level, 2) * 100;
  }

  function grantChatActivityXp(points) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const p = window.currentUserProfile;
    if (!p || !p.uid) return;

    const now = Date.now();
    if (now - lastXpGainAt < 15000) return; // مكافأة كل 15 ثانية من النشاط
    lastXpGainAt = now;

    const db = firebase.database();
    const profileRef = db.ref(`profiles/${p.uid}`);
    profileRef.once("value").then((snap) => {
      const data = snap.val() || {};
      const oldXp = Number(data.xp || 0);
      const newXp = oldXp + Number(points || 15);
      const oldLvl = calculateLevel(oldXp);
      const newLvl = calculateLevel(newXp);

      const updates = { xp: newXp, level: newLvl };
      if (newLvl > oldLvl) {
        const bonusCoins = newLvl * 50;
        updates.coins = Number(data.coins || 0) + bonusCoins;
        const roomId = window.currentRoomId || window.activeRoom || "general";
        db.ref(`rooms/${roomId}/messages`).push({
          uid: "system_levels",
          name: "⭐ نظام المستويات",
          text: `🎉 ارتقى «${data.name || p.name || "عضو النخبة"}» إلى المستوى (${newLvl}) وحصل على مكافأة ${bonusCoins} 🪙!`,
          isSystem: true,
          timestamp: firebase.database.ServerValue.TIMESTAMP
        });
      }
      profileRef.update(updates);
    });
  }

  function bindChatXpTracker() {
    const input = document.getElementById("chat-msg-input");
    if (!input || input.dataset.ccXpBound) return;
    input.dataset.ccXpBound = "1";
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim().length > 1) {
        grantChatActivityXp(15);
      }
    });
  }

  setInterval(bindChatXpTracker, 2000);

  window.LevelsXpModule = {
    calculateLevel,
    getNextLevelXp,
    grantChatActivityXp
  };
})();
