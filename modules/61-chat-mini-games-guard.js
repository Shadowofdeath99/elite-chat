;(function __ccChatMiniGamesGuard() {
  if (window.ChatMiniGamesGuard && window.ChatMiniGamesGuard.version === "1.0.0") return;

  const STORAGE_KEY = "cc_mini_games_stats_v1";
  const state = {
    stats: {
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0
    },
    xo: {
      board: Array(9).fill(""),
      turn: "X",
      mode: "bot", // "bot" | "2p"
      over: false,
      status: "دور اللاعب X"
    },
    guess: {
      target: Math.floor(Math.random() * 100) + 1,
      attempts: 0,
      hint: "خمّن رقماً بين 1 و 100"
    },
    rps: {
      lastResult: "اختر حجر أو ورقة أو مقص"
    },
    pool: {
      angle: 0,
      power: 65,
      balls: [
        { id: 1, x: 245, y: 78, active: true, color: "#f5c542" },
        { id: 2, x: 272, y: 63, active: true, color: "#ef4444" },
        { id: 3, x: 272, y: 93, active: true, color: "#38bdf8" }
      ],
      cue: { x: 105, y: 78 },
      shots: 0,
      potted: 0,
      status: "اضبط الزاوية والقوة ثم اضرب الكرة البيضاء"
    }
  };

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state.stats = {
          wins: Number(parsed.wins) || 0,
          losses: Number(parsed.losses) || 0,
          draws: Number(parsed.draws) || 0,
          points: Number(parsed.points) || 0
        };
      }
    } catch (_) {}
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stats));
    } catch (_) {}
  }

  function addOutcome(outcome, pts = 0) {
    if (outcome === "win") state.stats.wins += 1;
    else if (outcome === "loss") state.stats.losses += 1;
    else if (outcome === "draw") state.stats.draws += 1;
    state.stats.points = Math.max(0, state.stats.points + pts);
    saveStats();
    renderStatsBar();
  }

  function postToChatInput(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    const input = document.querySelector("#chat-input, #message-input, textarea[name='message'], input[type='text'][placeholder*='اكتب'], input[type='text'][placeholder*='رسالة']");
    if (input) {
      input.value = clean;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    }
    if (typeof window.ccNotify === "function") {
      window.ccNotify("تم تجهيز نتيجة اللعبة في خانة الرسالة: " + clean, "info");
    }
  }

  function checkXoWinner(b) {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (const [a, c, d] of lines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return b.every(Boolean) ? "DRAW" : null;
  }

  function botPickXo() {
    const empty = state.xo.board.map((v, i) => (v === "" ? i : -1)).filter((i) => i >= 0);
    if (!empty.length) return -1;
    if (empty.includes(4)) return 4;
    return empty[Math.floor(Math.random() * empty.length)];
  }

  function resetXo(mode) {
    if (mode === "bot" || mode === "2p") state.xo.mode = mode;
    state.xo.board = Array(9).fill("");
    state.xo.turn = "X";
    state.xo.over = false;
    state.xo.status = state.xo.mode === "bot" ? "دورك (X) ضد البوت" : "دور اللاعب X";
    renderXo();
  }

  function playXo(idx) {
    if (state.xo.over || state.xo.board[idx]) return;
    const currentMark = state.xo.turn;
    state.xo.board[idx] = currentMark;

    let res = checkXoWinner(state.xo.board);
    if (res === "X") {
      state.xo.over = true;
      state.xo.status = "🏆 فوز X!";
      addOutcome("win", 15);
      renderXo();
      return;
    }
    if (res === "O") {
      state.xo.over = true;
      state.xo.status = state.xo.mode === "bot" ? "🤖 فوز البوت (O)" : "🏆 فوز O!";
      addOutcome(state.xo.mode === "bot" ? "loss" : "win", state.xo.mode === "bot" ? 0 : 15);
      renderXo();
      return;
    }
    if (res === "DRAW") {
      state.xo.over = true;
      state.xo.status = "🤝 تعادل!";
      addOutcome("draw", 5);
      renderXo();
      return;
    }

    if (state.xo.mode === "bot") {
      const botIdx = botPickXo();
      if (botIdx >= 0) {
        state.xo.board[botIdx] = "O";
        res = checkXoWinner(state.xo.board);
        if (res === "O") {
          state.xo.over = true;
          state.xo.status = "🤖 فوز البوت (O)";
          addOutcome("loss", 0);
          renderXo();
          return;
        }
        if (res === "DRAW") {
          state.xo.over = true;
          state.xo.status = "🤝 تعادل!";
          addOutcome("draw", 5);
          renderXo();
          return;
        }
      }
      state.xo.turn = "X";
      state.xo.status = "دورك (X) ضد البوت";
    } else {
      state.xo.turn = currentMark === "X" ? "O" : "X";
      state.xo.status = `دور اللاعب ${state.xo.turn}`;
    }
    renderXo();
  }

  function resetGuess() {
    state.guess.target = Math.floor(Math.random() * 100) + 1;
    state.guess.attempts = 0;
    state.guess.hint = "رقم جديد جاهز (من 1 إلى 100)";
    renderGuess();
  }

  function submitGuess(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num < 1 || num > 100) {
      state.guess.hint = "اكتب رقماً صحيحاً بين 1 و 100";
      renderGuess();
      return;
    }
    state.guess.attempts += 1;
    if (num === state.guess.target) {
      const pts = Math.max(10, 35 - state.guess.attempts * 3);
      state.guess.hint = `🎯 أصبت الرقم ${num} في ${state.guess.attempts} محاولات! (+${pts} نقطة)`;
      addOutcome("win", pts);
    } else if (num < state.guess.target) {
      state.guess.hint = `⬆️ الرقم السري أكبر من ${num} (محاولة #${state.guess.attempts})`;
    } else {
      state.guess.hint = `⬇️ الرقم السري أصغر من ${num} (محاولة #${state.guess.attempts})`;
    }
    renderGuess();
  }

  function playRps(choice) {
    const options = ["rock", "paper", "scissors"];
    const labels = { rock: "🪨 حجر", paper: "📄 ورقة", scissors: "✂️ مقص" };
    const bot = options[Math.floor(Math.random() * options.length)];
    if (choice === bot) {
      state.rps.lastResult = `تعادل: أنت ${labels[choice]} × البوت ${labels[bot]}`;
      addOutcome("draw", 3);
    } else if (
      (choice === "rock" && bot === "scissors") ||
      (choice === "paper" && bot === "rock") ||
      (choice === "scissors" && bot === "paper")
    ) {
      state.rps.lastResult = `🏆 فزت! أنت ${labels[choice]} × البوت ${labels[bot]} (+10 نقاط)`;
      addOutcome("win", 10);
    } else {
      state.rps.lastResult = `خسرت: أنت ${labels[choice]} × البوت ${labels[bot]}`;
      addOutcome("loss", 0);
    }
    renderRps();
  }

  function resetPool() {
    state.pool.cue = { x: 105, y: 78 };
    state.pool.shots = 0;
    state.pool.potted = 0;
    state.pool.balls = [
      { id: 1, x: 245, y: 78, active: true, color: "#f5c542" },
      { id: 2, x: 272, y: 63, active: true, color: "#ef4444" },
      { id: 3, x: 272, y: 93, active: true, color: "#38bdf8" }
    ];
    state.pool.status = "طاولة بلياردو مصغّرة جاهزة للضربة";
    renderPool();
  }

  function shootPool() {
    const angleDeg = Number(document.getElementById("cc-pool-angle")?.value ?? state.pool.angle) || 0;
    const power = Number(document.getElementById("cc-pool-power")?.value ?? state.pool.power) || 65;
    state.pool.angle = angleDeg;
    state.pool.power = power;
    state.pool.shots += 1;

    const rad = (angleDeg * Math.PI) / 180;
    const dist = (power / 100) * 230;
    let nx = Math.max(22, Math.min(338, state.pool.cue.x + Math.cos(rad) * dist));
    let ny = Math.max(22, Math.min(134, state.pool.cue.y + Math.sin(rad) * dist));
    state.pool.cue = { x: Math.round(nx), y: Math.round(ny) };

    let hitCount = 0;
    for (const b of state.pool.balls) {
      if (!b.active) continue;
      const d = Math.hypot(b.x - state.pool.cue.x, b.y - state.pool.cue.y);
      if (d <= 34 + (power / 100) * 18) {
        b.active = false;
        hitCount += 1;
        state.pool.potted += 1;
      }
    }

    if (hitCount > 0) {
      const pts = hitCount * 15;
      addOutcome("win", pts);
      state.pool.status = `🎱 إصابة موفقة! أسقطت ${hitCount} كرة (+${pts} نقطة)`;
    } else {
      state.pool.status = `ضربة #${state.pool.shots} بزاوية ${angleDeg}° وقوة ${power}% — جرّب زاوية أقرب للكرات`;
    }
    renderPool();
  }

  function renderStatsBar() {
    const el = document.getElementById("cc-minigames-stats");
    if (!el) return;
    el.textContent = `نقاطي: ${state.stats.points} | فوز: ${state.stats.wins} | تعادل: ${state.stats.draws} | خسارة: ${state.stats.losses}`;
  }

  function renderXo() {
    const statusEl = document.getElementById("cc-xo-status");
    const gridEl = document.getElementById("cc-xo-grid");
    if (statusEl) statusEl.textContent = state.xo.status;
    if (!gridEl) return;
    gridEl.innerHTML = "";
    state.xo.board.forEach((cell, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = cell || "·";
      btn.style.cssText = "height:44px;border-radius:8px;border:1px solid rgba(212,175,55,0.35);background:#171a21;color:#f5c542;font-weight:700;font-size:18px;cursor:pointer;";
      btn.addEventListener("click", () => playXo(idx));
      gridEl.appendChild(btn);
    });
  }

  function renderGuess() {
    const hintEl = document.getElementById("cc-guess-hint");
    if (hintEl) hintEl.textContent = state.guess.hint;
  }

  function renderRps() {
    const resEl = document.getElementById("cc-rps-result");
    if (resEl) resEl.textContent = state.rps.lastResult;
  }

  function renderPool() {
    const statusEl = document.getElementById("cc-pool-status");
    const boardEl = document.getElementById("cc-pool-board");
    if (statusEl) statusEl.textContent = state.pool.status;
    if (!boardEl) return;

    const ballsHtml = state.pool.balls
      .filter((b) => b.active)
      .map((b) => `<circle cx="${b.x}" cy="${b.y}" r="8" fill="${b.color}" stroke="#111" stroke-width="1.5" />`)
      .join("");

    const rad = (state.pool.angle * Math.PI) / 180;
    const ax = Math.max(16, Math.min(344, state.pool.cue.x + Math.cos(rad) * 32));
    const ay = Math.max(16, Math.min(140, state.pool.cue.y + Math.sin(rad) * 32));

    boardEl.innerHTML = `
      <svg viewBox="0 0 360 156" style="width:100%;max-width:360px;height:156px;border-radius:10px;background:#0e3b2e;border:2px solid #8b5a2b;display:block;margin:0 auto;">
        <line x1="${state.pool.cue.x}" y1="${state.pool.cue.y}" x2="${ax}" y2="${ay}" stroke="#f5c542" stroke-width="2" stroke-dasharray="3 2" />
        ${ballsHtml}
        <circle cx="${state.pool.cue.x}" cy="${state.pool.cue.y}" r="8" fill="#ffffff" stroke="#111" stroke-width="1.5" />
      </svg>
    `;
  }

  function ensurePanel() {
    if (document.getElementById("cc-minigames-panel")) return;
    const hub = document.getElementById("games-hub-modal");
    const host = hub ? (hub.querySelector(".modal-content, .modal-body, .card") || hub) : document.body;

    const panel = document.createElement("div");
    panel.id = "cc-minigames-panel";
    panel.style.cssText = "margin-top:12px;padding:12px;border-radius:12px;background:#11141a;border:1px solid rgba(212,175,55,0.3);color:#e5e7eb;font-size:13px;";
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <strong style="color:#f5c542;">🎮 ألعاب الشات السريعة (XO • أرقام • حجر ورقة مقص • بلياردو)</strong>
        <span id="cc-minigames-stats" style="color:#d4af37;font-size:12px;"></span>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
        <div style="padding:10px;border-radius:10px;background:#181c24;border:1px solid rgba(255,255,255,0.06);">
          <div style="font-weight:700;color:#f5c542;margin-bottom:6px;">إكس أو (XO)</div>
          <div id="cc-xo-status" style="margin-bottom:6px;font-size:12px;color:#cbd5e1;"></div>
          <div id="cc-xo-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;"></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="cc-xo-bot" style="padding:4px 8px;border-radius:6px;border:none;background:#d4af37;color:#111;font-weight:700;cursor:pointer;">ضد البوت</button>
            <button type="button" id="cc-xo-2p" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(212,175,55,0.4);background:transparent;color:#f5c542;cursor:pointer;">لاعبان</button>
            <button type="button" id="cc-xo-reset" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:transparent;color:#e5e7eb;cursor:pointer;">إعادة</button>
          </div>
        </div>

        <div style="padding:10px;border-radius:10px;background:#181c24;border:1px solid rgba(255,255,255,0.06);">
          <div style="font-weight:700;color:#f5c542;margin-bottom:6px;">تخمين الرقم (1–100)</div>
          <div id="cc-guess-hint" style="margin-bottom:8px;font-size:12px;color:#cbd5e1;"></div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <input type="number" id="cc-guess-input" min="1" max="100" placeholder="رقمك..." style="width:85px;padding:5px 8px;border-radius:6px;border:1px solid rgba(212,175,55,0.35);background:#0f1217;color:#fff;" />
            <button type="button" id="cc-guess-btn" style="padding:5px 10px;border-radius:6px;border:none;background:#d4af37;color:#111;font-weight:700;cursor:pointer;">تخمين</button>
            <button type="button" id="cc-guess-reset" style="padding:5px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:transparent;color:#e5e7eb;cursor:pointer;">جديد</button>
          </div>
          <div style="font-weight:700;color:#f5c542;margin-bottom:6px;">حجر • ورقة • مقص</div>
          <div style="display:flex;gap:6px;margin-bottom:6px;">
            <button type="button" data-rps="rock" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(212,175,55,0.35);background:#11141a;color:#fff;cursor:pointer;">🪨 حجر</button>
            <button type="button" data-rps="paper" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(212,175,55,0.35);background:#11141a;color:#fff;cursor:pointer;">📄 ورقة</button>
            <button type="button" data-rps="scissors" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(212,175,55,0.35);background:#11141a;color:#fff;cursor:pointer;">✂️ مقص</button>
          </div>
          <div id="cc-rps-result" style="font-size:12px;color:#cbd5e1;"></div>
        </div>

        <div style="padding:10px;border-radius:10px;background:#181c24;border:1px solid rgba(255,255,255,0.06);">
          <div style="font-weight:700;color:#f5c542;margin-bottom:6px;">بلياردو مصغّر</div>
          <div id="cc-pool-board" style="margin-bottom:8px;"></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px;font-size:12px;">
            <label>الزاوية: <input id="cc-pool-angle" type="number" min="-180" max="180" value="0" style="width:62px;padding:3px 6px;border-radius:5px;border:1px solid rgba(212,175,55,0.35);background:#0f1217;color:#fff;" /></label>
            <label>القوة: <input id="cc-pool-power" type="number" min="10" max="100" value="65" style="width:58px;padding:3px 6px;border-radius:5px;border:1px solid rgba(212,175,55,0.35);background:#0f1217;color:#fff;" /></label>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <button type="button" id="cc-pool-shoot" style="padding:4px 10px;border-radius:6px;border:none;background:#d4af37;color:#111;font-weight:700;cursor:pointer;">ضربة 🎱</button>
            <button type="button" id="cc-pool-reset" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:transparent;color:#e5e7eb;cursor:pointer;">إعادة الطاولة</button>
            <button type="button" id="cc-share-score" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(212,175,55,0.4);background:transparent;color:#f5c542;cursor:pointer;">إرسال نتيجتي للشات</button>
          </div>
          <div id="cc-pool-status" style="font-size:12px;color:#cbd5e1;"></div>
        </div>
      </div>
    `;

    host.appendChild(panel);

    document.getElementById("cc-xo-bot")?.addEventListener("click", () => resetXo("bot"));
    document.getElementById("cc-xo-2p")?.addEventListener("click", () => resetXo("2p"));
    document.getElementById("cc-xo-reset")?.addEventListener("click", () => resetXo());
    document.getElementById("cc-guess-btn")?.addEventListener("click", () => {
      const inp = document.getElementById("cc-guess-input");
      submitGuess(inp ? inp.value : "");
    });
    document.getElementById("cc-guess-reset")?.addEventListener("click", resetGuess);
    panel.querySelectorAll("[data-rps]").forEach((btn) => {
      btn.addEventListener("click", () => playRps(btn.getAttribute("data-rps")));
    });
    document.getElementById("cc-pool-shoot")?.addEventListener("click", shootPool);
    document.getElementById("cc-pool-reset")?.addEventListener("click", resetPool);
    document.getElementById("cc-share-score")?.addEventListener("click", () => {
      postToChatInput(`🎮 نقاطي في ألعاب الشات: ${state.stats.points} نقطة (فوز: ${state.stats.wins})`);
    });

    renderStatsBar();
    renderXo();
    renderGuess();
    renderRps();
    renderPool();
  }

  loadStats();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensurePanel, { once: true });
  } else {
    ensurePanel();
  }

  window.ChatMiniGamesGuard = {
    version: "1.0.0",
    ensurePanel,
    resetXo,
    resetGuess,
    playRps,
    shootPool,
    resetPool,
    getStats: () => ({ ...state.stats })
  };
})();
