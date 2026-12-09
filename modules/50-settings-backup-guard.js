;(function __ccSettingsBackupGuard() {
  if (window.SettingsBackupGuard && window.SettingsBackupGuard.version === "1.0.0") return;

  const ALLOWED_PREFIXES = ["__cc_"];

  function isAllowedKey(key) {
    const k = String(key || "");
    return ALLOWED_PREFIXES.some((p) => k.startsWith(p));
  }

  function exportSettingsBundle() {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && isAllowedKey(k)) {
          data[k] = localStorage.getItem(k);
        }
      }
    } catch (_) {}

    return {
      schema: "elite-chat-settings-v1",
      exportedAt: new Date().toISOString(),
      keysCount: Object.keys(data).length,
      settings: data
    };
  }

  function downloadSettingsBackup() {
    const bundle = exportSettingsBundle();
    try {
      const json = JSON.stringify(bundle, null, 2);
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      a.href = url;
      a.download = `elite-chat-settings-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (typeof window.ccNotify === "function") {
        window.ccNotify("تم تحميل نسخة الإعدادات الاحتياطية");
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function restoreSettingsBundle(rawInput) {
    let parsed = rawInput;
    if (typeof rawInput === "string") {
      try {
        parsed = JSON.parse(rawInput);
      } catch (_) {
        return { ok: false, reason: "invalid_json" };
      }
    }

    if (!parsed || typeof parsed !== "object" || !parsed.settings || typeof parsed.settings !== "object") {
      return { ok: false, reason: "invalid_bundle" };
    }

    let restored = 0;
    Object.keys(parsed.settings).forEach((key) => {
      if (!isAllowedKey(key)) return;
      const val = parsed.settings[key];
      if (typeof val === "string") {
        try {
          localStorage.setItem(key, val);
          restored += 1;
        } catch (_) {}
      }
    });

    if (typeof window.ccNotify === "function") {
      window.ccNotify(`تمت استعادة ${restored} من إعدادات المنصة`);
    }

    return { ok: true, restored };
  }

  window.SettingsBackupGuard = {
    version: "1.0.0",
    exportSettingsBundle,
    downloadSettingsBackup,
    restoreSettingsBundle
  };
})();
