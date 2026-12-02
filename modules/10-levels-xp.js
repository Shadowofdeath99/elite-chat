// وحدة المستويات المتدرجة (1 إلى 105)، كسب النقاط التلقائي والتفاعلي، وشريط التقدم
const LevelsXpModule = {
    maxLevel: 105,
    xpPerLevel: 250,

    getLevelInfo(totalXp = 0) {
        const lvl = Math.min(this.maxLevel, Math.floor(totalXp / this.xpPerLevel) + 1);
        const currentLevelXp = totalXp % this.xpPerLevel;
        const progressPercent = lvl >= this.maxLevel ? 100 : Math.floor((currentLevelXp / this.xpPerLevel) * 100);
        return {
            level: lvl,
            currentXp: currentLevelXp,
            nextXp: this.xpPerLevel - currentLevelXp,
            progressPercent: progressPercent
        };
    },

    awardChatActivity() {
        if (!currentUser) return;
        db.ref(`profiles/${currentUser.uid}`).update({
            xp: firebase.database.ServerValue.increment(5),
            coins: firebase.database.ServerValue.increment(2)
        });
    },

    startAutoEarnLoop() {
        setInterval(() => {
            if (!currentUser) return;
            db.ref(`profiles/${currentUser.uid}`).update({
                coins: firebase.database.ServerValue.increment(APP_CONFIG.AUTO_GOLD_AMOUNT),
                xp: firebase.database.ServerValue.increment(15)
            });
        }, APP_CONFIG.AUTO_GOLD_INTERVAL_MS);
    }
};
