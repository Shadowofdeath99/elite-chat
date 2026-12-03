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
// وحدة القصص (Stories 24h) مع قائمة المشاهدين وحائط اليوميات والتعليقات
const StoriesWallModule = {
    TWENTY_FOUR_HOURS_MS: 24 * 60 * 60 * 1000,
    allStoriesCache: {},

    async publishStoryWithMedia(text, imageUrl = "") {
        const storiesRef = window.CCDB ? window.CCDB.ref("stories") : (typeof db !== "undefined" && db ? window.__ccRef("stories") : null);
        if (!storiesRef) return;
        await storiesRef.push({
            uid: currentUser.uid,
            name: currentUser.name,
            rank: currentUser.rank,
            text: text,
            imageUrl: imageUrl,
            viewers: {},
            expiresAt: Date.now() + this.TWENTY_FOUR_HOURS_MS,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    },

    openStoryViewer(storyKey) {
        const s = this.allStoriesCache[storyKey];
        if (!s) return;
        const viewerRef = window.CCDB ? window.CCDB.ref(`stories/${storyKey}/viewers/${currentUser.uid}`) : (typeof db !== "undefined" && db ? window.__ccRef(`stories/${storyKey}/viewers/${currentUser.uid}`) : null);
        if (viewerRef) viewerRef.set(currentUser.name);

        const viewersList = s.viewers ? Object.values(s.viewers) : [];
        const modal = document.getElementById("story-viewer-modal");
        document.getElementById("story-view-author").innerText = s.name;
        document.getElementById("story-view-text").innerText = s.text || "";
        const imgEl = document.getElementById("story-view-img");
        if (s.imageUrl) {
            imgEl.src = s.imageUrl;
            imgEl.classList.remove("hidden");
        } else {
            imgEl.classList.add("hidden");
        }
        const viewersBox = document.getElementById("story-viewers-box");
        if (s.uid === currentUser.uid || currentUser.uid === APP_CONFIG.FOUNDER_UID) {
            viewersBox.classList.remove("hidden");
            viewersBox.innerHTML = `👁️ المشاهدون (${viewersList.length}): <b>${viewersList.length ? escapeHTML(viewersList.join("، ")) : "لا يوجد بعد"}</b>`;
        } else {
            viewersBox.classList.add("hidden");
        }
        modal.classList.remove("hidden");
    },

    async addWallComment(postKey) {
        const inp = document.getElementById(`wall-cmt-input-${postKey}`);
        const txt = inp ? inp.value.trim() : "";
        if (!txt) return;
        const cmtRef = window.CCDB ? window.CCDB.ref(`wall_posts/${postKey}/comments`) : (typeof db !== "undefined" && db ? window.__ccRef(`wall_posts/${postKey}/comments`) : null);
        if (!cmtRef) return;
        await cmtRef.push({
            uid: currentUser.uid,
            name: currentUser.name,
            text: txt,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        inp.value = "";
    }
};
