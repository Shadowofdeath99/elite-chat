;(function __ccReportExporterGuard() {
  if (window.ReportExporterGuard && window.ReportExporterGuard.version === "1.0.0") return;

  function buildSnapshotReport() {
    const now = new Date();
    const adminLogs =
      window.AdminAcpLogsGuard && typeof window.AdminAcpLogsGuard.getRecentLogs === "function"
        ? window.AdminAcpLogsGuard.getRecentLogs(50)
        : [];
    const leaderboard =
      window.PointsLevelsGuard && typeof window.PointsLevelsGuard.getLeaderboard === "function"
        ? window.PointsLevelsGuard.getLeaderboard(25)
        : [];
    const recentGifts =
      window.GiftsReactionsGuard && typeof window.GiftsReactionsGuard.getRecentGifts === "function"
        ? window.GiftsReactionsGuard.getRecentGifts(25)
        : [];
    const diagnostics =
      window.UiStabilityGuard && typeof window.UiStabilityGuard.getDiagnostics === "function"
        ? window.UiStabilityGuard.getDiagnostics()
        : {};

    return {
      generatedAt: now.toISOString(),
      localTime: now.toLocaleString("ar-EG"),
      diagnostics,
      adminLogs,
      leaderboard,
      recentGifts
    };
  }

  function triggerFileDownload(content, filename, mimeType) {
    try {
      const blob = new Blob([content], { type: mimeType || "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (typeof window.ccNotify === "function") {
        window.ccNotify("تم تصدير التقرير: " + filename);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function downloadJsonReport() {
    const snap = buildSnapshotReport();
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    return triggerFileDownload(
      JSON.stringify(snap, null, 2),
      `elite-chat-report-${stamp}.json`,
      "application/json;charset=utf-8"
    );
  }

  function downloadTextSummary() {
    const snap = buildSnapshotReport();
    const lines = [
      "تقرير منصة شات النخبة VIP",
      "الوقت: " + snap.localTime,
      "عدد المتواجدين: " + (snap.diagnostics && typeof snap.diagnostics.onlineUsersCount === "number" ? snap.diagnostics.onlineUsersCount : 0),
      "عدد السجلات الإدارية: " + snap.adminLogs.length,
      "عدد المتصدرين في النقاط: " + snap.leaderboard.length,
      "عدد الهدايا الحديثة: " + snap.recentGifts.length
    ];
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    return triggerFileDownload(
      lines.join("\n"),
      `elite-chat-summary-${stamp}.txt`,
      "text/plain;charset=utf-8"
    );
  }

  window.ReportExporterGuard = {
    version: "1.0.0",
    buildSnapshotReport,
    downloadJsonReport,
    downloadTextSummary
  };
})();
