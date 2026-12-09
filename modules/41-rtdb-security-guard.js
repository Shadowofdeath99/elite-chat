;(function __ccRtdbSecurityGuard() {
  if (window.RtdbSecurityGuard && window.RtdbSecurityGuard.version === "1.0.0") return;

  const RECOMMENDED_INDEXES = {
    admin_logs: ["timestamp", "actor"],
    profiles: ["rank", "updatedAt"],
    rooms: ["createdAt", "name"]
  };

  function sanitizeRtdbPath(rawPath) {
    const clean = String(rawPath || "")
      .replace(/\.\./g, "")
      .replace(/[.#$\[\]]/g, "_")
      .replace(/\/+/g, "/")
      .replace(/^\/+|\/+$/g, "");
    return clean;
  }

  function safeRef(path) {
    const normalized = sanitizeRtdbPath(path);
    if (!normalized || typeof window.__ccRef !== "function") return null;
    try {
      return window.__ccRef(normalized);
    } catch (_) {
      return null;
    }
  }

  function safeSet(path, value) {
    const ref = safeRef(path);
    if (!ref || typeof ref.set !== "function") return Promise.resolve(false);
    return ref
      .set(value)
      .then(() => true)
      .catch(() => false);
  }

  function safePush(path, value) {
    const ref = safeRef(path);
    if (!ref || typeof ref.push !== "function") return Promise.resolve(false);
    return ref
      .push(value)
      .then(() => true)
      .catch(() => false);
  }

  window.RtdbSecurityGuard = {
    version: "1.0.0",
    RECOMMENDED_INDEXES,
    sanitizeRtdbPath,
    safeRef,
    safeSet,
    safePush
  };
})();
