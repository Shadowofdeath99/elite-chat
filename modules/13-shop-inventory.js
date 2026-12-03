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
// وحدة المتجر الإلكتروني، خزانة المقتنيات (Inventory)، والهدايا وصندوق الهدايا
const ShopInventoryModule = {
    catalog: [
        { id: "frame_fire", type: "frame", name: "إطار اللهب الملكي 🔥", price: 500, css: "ring-4 ring-orange-500 shadow-lg shadow-orange-500/50" },
        { id: "frame_neon", type: "frame", name: "إطار النيون السماوي 💠", price: 800, css: "ring-4 ring-cyan-400 shadow-lg shadow-cyan-400/50" },
        { id: "frame_royal", type: "frame", name: "إطار التاج المتوهج 👑", price: 1500, css: "ring-4 ring-purple-500 animate-pulse" },
        { id: "badge_star", type: "badge", name: "وسام نجم التفاعل 🏅", price: 400, icon: "🏅" },
        { id: "badge_sword", type: "badge", name: "وسام الفارس الذهبي ⚔️", price: 700, icon: "⚔️" },
        { id: "grad_sunset", type: "gradient", name: "تدرج الغروب الناري 🌅", price: 1200, css: "background: linear-gradient(90deg, #f97316, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent;" },
        { id: "grad_ocean", type: "gradient", name: "تدرج المحيط الزمردي 🌊", price: 1200, css: "background: linear-gradient(90deg, #38bdf8, #10b981); -webkit-background-clip: text; -webkit-text-fill-color: transparent;" },
        { id: "vip_7d", type: "vip", name: "باقة VIP ملكي (7 أيام) 💎", price: 2500, days: 7 }
    ],

    giftsCatalog: [
        { id: "rose", name: "وردة حمراء 🌹", price: 100, icon: "🌹" },
        { id: "ring", name: "خاتم ألماس 💍", price: 500, icon: "💍" },
        { id: "car", name: "سيارة رياضية 🏎️", price: 1500, icon: "🏎️" },
        { id: "crown", name: "تاج الملوك 👑", price: 3000, icon: "👑" }
    ],

    async buyItem(itemId) {
        const item = this.catalog.find(x => x.id === itemId);
        if (!item) return;
        if ((currentUser.coins || 0) < item.price) throw new Error("رصيد العملات الذهبية غير كافٍ!");

        if (item.type === "vip") {
            await window.__ccRef(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - item.price);
            await VipTimerModule.grantTimedVip(currentUser.uid, currentUser.name, "vip_royal", item.days);
            return `تم تفعيل باقة VIP ملكي لمدة ${item.days} أيام بنجاح!`;
        }

        await window.__ccRef(`profiles/${currentUser.uid}`).update({
            coins: currentUser.coins - item.price,
            [`inventory/${item.id}`]: true,
            [`equipped_${item.type}`]: item.id
        });
        return `تم شراء وتفعيل (${item.name}) وحفظه في خزانة مقتنياتك!`;
    },

    async toggleEquipItem(type, itemId) {
        const currentEquipped = currentUser[`equipped_${type}`];
        const nextVal = currentEquipped === itemId ? null : itemId;
        await window.__ccRef(`profiles/${currentUser.uid}/equipped_${type}`).set(nextVal);
    },

    async convertGoldToRuby(rubyAmount = 10) {
        const goldCost = rubyAmount * 100;
        if ((currentUser.coins || 0) < goldCost) throw new Error(`تحتاج إلى ${goldCost} عملة ذهبية لتحويلها إلى ${rubyAmount} روبي.`);
        await window.__ccRef(`profiles/${currentUser.uid}`).update({
            coins: currentUser.coins - goldCost,
            rubies: (currentUser.rubies || 0) + rubyAmount
        });
        return `تم تحويل ${goldCost} ذهب إلى ${rubyAmount} روبي بنجاح 💎`;
    },

    async sendGiftToUser(targetUid, targetName, giftId) {
        const gift = this.giftsCatalog.find(g => g.id === giftId);
        if (!gift) return;
        if ((currentUser.coins || 0) < gift.price) throw new Error("رصيد الذهب لا يكفي لإرسال هذه الهدية!");

        await window.__ccRef(`profiles/${currentUser.uid}/coins`).set(currentUser.coins - gift.price);
        await window.__ccRef(`profiles/${targetUid}/received_gifts`).push({
            giftId: gift.id,
            name: gift.name,
            icon: gift.icon,
            fromName: currentUser.name,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });

        window.__ccRef(`rooms/${currentRoom}/messages`).push({
            uid: "system",
            name: "نظام الهدايا 🎁",
            rank: "founder",
            text: `أهدى (${currentUser.name}) هدية [${gift.name}] إلى (${targetName})!`,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    }
};
