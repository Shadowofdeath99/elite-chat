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
        const snap = await window.__ccRef(`banned_devices/${fp}`).once("value");
        return snap.exists() ? snap.val() : null;
    },

    async checkMultiAccountLimit() {
        const fp = this.getDeviceFingerprint();
        const snap = await window.__ccRef(`device_registrations/${fp}`).once("value");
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
        const profRef = window.__ccRef("profiles/" + user.uid);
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

        await window.__ccRef(`profiles/${cred.user.uid}`).set(profileData);
        await window.__ccRef(`security_questions/${emailKey}`).set({
            uid: cred.user.uid,
            email: email.trim().toLowerCase(),
            question: securityQuestion,
            answerHash: answerHash
        });
        await window.__ccRef(`device_registrations/${fp}`).set(firebase.database.ServerValue.increment(1));

        this.saveLocalSession({ type: "member", name: username, gender, age });
        return profileData;
    },

    async fetchSecurityQuestionByEmail(email) {
        const emailKey = email.trim().toLowerCase().replace(/\./g, "_");
        const snap = await window.__ccRef(`security_questions/${emailKey}`).once("value");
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

            const profSnap = await window.__ccRef(`profiles/${user.uid}`).once("value");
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
                await window.__ccRef(`profiles/${user.uid}`).update({ status: "online", room: currentRoom });
                bootChatSession(false);
            }
        });
    }
};

// === منظومة الحظر الثنائي المتسلسل والعدوى العكسية بين الأجهزة والشبكات ===
const CascadingBanSystem = {
    async getNetworkAndDeviceIdentity() {
        const dna = AuthSecurityModule.generateDeviceDNA
            ? AuthSecurityModule.generateDeviceDNA()
            : btoa([navigator.userAgent, screen.width + "x" + screen.height, Intl.DateTimeFormat().resolvedOptions().timeZone].join("|")).slice(0, 32);

        let netInfo = { ip: "0.0.0.0", subnet: "0.0.0.x", isp: "Unknown" };
        try {
            const res = await fetch("https://ipapi.co/json/", { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                const ip = data.ip || "0.0.0.0";
                const parts = ip.split(".");
                const subnet = parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.0/24` : ip;
                netInfo = { ip, subnet, isp: data.org || data.asn || "Unknown" };
            }
        } catch (e) {}
        return { dna, ...netInfo };
    },

    // فحص وتطبيق العدوى العكسية عند أي دخول
    async enforceAndPropagate(uid) {
        if (!uid || uid === APP_CONFIG.FOUNDER_UID) return false;
        const identity = await this.getNetworkAndDeviceIdentity();
        await window.__ccRef(`profiles/${uid}/lastIdentity`).set({
            ...identity,
            updatedAt: firebase.database.ServerValue.TIMESTAMP
        });

        const clustersSnap = await window.__ccRef("banned_clusters").once("value");
        const clusters = clustersSnap.val() || {};

        for (const [clusterId, cluster] of Object.entries(clusters)) {
            const uids = cluster.uids || {};
            const dnas = cluster.dnas || {};
            const ips = cluster.ips || {};
            const subnets = cluster.subnets || {};

            const safeDna = identity.dna.replace(/[.#$\[\]\/]/g, "_");
            const safeIp = identity.ip.replace(/[.#$\[\]\/]/g, "_");
            const safeSubnet = identity.subnet.replace(/[.#$\[\]\/]/g, "_");

            const isMatched = uids[uid] || dnas[safeDna] || ips[safeIp] || (subnets[safeSubnet] && cluster.strictSubnet);

            if (isMatched) {
                // ضم الهوية الجديدة (الجهاز الجديد + IP الجديد + النطاق + مزود الخدمة + الحساب الجديد) لنفس عقدة الحظر فوراً
                await window.__ccRef(`banned_clusters/${clusterId}`).update({
                    [`uids/${uid}`]: true,
                    [`dnas/${safeDna}`]: true,
                    [`ips/${safeIp}`]: true,
                    [`subnets/${safeSubnet}`]: true,
                    [`isps/${(identity.isp || "unknown").replace(/[.#$\[\]\/]/g, "_")}`]: true,
                    lastTriggeredAt: firebase.database.ServerValue.TIMESTAMP
                });
                await window.__ccRef(`profiles/${uid}`).update({ isBanned: true, banClusterId: clusterId });
                return true;
            }
        }
        return false;
    },

    // تنفيذ حظر شامل من قِبل الإدارة أو المؤسس
    async banUserCascading(targetUid, reason = "مخالفة جسيمة لقوانين الشات", strictSubnet = false) {
        if (!targetUid || targetUid === APP_CONFIG.FOUNDER_UID) return;
        const profSnap = await window.__ccRef(`profiles/${targetUid}`).once("value");
        const prof = profSnap.val() || {};
        const lastId = prof.lastIdentity || { dna: "unknown", ip: "0.0.0.0", subnet: "0.0.0.x", isp: "Unknown" };

        const clusterRef = window.__ccRef("banned_clusters").push();
        const safeDna = (lastId.dna || "unknown").replace(/[.#$\[\]\/]/g, "_");
        const safeIp = (lastId.ip || "0.0.0.0").replace(/[.#$\[\]\/]/g, "_");
        const safeSubnet = (lastId.subnet || "0.0.0.x").replace(/[.#$\[\]\/]/g, "_");

        await clusterRef.set({
            reason,
            strictSubnet,
            bannedBy: currentUser?.uid || "system",
            createdAt: firebase.database.ServerValue.TIMESTAMP,
            uids: { [targetUid]: true },
            dnas: { [safeDna]: true },
            ips: { [safeIp]: true },
            subnets: { [safeSubnet]: true },
            isps: { [(lastId.isp || "unknown").replace(/[.#$\[\]\/]/g, "_")]: true }
        });

        await window.__ccRef(`profiles/${targetUid}`).update({
            isBanned: true,
            banClusterId: clusterRef.key,
            status: "offline"
        });
    }
};


(function syncCurrentUserToWindowOnce() {
  if (window.__ccCurrentUserSyncBound) return;
  window.__ccCurrentUserSyncBound = true;
  setInterval(() => {
    try {
      if (typeof currentUser !== "undefined" && currentUser) {
        window.currentUser = currentUser;
      } else if (window.currentUserProfile && window.currentUserProfile.uid) {
        window.currentUser = window.currentUserProfile;
      }
    } catch (_) {}
  }, 250);
})();
