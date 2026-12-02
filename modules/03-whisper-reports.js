// وحدة الهمس داخل الغرفة العامة (Whisper) ونظام التبليغ السريع
const WhisperReportsModule = {
    sendWhisper(roomId, targetUid, targetName, text) {
        db.ref(`rooms/${roomId}/messages`).push({
            uid: currentUser.uid,
            name: currentUser.name,
            rank: currentUser.rank,
            isWhisper: true,
            whisperToUid: targetUid,
            whisperToName: targetName,
            text: text,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },
    async submitReport(targetUid, targetName, reason, messageSnippet = "") {
        await db.ref("admin_reports").push({
            reporterUid: currentUser.uid,
            reporterName: currentUser.name,
            targetUid: targetUid,
            targetName: targetName,
            reason: reason,
            snippet: messageSnippet,
            status: "pending",
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    }
};
