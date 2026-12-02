// وحدة إهداء البريميوم / VIP الموقوت (7، 15، 30 يوم) والعداد التنازلي اللحظي
const VipTimerModule = {
    async grantTimedVip(targetUid, targetName, rankKey, days = 30) {
        const expiresAt = Date.now() + (days * 24 * 60 * 60 * 1000);
        await db.ref(`profiles/${targetUid}`).update({ rank: rankKey, vipExpiresAt: expiresAt });
    },
    formatCountdown(expiresAt) {
        const diff = expiresAt - Date.now();
        if (diff <= 0) return "منتهي";
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        return `${d} يوم : ${h} ساعة : ${m} د : ${s} ث`;
    }
};
