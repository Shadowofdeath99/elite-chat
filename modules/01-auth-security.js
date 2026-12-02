// وحدة المصادقة المتكاملة، حفظ الجلسة التلقائي، سؤال الأمان، وحظر بصمة الجهاز
const AuthSecurityModule = {
    getDeviceFingerprint() {
        let fp = localStorage.getItem("elite_device_fp");
        if (!fp) {
            const raw = [
                navigator.userAgent,
                navigator.language,
                screen.width + "x" + screen.height,
                screen.colorDepth,
                new Date().getTimezoneOffset()
            ].join("|");
            fp = "fp_" + btoa(unescape(encodeURIComponent(raw))).replace(/[^a-zA-Z0-9]/g, "").slice(0, 24);
            localStorage.setItem("elite_device_fp", fp);
        }
        return fp;
    },

    async checkDeviceBan() {
        const fp = this.getDeviceFingerprint();
        const snap = await db.ref(`banned_devices/${fp}`).once("value");
        return snap.exists() ? snap.val() : null;
    },

    async checkMultiAccountLimit() {
        const fp = this.getDeviceFingerprint();
        const snap = await db.ref(`device_registrations/${fp}`).once("value");
        const count = snap.val() || 0;
        if (count >= 2) {
            throw new Error("تم الوصول للحد الأقصى لإنشاء الحسابات من هذا الجهاز (مكافحة الحسابات الوهمية).");
        }
    },

        async signInWithGoogle() {
        if (await this.checkDeviceBan()) throw new Error("هذا الجهاز محظور من دخول الشات.");
        const provider = new firebase.auth.GoogleAuthProvider();
        const cred = await auth.signInWithPopup(provider);
        const user = cred.user;
        const fp = this.getDeviceFingerprint();
        const profRef = db.ref("profiles/" + user.uid);
        const snap = await profRef.once("value");
        const isFounder = user.uid === APP_CONFIG.FOUNDER_UID;
        if (!snap.exists()) {
            const newProfile = {
                uid: user.uid,
                name: user.displayName || "عضو Google",
                email: (user.email || "").toLowerCase(),
                avatarUrl: user.photoURL || "",
                age: 25,
                gender: "other",
                rank: isFounder ? "founder" : "member",
                coins: 1000,
                rubies: 30,
                level: 1,
                xp: 0,
                bio: "عضو في شات النخبة VIP ✨",
                mood: "متصل 💬",
                status: "online",
                pmPrivacy: "all",
                deviceFp: fp,
                createdAt: firebase.database.ServerValue.TIMESTAMP
            };
            await profRef.set(newProfile);
            this.saveLocalSession({ type: "member", name: newProfile.name });
            return newProfile;
        } else {
            const existing = snap.val();
            const updates = { status: "online", deviceFp: fp };
            if (isFounder) updates.rank = "founder";
            await profRef.update(updates);
            this.saveLocalSession({ type: "member", name: existing.name });
            return { ...existing, ...updates };
        }
    },
    async registerMemberWithSecurity(email, pass, username, age, gender, securityQuestion, securityAnswer) {
        if (await this.checkDeviceBan()) throw new Error("هذا الجهاز محظور من دخول الشات.");
        await this.checkMultiAccountLimit();

        const cred = await auth.createUserWithEmailAndPassword(email, pass);
        const fp = this.getDeviceFingerprint();
        const emailKey = email.trim().toLowerCase().replace(/\./g, "_");
        const answerHash = btoa(unescape(encodeURIComponent(securityAnswer.trim().toLowerCase())));

        const profileData = {
            uid: cred.user.uid,
            name: username,
            email: email.trim().toLowerCase(),
            age: age,
            gender: gender,
            rank: "member",
            coins: 1000,
            rubies: 30,
            level: 1,
            xp: 0,
            bio: "عضو جديد في شات النخبة VIP ✨",
            mood: "متصل 💬",
            status: "online",
            pmPrivacy: "all",
            deviceFp: fp,
            createdAt: firebase.database.ServerValue.TIMESTAMP
        };

        await db.ref(`profiles/${cred.user.uid}`).set(profileData);
        await db.ref(`security_questions/${emailKey}`).set({
            uid: cred.user.uid,
            email: email.trim().toLowerCase(),
            question: securityQuestion,
            answerHash: answerHash
        });
        await db.ref(`device_registrations/${fp}`).set(firebase.database.ServerValue.increment(1));

        this.saveLocalSession({ type: "member", name: username, gender, age });
        return profileData;
    },

    async fetchSecurityQuestionByEmail(email) {
        const emailKey = email.trim().toLowerCase().replace(/\./g, "_");
        const snap = await db.ref(`security_questions/${emailKey}`).once("value");
        if (!snap.exists()) throw new Error("لا يوجد سؤال أمان مسجل لهذا البريد الإلكتروني.");
        return snap.val();
    },

    async verifySecurityAnswerAndReset(email, answerInput) {
        const record = await this.fetchSecurityQuestionByEmail(email);
        const inputHash = btoa(unescape(encodeURIComponent(answerInput.trim().toLowerCase())));
        if (inputHash !== record.answerHash) {
            throw new Error("إجابة سؤال الأمان غير صحيحة!");
        }
        await auth.sendPasswordResetEmail(email.trim());
        return true;
    },

    saveLocalSession(sessionObj) {
        localStorage.setItem("elite_saved_session", JSON.stringify(sessionObj));
    },

    clearLocalSession() {
        localStorage.removeItem("elite_saved_session");
    },

    initAutoSessionRestore() {
        auth.onAuthStateChanged(async (user) => {
            if (!user || currentUser) return;
            const banInfo = await this.checkDeviceBan();
            if (banInfo) {
                alert(`تم حظر جهازك من دخول الشات. السبب: ${banInfo.reason || "مخالفة القوانين"}`);
                await auth.signOut();
                return;
            }

            const profSnap = await db.ref(`profiles/${user.uid}`).once("value");
            if (profSnap.exists()) {
                const saved = profSnap.val();
                const isFounder = user.uid === APP_CONFIG.FOUNDER_UID;
                currentUser = {
                    ...saved,
                    uid: user.uid,
                    rank: isFounder ? "founder" : (saved.rank || "guest"),
                    status: "online",
                    room: currentRoom
                };
                await db.ref(`profiles/${user.uid}`).update({ status: "online", room: currentRoom });
                bootChatSession(false);
            }
        });
    }
};
