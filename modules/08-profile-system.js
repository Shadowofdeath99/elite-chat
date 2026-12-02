// وحدة البروفايل الكامل، الإعدادات الـ 6، موسيقى MP3، ألبوم الصور، وتقييم النجوم
const ProfileSystemModule = {
    switchProfileTab(tab) {
        ["about", "album", "settings"].forEach(t => {
            document.getElementById(`prof-tab-${t}`)?.classList.toggle("hidden", t !== tab);
            const btn = document.getElementById(`prof-btn-${t}`);
            if (btn) btn.className = t === tab
                ? "flex-1 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white"
                : "flex-1 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:text-white";
        });
    },

    async rateUserProfile(targetUid, stars) {
        if (!currentUser || targetUid === currentUser.uid || stars < 1 || stars > 5) return;
        await db.ref(`profiles/${targetUid}/ratings/${currentUser.uid}`).set(stars);
        alert(`تم تقييم البروفايل بـ ${stars} نجوم ⭐`);
        openProfileModal(targetUid);
    },

    calculateAverageRating(ratingsObj) {
        if (!ratingsObj) return { avg: "0.0", count: 0 };
        const vals = Object.values(ratingsObj);
        const sum = vals.reduce((a, b) => a + b, 0);
        return { avg: (sum / vals.length).toFixed(1), count: vals.length };
    },

    async saveProfileSettings() {
        const newName = document.getElementById("set-prof-name").value.trim();
        const newBio = document.getElementById("set-prof-bio").value.trim();
        const newMood = document.getElementById("set-prof-mood").value.trim();
        const newStatus = document.getElementById("set-prof-status").value;
        const newPmPrivacy = document.getElementById("set-prof-pm").value;
        const newMp3 = document.getElementById("set-prof-mp3").value.trim();
        const newCover = document.getElementById("set-prof-cover").value;

        const updates = {
            bio: newBio || currentUser.bio,
            mood: newMood || currentUser.mood,
            status: newStatus,
            pmPrivacy: newPmPrivacy,
            profileMp3: newMp3,
            coverClass: newCover
        };
        if (newName && newName.length >= 2) updates.name = newName;

        await db.ref(`profiles/${currentUser.uid}`).update(updates);
        alert("تم حفظ إعدادات البروفايل بنجاح ✔");
        openProfileModal(currentUser.uid);
    },

    async updateProfileAvatarFile(input) {
        const file = input.files[0];
        if (!file) return;
        const b64 = await MediaEphemeralModule.compressImageToBase64(file, 256, 0.75);
        await db.ref(`profiles/${currentUser.uid}/avatarUrl`).set(b64);
        alert("تم تحديث الصورة الرمزية بنجاح!");
        openProfileModal(currentUser.uid);
    },

    async changeAccountPassword() {
        const newPass = document.getElementById("set-new-password").value;
        if (!newPass || newPass.length < 6) return alert("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
        const user = auth.currentUser;
        if (!user || user.isAnonymous) return alert("تغيير كلمة المرور متاح للأعضاء المسجلين فقط.");
        try {
            await user.updatePassword(newPass);
            document.getElementById("set-new-password").value = "";
            alert("تم تحديث كلمة المرور بنجاح 🔐");
        } catch (err) {
            alert("يرجى إعادة تسجيل الدخول حديثاً قبل تغيير كلمة المرور: " + err.message);
        }
    },

    async uploadAlbumPhoto(input) {
        const file = input.files[0];
        if (!file) return;
        const caption = prompt("اكتب وصفاً قصيراً للصورة (اختياري):") || "";
        const b64 = await MediaEphemeralModule.compressImageToBase64(file, 520, 0.7);
        await db.ref(`profiles/${currentUser.uid}/album`).push({
            url: b64,
            caption: caption,
            likes: 0,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        input.value = "";
        alert("تمت إضافة الصورة إلى ألبومك الشخصي 📸");
        openProfileModal(currentUser.uid);
    },

    async likeAlbumPhoto(ownerUid, photoKey) {
        await db.ref(`profiles/${ownerUid}/album/${photoKey}/likes`).set(firebase.database.ServerValue.increment(1));
        openProfileModal(ownerUid);
    }
};
