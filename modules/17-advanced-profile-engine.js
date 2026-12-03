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
const AdvancedProfileEngine = {
    // 1. حصص التخزين المتدرجة حسب الرتبة (بالميجابايت)
    RANK_QUOTAS_MB: {
        guest: 0.5,
        member: 2.0,
        vip_silver: 6.0,
        vip_gold: 10.0,
        vip_royal: 18.0,
        mod: 25.0,
        smart_admin: 30.0,
        admin: 35.0,
        super_admin: 45.0,
        co_owner: 60.0,
        owner: 80.0,
        honor_owner: 100.0,
        founder: 999999 // غير محدود للمؤسس
    },

    getQuotaLimitMB(rank) {
        return this.RANK_QUOTAS_MB[rank] || 2.0;
    },

    // حساب حجم البيانات المخزنة في البروفايل بالميجابايت بدقة
    calculateUsedStorageMB(profile) {
        if (!profile) return 0;
        let totalBytes = 0;
        const fieldsToMeasure = [
            profile.avatarUrl,
            profile.coverImageUrl,
            profile.fullBgUrl,
            profile.voiceIntroData,
            profile.bio,
            profile.album,
            profile.gifts
        ];
        fieldsToMeasure.forEach(item => {
            if (item) {
                const str = typeof item === "string" ? item : JSON.stringify(item);
                totalBytes += new Blob([str]).size;
            }
        });
        return +(totalBytes / (1024 * 1024)).toFixed(2);
    },

    canUploadAsset(profile, newFileSizeBytes) {
        const limitMB = this.getQuotaLimitMB(profile.rank);
        if (limitMB >= 999999) return { allowed: true, usedMB: 0, limitMB: "∞" };
        const usedMB = this.calculateUsedStorageMB(profile);
        const addedMB = newFileSizeBytes / (1024 * 1024);
        if (usedMB + addedMB > limitMB) {
            return {
                allowed: false,
                usedMB,
                limitMB,
                message: `تجاوزت حصة التخزين المسموحة لرتبتك (${limitMB} MB)! المستهلك حالياً: ${usedMB} MB. احذف صورة قديمة أو قم بترقية رتبتك.`
            };
        }
        return { allowed: true, usedMB: +(usedMB + addedMB).toFixed(2), limitMB };
    },

    // 2. تسجيل النشاط الزمني وكثافة الكتابة لكل عضو لحساب التوافق
    async trackUserBehavior(uid, messageText) {
        if (!uid) return;
        const hour = new Date().getHours();
        const len = (messageText || "").trim().length;
        const ref = window.__ccRef(`user_behavior/${uid}`);
        const snap = await ref.once("value");
        const data = snap.val() || { hours: {}, totalMsgs: 0, totalChars: 0, warnings: 0 };

        data.hours[hour] = (data.hours[hour] || 0) + 1;
        data.totalMsgs = (data.totalMsgs || 0) + 1;
        data.totalChars = (data.totalChars || 0) + len;
        await ref.set(data);
    },

    // تصنيف مستوى الكتابة (قليل / متوسط / عالي)
    classifyWritingLevel(behavior) {
        if (!behavior || !behavior.totalMsgs) return { level: "low", label: "هادئ / قليل الكلام 🤫", avg: 0 };
        const avgChars = behavior.totalChars / behavior.totalMsgs;
        if (behavior.totalMsgs < 25 && avgChars < 20) return { level: "low", label: "هادئ / قليل الكلام 🤫", avg: Math.round(avgChars) };
        if (behavior.totalMsgs > 120 || avgChars > 45) return { level: "high", label: "غزير الكتابة والتفاعل 🔥", avg: Math.round(avgChars) };
        return { level: "medium", label: "متوسط التفاعل 💬", avg: Math.round(avgChars) };
    },

    // 3. خوارزمية التوافق السلوكي والزمني وحسن السلوك المشترك
    async calculateBehavioralCompatibility(uidA, uidB) {
        if (uidA === uidB) return { score: 100, details: ["هذا ملفك الشخصي!"] };
        const [snapA, snapB, profA, profB] = await Promise.all([
            window.__ccRef(`user_behavior/${uidA}`).once("value"),
            window.__ccRef(`user_behavior/${uidB}`).once("value"),
            window.__ccRef(`profiles/${uidA}`).once("value"),
            window.__ccRef(`profiles/${uidB}`).once("value")
        ]);

        const behA = snapA.val() || { hours: {}, totalMsgs: 0, totalChars: 0 };
        const behB = snapB.val() || { hours: {}, totalMsgs: 0, totalChars: 0 };
        const pA = profA.val() || {};
        const pB = profB.val() || {};

        const details = [];

        // أ) التزامن الزمني المتكرر (40 نقطة)
        let timeScore = 15; // قاعدة أساسية
        const hoursA = Object.keys(behA.hours || {});
        const hoursB = Object.keys(behB.hours || {});
        if (hoursA.length && hoursB.length) {
            const commonHours = hoursA.filter(h => hoursB.includes(h));
            const overlapRatio = commonHours.length / Math.max(Math.min(hoursA.length, hoursB.length), 1);
            timeScore = Math.min(40, Math.round(10 + overlapRatio * 30));
            details.push(`⏰ التزامن الزمني: ${commonHours.length} ساعات دخول مشتركة (+${timeScore}%)`);
        } else {
            details.push(`⏰ التزامن الزمني: بيانات الدخول قيد التجميع (+${timeScore}%)`);
        }

        // ب) تطابق مستوى وكثافة الكتابة (35 نقطة)
        const levelA = this.classifyWritingLevel(behA);
        const levelB = this.classifyWritingLevel(behB);
        let writingScore = 15;
        if (levelA.level === levelB.level) {
            writingScore = 35;
            details.push(`✍️ تطابق أسلوب الكتابة: كلاكما (${levelA.label}) (+35%)`);
        } else if (
            (levelA.level === "medium" && levelB.level !== "medium") ||
            (levelB.level === "medium" && levelA.level !== "medium")
        ) {
            writingScore = 24;
            details.push(`✍️ تقارب أسلوب الكتابة: (${levelA.label}) مع (${levelB.label}) (+24%)`);
        } else {
            writingScore = 12;
            details.push(`✍️ تباين أسلوب الكتابة: (${levelA.label}) مقابل (${levelB.label}) (+12%)`);
        }

        // ج) حسن السلوك المشترك والتنبيهات الإدارية (25 نقطة)
        const warningsCount = (pA.warningsCount || 0) + (pB.warningsCount || 0);
        const penalty = Math.min(25, warningsCount * 8);
        const behaviorScore = Math.max(0, 25 - penalty);
        if (warningsCount === 0) {
            details.push(`🛡️ سجل السلوك المشترك: سجل نظيف تماماً للطرفين (+25%)`);
        } else {
            details.push(`⚠️ تنبيهات السلوك: وجود ${warningsCount} تنبيه إداري خفّض التوافق (-${penalty}%)`);
        }

        const totalScore = Math.min(100, Math.max(5, timeScore + writingScore + behaviorScore));
        return { score: totalScore, details, levelA, levelB, warningsCount };
    },

    // 4. نظام التحدي الحر بالذهب (بدون سقف أو قيود)
    async sendOpenStakeDuel(targetUid, betAmount, gameType = "dice") {
        if (!currentUser) throw new Error("يجب تسجيل الدخول أولاً.");
        const amount = Math.floor(Number(betAmount));
        if (isNaN(amount) || amount <= 0) throw new Error("أدخل مبلغ ذهب صحيح أكبر من 0.");
        if ((currentUser.coins || 0) < amount) throw new Error("رصيدك من الذهب لا يكفي لهذا الرهان!");
        if (targetUid === currentUser.uid) throw new Error("لا يمكنك تحدي نفسك!");

        const duelRef = window.__ccRef(`duels/${targetUid}`).push();
        await duelRef.set({
            id: duelRef.key,
            fromUid: currentUser.uid,
            fromName: currentUser.name,
            amount,
            gameType,
            status: "pending",
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        return duelRef.key;
    },

    // 5. نظام الصراحة المجهولة (Saraha)
    async sendSarahaMessage(targetUid, text, isOpenPublic = false) {
        if (!currentUser) throw new Error("يجب تسجيل الدخول لإرسال صراحة.");
        const cleanText = (text || "").trim();
        if (cleanText.length < 3) throw new Error("رسالة الصراحة قصيرة جداً.");

        const targetSnap = await window.__ccRef(`profiles/${targetUid}`).once("value");
        const targetProf = targetSnap.val() || {};
        if (targetProf.sarahaLocked) throw new Error("هذا العضو قام بقفل صندوق الصراحة حالياً.");

        const msgRef = window.__ccRef(`saraha/${targetUid}`).push();
        await msgRef.set({
            id: msgRef.key,
            text: cleanText,
            senderUid: currentUser.uid, // محفوظ رقابياً للمؤسس فقط
            senderHint: `رتبة: ${RanksRegistry.getRank(currentUser.rank)?.name || "عضو"}`,
            isPublic: false,
            reply: "",
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },

    async replyToSaraha(msgId, replyText) {
        if (!currentUser) return;
        await window.__ccRef(`saraha/${currentUser.uid}/${msgId}`).update({
            reply: replyText.trim(),
            isPublic: true,
            repliedAt: firebase.database.ServerValue.TIMESTAMP
        });
    },

    async toggleSarahaLock(locked) {
        if (!currentUser) return;
        await window.__ccRef(`profiles/${currentUser.uid}`).update({ sarahaLocked: !!locked });
        currentUser.sarahaLocked = !!locked;
    },

    // 6. تسجيل زيارة البروفايل (للزوار في التاب)
    async recordProfileVisit(targetUid) {
        if (!currentUser || currentUser.uid === targetUid) return;
        await window.__ccRef(`profile_visits/${targetUid}/${currentUser.uid}`).set({
            uid: currentUser.uid,
            name: currentUser.name,
            avatarUrl: currentUser.avatarUrl || "",
            rank: currentUser.rank,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    }
};
