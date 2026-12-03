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
// وحدة الوسائط (الصور المؤقتة لمرة واحدة، مشغل يوتيوب المدمج، الملصقات، والرسائل الصوتية)
const MediaEphemeralModule = {
    extractYouTubeId(url) {
        const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        return match ? match[1] : null;
    },
    renderYouTubeEmbed(videoId) {
        return `<div class="mt-2 rounded-xl overflow-hidden border border-slate-700 max-w-xs"><iframe class="w-full h-44" src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`;
    },
    async compressImageToBase64(file, maxWidth = 480, quality = 0.65) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement("canvas");
                    const scale = Math.min(1, maxWidth / img.width);
                    canvas.width = img.width * scale;
                    canvas.height = img.height * scale;
                    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", quality));
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    },
    sendEphemeralImage(roomId, base64Data) {
        const msgRef = window.CCDB ? window.CCDB.ref(`rooms/${roomId}/messages`) : (typeof db !== "undefined" ? window.__ccRef(`rooms/${roomId}/messages`) : null);
        if (!msgRef) return;
        msgRef.push({
            uid: currentUser.uid,
            name: currentUser.name,
            rank: currentUser.rank,
            mediaType: "ephemeral_image",
            imageData: base64Data,
            viewedBy: {},
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    }
};
