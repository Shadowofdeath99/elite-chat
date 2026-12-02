/**
 * الوحدة 12: مؤقت اشتراك VIP ومتابعة صلاحية العضويات المميزة
 */
(function () {
  function formatTimeLeft(expiresAt) {
    const diff = Number(expiresAt || 0) - Date.now();
    if (diff <= 0) return "منتهي";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    if (days > 0) return `${days} يوم و ${hours} ساعة`;
    return `${hours} ساعة و ${mins} دقيقة`;
  }

  function checkVipExpiration() {
    if (typeof firebase === "undefined" || !firebase.database) return;
    const p = window.currentUserProfile;
    if (!p || !p.uid || !p.vipExpiresAt) return;

    const rank = String(p.rank || "").toLowerCase();
    if (!rank.startsWith("vip_")) return;

    if (Date.now() > Number(p.vipExpiresAt)) {
      firebase.database().ref(`profiles/${p.uid}`).update({
        rank: "member",
        vipExpiresAt: null
      });
    }
  }

  setInterval(checkVipExpiration, 30000);

  window.VipTimerModule = {
    formatTimeLeft,
    checkVipExpiration
  };
})();
