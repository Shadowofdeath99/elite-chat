const APP_CONFIG = {
    FOUNDER_UID: "gveONO4LahXiInaCgPio48GFenX2",
    SEVEN_DAYS_MS: 7 * 24 * 60 * 60 * 1000,
    AUTO_GOLD_INTERVAL_MS: 60 * 1000,
    AUTO_GOLD_AMOUNT: 10,
    RUBY_COLOR_COST: 10,
    ANTI_FLOOD_MS: 2000,
    MAX_MSG_LENGTH: 500
};
window.EliteHelpers = window.EliteHelpers || {
    getDb() {
        return typeof firebase !== "undefined" && typeof firebase.database === "function"
            ? firebase.database()
            : null;
    },
    getUid() {
        if (window.currentUserProfile && window.currentUserProfile.uid) return window.currentUserProfile.uid;
        if (window.currentUser && window.currentUser.uid) return window.currentUser.uid;
        if (typeof firebase !== "undefined" && typeof firebase.auth === "function" && firebase.auth().currentUser) {
            return firebase.auth().currentUser.uid;
        }
        return null;
    },
    getRoomId() {
        return window.currentRoomId || window.activeRoom || window.currentRoom || "general";
    },
    notify(title, text, actionLabel, cb) {
        if (window.LiveAlertsAndWall && typeof window.LiveAlertsAndWall.showLiveToast === "function") {
            window.LiveAlertsAndWall.showLiveToast(title, text, actionLabel, cb);
        } else {
            alert(text ? `${title}\n${text}` : title);
        }
    }
};

// === مخزن حالة مركزي خفيف للمشروع ===
(function initAppState() {
    if (window.CCState) return;

    const state = {
        currentUser: null,
        currentRoom: "general",
        listeners: new Map()
    };

    window.CCState = {
        get(key) {
            if (key === "currentUser") {
                return state.currentUser || (typeof currentUser !== "undefined" ? currentUser : null);
            }
            if (key === "currentRoom") {
                return state.currentRoom || (typeof currentRoom !== "undefined" ? currentRoom : "general");
            }
            return state[key];
        },
        set(key, value) {
            state[key] = value;
            if (key === "currentUser") {
                try { window.currentUser = value; } catch (_) { console.warn("[Constants:59] state/listener error"); }
            } else if (key === "currentRoom") {
                try { window.currentRoom = value; } catch (_) { console.warn("[Constants:61] state/listener error"); }
            }
            const setForKey = state.listeners.get(key);
            if (setForKey) {
                setForKey.forEach((fn) => {
                    try { fn(value); } catch (_) { console.warn("[Constants:66] state/listener error"); }
                });
            }
            return value;
        },
        subscribe(key, fn) {
            if (!key || typeof fn !== "function") return () => {};
            if (!state.listeners.has(key)) state.listeners.set(key, new Set());
            state.listeners.get(key).add(fn);
            return () => this.unsubscribe(key, fn);
        },
        unsubscribe(key, fn) {
            const setForKey = state.listeners.get(key);
            if (setForKey) setForKey.delete(fn);
        }
    };
})();

// === غلاف وصول موحد لقاعدة البيانات ===
(function initCCDB() {
    if (window.CCDB) return;

    function getDb() {
        if (typeof db !== "undefined" && db && typeof db.ref === "function") return db;
        if (typeof window.db !== "undefined" && window.db && typeof window.db.ref === "function") return window.db;
        return null;
    }

    window.CCDB = {
        ref(path) {
            const instance = getDb();
            if (!instance) return null;
            return path ? instance.ref(path) : instance.ref();
        },
        once(path, eventType = "value") {
            const r = this.ref(path);
            if (!r || typeof r.once !== "function") return Promise.resolve(null);
            return r.once(eventType);
        },
        on(key, path, eventType, handler) {
            const r = this.ref(path);
            if (!r || typeof r.on !== "function" || typeof handler !== "function") return null;
            if (window.CCSubscriptions && typeof window.CCSubscriptions.track === "function") {
                return window.CCSubscriptions.track(key, r, eventType, handler);
            }
            r.on(eventType, handler);
            return handler;
        },
        off(key, path, eventType, handler) {
            if (key && window.CCSubscriptions && typeof window.CCSubscriptions.untrack === "function") {
                window.CCSubscriptions.untrack(key);
                return;
            }
            const r = this.ref(path);
            if (r && typeof r.off === "function") {
                try { r.off(eventType, handler); } catch (_) { console.warn("[Constants:121] state/listener error"); }
            }
        }
    };
})();
