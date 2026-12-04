/**
 * الوحدة 10: نظام المستويات والخبرة التفاعلي (Levels & XP Progression)
 * متوافق بالكامل مع core/main-engine.js (startAutoEarnLoop)
 */
(function () {
  let lastXpGainAt = 0;
  let autoEarnTimer = null;

  function calculateLevel(xp) {
    const val = Math.max(0, Number(xp || 0));
    return Math.floor(Math.sqrt(val / 100)) + 1;
  }

  function getNextLevelXp(level) {
    return Math.pow(level, 2) * 100;
  }

  function grantChatActivityXp(points, bonusCoinsOverride) {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const p = window.currentUserProfile;
    const uid = (p && p.uid) || (firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
    if (!uid) return;

    const fallbackDb = (typeof db !== "undefined" && db) ? db : firebase.database();
    const profileRef = window.CCDB ? window.CCDB.ref(`profiles/${uid}`) : fallbackDb.ref(`profiles/${uid}`);
    if (!profileRef) return;
    profileRef.once("value").then((snap) => {
      const data = snap.val() || {};
      const oldXp = Number(data.xp || 0);
      const newXp = oldXp + Number(points || 15);
      const oldLvl = calculateLevel(oldXp);
      const newLvl = calculateLevel(newXp);

      const updates = { xp: newXp, level: newLvl };
      if (bonusCoinsOverride) {
        updates.coins = Number(data.coins || 0) + Number(bonusCoinsOverride);
      }
      if (newLvl > oldLvl) {
        const levelUpCoins = newLvl * 50;
        updates.coins = Number(updates.coins !== undefined ? updates.coins : (data.coins || 0)) + levelUpCoins;
        const roomId = window.currentRoomId || window.activeRoom || "general";
        const msgRef = window.CCDB ? window.CCDB.ref(`rooms/${roomId}/messages`) : fallbackDb.ref(`rooms/${roomId}/messages`);
        if (msgRef) msgRef.push({
          uid: "system_levels",
          name: "⭐ نظام المستويات",
          text: `🎉 ارتقى «${data.name || (p && p.name) || "عضو النخبة"}» إلى المستوى (${newLvl}) وحصل على مكافأة ${levelUpCoins} 🪙!`,
          isSystem: true,
          timestamp: firebase.database.ServerValue.TIMESTAMP
        });
      }
      profileRef.update(updates);
    });
  }

  function startAutoEarnLoop() {
    if (autoEarnTimer) clearInterval(autoEarnTimer);
    autoEarnTimer = setInterval(() => {
      grantChatActivityXp(10, 5); // +10 خبرة و +5 ذهب كل دقيقة تواجد نشط
    }, 60000);
  }

  function stopAutoEarnLoop() {
    if (autoEarnTimer) {
      clearInterval(autoEarnTimer);
      autoEarnTimer = null;
    }
  }

  function bindChatXpTracker() {
    const input = document.getElementById("chat-msg-input");
    if (!input || input.dataset.ccXpBound) return;
    input.dataset.ccXpBound = "1";
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim().length > 1) {
        const now = Date.now();
        if (now - lastXpGainAt >= 15000) {
          lastXpGainAt = now;
          grantChatActivityXp(15, 0);
        }
      }
    });
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", bindChatXpTracker, { once: true }); } else { bindChatXpTracker(); }

  function getLevelInfo(xp = 0) {
    const safeXp = Math.max(0, Number(xp) || 0);
    const level = calculateLevel(safeXp);
    const nextLevelXp = getNextLevelXp(level);
    return { level, nextLevelXp, xp: safeXp };
  }

  window.LevelsXpModule = {
    calculateLevel,
    getNextLevelXp,
    getLevelInfo,
    grantChatActivityXp,
    startAutoEarnLoop,
    stopAutoEarnLoop
  };
})();
