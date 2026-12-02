const RANKS = window.RANK_MODULES || {};

function getRankObj(rankKey) {
    return RANKS[rankKey] || RANKS["guest"];
}

function getRankBadge(rankKey) {
    return getRankObj(rankKey).getBadgeHTML();
}

function canUserDo(rankKey, perm) {
    return getRankObj(rankKey).hasPermission(perm);
}

function canActOnTarget(actorRankKey, targetRankKey, actionPerm) {
    const actor = getRankObj(actorRankKey);
    const target = getRankObj(targetRankKey);
    if (actor.key === "founder") return true;
    if (actionPerm === "kick" && target.hasPermission("anti_kick")) return false;
    return actor.level > target.level && actor.hasPermission(actionPerm);
}

function openRanksGuideModal() {
    const list = document.getElementById("ranks-guide-list");
    if (!list) return;
    const sorted = Object.values(RANKS).sort((a, b) => b.level - a.level);
    list.innerHTML = sorted.map(r => `
        <div class="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 scale-125">
                ${r.getBadgeHTML()}
            </div>
            <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                    <span class="font-black text-sm" style="color:${r.defaultColor}">${r.label}</span>
                    <span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">مستوى ${r.level}</span>
                </div>
                <p class="text-xs text-slate-400 mt-1 leading-relaxed">${r.description}</p>
            </div>
        </div>
    `).join("");
    document.getElementById("ranks-guide-modal").classList.remove("hidden");
}
