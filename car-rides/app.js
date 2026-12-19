(() => {
  const $ = (id) => document.getElementById(id);
  const lcdFreq = $("lcdFreq");
  const lcdName = $("lcdName");
  const lcdTag = $("lcdTag");
  const lcdCount = $("lcdCount");
  const dialNeedle = $("dialNeedle");
  const promptCard = $("promptCard");
  const promptType = $("promptType");
  const promptStation = $("promptStation");
  const promptText = $("promptText");
  const presetsGrid = $("presetsGrid");
  const soundBtn = $("soundBtn");
  const shuffleAllBtn = $("shuffleAllBtn");
  const tuneBtn = $("tuneBtn");
  const nextOnStationBtn = $("nextOnStationBtn");
  const timerReadout = $("timerReadout");
  const timerStartBtn = $("timerStartBtn");
  const timerResetBtn = $("timerResetBtn");
  const scoreResetBtn = $("scoreResetBtn");
  const scoreAEl = $("scoreA");
  const scoreBEl = $("scoreB");

  let stations = [];
  let prompts = [];
  let currentStationIdx = 0;
  let seenByStation = {};
  let soundOn = true;
  let audioCtx = null;

  // Timer & score state
  let timerBase = 30;
  let timerLeft = 30;
  let timerId = null;
  let scores = { a: 0, b: 0 };

  function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTuneSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    // Brief radio static burst + warm lock chime
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * 0.08;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start();

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.07);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    g.gain.setValueAtTime(0.06, ctx.currentTime + 0.07);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(ctx.currentTime + 0.07);
    osc.stop(ctx.currentTime + 0.25);
  }

  function playTimerDone() {
    const ctx = ensureAudio();
    if (!ctx) return;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.11);
      g.gain.setValueAtTime(0.09, ctx.currentTime + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.11 + 0.28);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.11);
      osc.stop(ctx.currentTime + i * 0.11 + 0.3);
    });
  }

  function renderPresets() {
    presetsGrid.innerHTML = stations.map((st, idx) =>
      '<button type="button" class="preset-card' + (idx === currentStationIdx ? ' is-active' : '') + '" data-idx="' + idx + '">' +
        '<div class="preset-top"><span class="preset-emoji">' + st.emoji + '</span><span class="preset-freq">' + st.freq + '</span></div>' +
        '<div class="preset-name">' + st.name + '</div>' +
        '<div class="preset-tag">' + st.tagline + '</div>' +
      '</button>'
    ).join("");
  }

  function pickPromptForStation(stName) {
    const pool = prompts.filter((p) => p.area === stName);
    if (!pool.length) return { area: stName, type: "game", text: "Ready to play!" };
    const seen = seenByStation[stName] || [];
    let unseen = pool.filter((_, i) => !seen.includes(i));
    if (!unseen.length) {
      seenByStation[stName] = [];
      unseen = pool;
    }
    const chosen = unseen[Math.floor(Math.random() * unseen.length)];
    const origIdx = pool.indexOf(chosen);
    seenByStation[stName] = [...(seenByStation[stName] || []), origIdx];
    return chosen;
  }

  function tuneTo(idx, withSound = true) {
    currentStationIdx = idx;
    const st = stations[idx];
    const prompt = pickPromptForStation(st.name);

    const freqNum = parseFloat(st.freq);
    const pct = Math.max(4, Math.min(95, ((freqNum - 88) / 20) * 100));
    dialNeedle.style.left = pct + "%";

    lcdFreq.innerHTML = st.freq + " <small>MHz</small>";
    lcdName.textContent = st.name;
    lcdTag.textContent = st.tagline;

    promptCard.classList.add("is-tuning");
    if (withSound) playTuneSound();

    setTimeout(() => {
      promptType.textContent = prompt.type.toUpperCase();
      promptStation.textContent = st.emoji + " " + st.name;
      promptText.textContent = prompt.text;
      promptCard.classList.remove("is-tuning");
    }, 110);

    renderPresets();
  }

  function tuneRandom() {
    let next = Math.floor(Math.random() * stations.length);
    if (stations.length > 1 && next === currentStationIdx) {
      next = (next + 1) % stations.length;
    }
    tuneTo(next, true);
  }

  // Timer controls
  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    timerStartBtn.textContent = "Start";
  }
  function startTimer() {
    if (timerId) { stopTimer(); return; }
    if (timerLeft <= 0) timerLeft = timerBase;
    timerStartBtn.textContent = "Pause";
    timerId = setInterval(() => {
      timerLeft -= 1;
      timerReadout.textContent = fmtTime(Math.max(0, timerLeft));
      if (timerLeft <= 0) {
        stopTimer();
        playTimerDone();
      }
    }, 1000);
  }

  document.querySelectorAll("[data-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopTimer();
      timerBase = Number(btn.dataset.sec);
      timerLeft = timerBase;
      timerReadout.textContent = fmtTime(timerLeft);
    });
  });
  timerStartBtn.addEventListener("click", startTimer);
  timerResetBtn.addEventListener("click", () => {
    stopTimer();
    timerLeft = timerBase;
    timerReadout.textContent = fmtTime(timerLeft);
  });

  // Scoreboard controls
  document.querySelectorAll(".step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const team = btn.dataset.team;
      const delta = Number(btn.dataset.delta);
      scores[team] = Math.max(0, scores[team] + delta);
      scoreAEl.textContent = String(scores.a);
      scoreBEl.textContent = String(scores.b);
    });
  });
  scoreResetBtn.addEventListener("click", () => {
    scores = { a: 0, b: 0 };
    scoreAEl.textContent = "0";
    scoreBEl.textContent = "0";
  });

  presetsGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".preset-card");
    if (!card) return;
    tuneTo(Number(card.dataset.idx), true);
  });

  tuneBtn.addEventListener("click", tuneRandom);
  shuffleAllBtn.addEventListener("click", tuneRandom);
  nextOnStationBtn.addEventListener("click", () => tuneTo(currentStationIdx, true));
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.textContent = soundOn ? "🔊 Static On" : "🔇 Static Off";
  });

  // Load prompts.json
  fetch("./prompts.json")
    .then((r) => r.json())
    .then((data) => {
      stations = data.stations;
      prompts = data.prompts;
      lcdCount.textContent = prompts.length + " Prompts Ready";
      tuneTo(0, false);
    });
})();
