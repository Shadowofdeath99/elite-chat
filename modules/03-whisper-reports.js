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
/**
 * الوحدة 03: نظام الهمس السري داخل الغرفة والبلاغات الإدارية الفورية
 */
(function () {
  let boundRoom = null;
  let boundUid = null;
  let initialWhispersDone = false;

  function getDb() {
    return typeof firebase !== "undefined" && firebase.database ? firebase.database() : null;
  }

  function getMe() {
    const p = window.currentUserProfile || {};
    const uid = p.uid || (typeof firebase !== "undefined" && firebase.auth && firebase.auth().currentUser ? firebase.auth().currentUser.uid : null);
    return { uid, name: p.name || "عضو النخبة" };
  }

  function getRoomId() {
    return window.currentRoomId || window.activeRoom || "general";
  }

  function notify(title, text, actionLabel, cb) {
    if (window.LiveAlertsAndWall && typeof window.LiveAlertsAndWall.showLiveToast === "function") {
      window.LiveAlertsAndWall.showLiveToast(title, text, actionLabel, cb);
    } else {
      alert(`${title}\n${text}`);
    }
  }

  function sendWhisper(targetUid, targetName, messageText) {
    const db = getDb();
    const me = getMe();
    if (!db || !me.uid) return notify("⚠️ تنبيه", "يرجى تسجيل الدخول أولاً.");
    if (!targetUid) return notify("⚠️ تنبيه", "لم يتم تحديد العضو المستلم للهمسة.");

    const text = messageText || prompt(`🤫 اكتب همستك السرية إلى «${targetName || "العضو"}»:`);
    if (!text || !text.trim()) return;

    const roomId = getRoomId();
    window.__ccRef(`rooms/${roomId}/whispers/${targetUid}`).push({
      fromUid: me.uid,
      fromName: me.name,
      toUid: targetUid,
      toName: targetName || "عضو النخبة",
      text: text.trim(),
      timestamp: Date.now()
    }).then(() => {
      notify("🤫 تم إرسال الهمسة", `همستك إلى «${targetName || "العضو"}»: ${text.trim()}`);
    });
  }

  function reportUserOrMessage(targetUid, targetName, reasonText) {
    const db = getDb();
    const me = getMe();
    if (!db || !me.uid) return notify("⚠️ تنبيه", "يرجى تسجيل الدخول لإرسال بلاغ.");

    const reason = reasonText || prompt(`🚨 اكتب سبب البلاغ ضد «${targetName || "العضو"}»:`);
    if (!reason || !reason.trim()) return;

    window.__ccRef("admin_reports").push({
      reporterUid: me.uid,
      reporterName: me.name,
      targetUid: targetUid || "unknown",
      targetName: targetName || "غير محدد",
      roomId: getRoomId(),
      reason: reason.trim(),
      status: "pending",
      timestamp: Date.now()
    }).then(() => {
      window.__ccRef("admin_logs").push({
        action: `بلاغ من ${me.name} ضد ${targetName || "عضو"}: ${reason.trim()}`,
        by: me.name,
        timestamp: Date.now()
      });
      notify("🚨 تم استلام بلاغك", "تم رفع البلاغ فوراً إلى لوحة إدارة شات النخبة VIP.");
    });
  }

  function listenIncomingWhispers() {
    const db = getDb();
    const me = getMe();
    const roomId = getRoomId();
    if (!db || !me.uid) return;
    if (boundRoom === roomId && boundUid === me.uid) return;

    if (boundRoom && boundUid) {
      window.__ccRef(`rooms/${boundRoom}/whispers/${boundUid}`).off();
    }
    boundRoom = roomId;
    boundUid = me.uid;
    initialWhispersDone = false;

    const ref = window.__ccRef(`rooms/${roomId}/whispers/${me.uid}`).limitToLast(1);
    ref.once("value").then(() => { initialWhispersDone = true; });
    ref.on("child_added", (snap) => {
      if (!initialWhispersDone) return;
      const w = snap.val();
      if (!w || w.fromUid === me.uid) return;
      notify(
        `🤫 همسة سرية من ${w.fromName}`,
        `«${w.text}»`,
        "رد على الهمسة",
        () => sendWhisper(w.fromUid, w.fromName)
      );
    });
  }

  setInterval(listenIncomingWhispers, 2000);

  window.WhisperReportsModule = {
    sendWhisper,
    reportUserOrMessage
  };
})();
