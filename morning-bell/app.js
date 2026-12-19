(() => {
  const STORE_KEY = "morning-bell-v1";
  const ICONS = [
    "🔍","🤝","⭐","🦁","💛","🧭","🌱","🎨","🚀","🌈",
    "🦉","🧩","☀️","🎯","🦋","📚","🎵","🌿","💡","🏆",
    "🎒","🪁","🌊","🔥","🌻","🐝","🧭","🎈","🍀","✨"
  ];

  const $ = (id) => document.getElementById(id);
  const cabinet = document.querySelector(".cabinet");
  const marqueeText = $("marqueeText");
  const todayDate = $("todayDate");
  const progressPill = $("progressPill");
  const previewToggle = $("previewToggle");
  const soundBtn = $("soundBtn");
  const resetBtn = $("resetBtn");
  const pullBtn = $("pullBtn");
  const pullBtnLabel = $("pullBtnLabel");
  const leverBtn = $("leverBtn");
  const lockNote = $("lockNote");
  const resultEmpty = $("resultEmpty");
  const resultCards = $("resultCards");
  const themeIcon = $("themeIcon");
  const themeStatus = $("themeStatus");
  const themeTitle = $("themeTitle");
  const morningText = $("morningText");
  const afterText = $("afterText");
  const historyList = $("historyList");

  const reels = [0, 1, 2].map((i) => ({
    el: $("reel" + i),
    strip: $("reel" + i).querySelector(".reel__strip"),
  }));

  let soundOn = true;
  let spinning = false;
  let audioCtx = null;

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function iconFor(idx) {
    return ICONS[idx % ICONS.length];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { used: [], history: [], lastDate: null, todayIndex: null };
  }

  function saveState(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch {}
  }

  function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, dur, type = "triangle", gainVal = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  function playBellChime() {
    playTone(880, 0.45, "sine", 0.09, 0);
    playTone(1318.5, 0.55, "sine", 0.07, 0.09);
    playTone(1760, 0.65, "sine", 0.05, 0.18);
  }

  function renderReelCell(icon, label) {
    return '<div class="reel__cell"><div class="reel__icon">' + icon + '</div><div class="reel__label">' + label + '</div></div>';
  }

  function setReelsStatic(phraseIdx) {
    const item = PHRASES[phraseIdx];
    const icon = iconFor(phraseIdx);
    const labels = [item.theme, "Morning", "After School"];
    const icons = [icon, "☀️", "🌇"];
    reels.forEach((r, i) => {
      r.el.classList.add("is-locked");
      r.strip.style.transition = "none";
      r.strip.style.transform = "translateY(0)";
      r.strip.innerHTML = renderReelCell(icons[i], labels[i]);
    });
  }

  function setReelsIdle() {
    const idle = [
      { icon: "🔔", label: "Morning" },
      { icon: "🎒", label: "Ready" },
      { icon: "🌟", label: "Bell" },
    ];
    reels.forEach((r, i) => {
      r.el.classList.remove("is-locked");
      r.strip.style.transition = "none";
      r.strip.style.transform = "translateY(0)";
      r.strip.innerHTML = renderReelCell(idle[i].icon, idle[i].label);
    });
  }

  function showResult(idx, isPreview, dateLabel) {
    const item = PHRASES[idx];
    resultEmpty.classList.add("hidden");
    resultCards.classList.remove("hidden");
    themeIcon.textContent = iconFor(idx);
    themeTitle.textContent = item.theme;
    themeStatus.textContent = isPreview
      ? "Preview Pick (Today's Lock Unchanged)"
      : dateLabel ? "Pick from " + dateLabel : "Today's Locked Theme";
    morningText.textContent = item.morning;
    afterText.textContent = item.after;
  }

  function updateUI() {
    const st = loadState();
    const today = todayKey();
    todayDate.textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    progressPill.textContent = st.used.length + " of " + PHRASES.length + " used";

    const lockedToday = st.lastDate === today && st.todayIndex !== null;
    const isPreview = previewToggle.checked;

    if (lockedToday && !isPreview) {
      pullBtn.disabled = true;
      pullBtnLabel.textContent = "Today's Bell Has Rung";
      marqueeText.textContent = "TODAY'S PICK IS LOCKED IN";
      lockNote.textContent = "Come back tomorrow for a fresh pair, or switch on Preview mode to explore.";
    } else {
      pullBtn.disabled = spinning;
      pullBtnLabel.textContent = isPreview ? "Pull Preview Reels" : "Pull the Morning Bell";
      marqueeText.textContent = isPreview ? "PREVIEW MODE · EXPLORE ALL 50 PAIRS" : "PULL FOR TODAY'S SEND-OFF";
      lockNote.textContent = isPreview
        ? "Preview mode lets you spin freely without changing today's pick."
        : "One locked pick per day keeps the same idea alive from breakfast to dinner.";
    }

    // History chips
    if (!st.history.length) {
      historyList.innerHTML = '<p class="history-empty">Your recent daily themes will appear here.</p>';
    } else {
      historyList.innerHTML = st.history.slice(0, 10).map((h) => {
        const p = PHRASES[h.index];
        return '<button type="button" class="history-chip" data-idx="' + h.index + '" data-date="' + h.date + '">' + iconFor(h.index) + ' ' + p.theme + ' · ' + h.date + '</button>';
      }).join("");
    }
  }

  function pickNextIndex(st, isPreview) {
    if (isPreview) {
      return Math.floor(Math.random() * PHRASES.length);
    }
    let pool = [];
    for (let i = 0; i < PHRASES.length; i++) {
      if (!st.used.includes(i)) pool.push(i);
    }
    if (pool.length === 0) {
      st.used = [];
      pool = PHRASES.map((_, i) => i);
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function spinReels() {
    if (spinning) return;
    const st = loadState();
    const today = todayKey();
    const isPreview = previewToggle.checked;
    if (st.lastDate === today && st.todayIndex !== null && !isPreview) return;

    spinning = true;
    cabinet.classList.add("is-spinning");
    leverBtn.classList.add("is-pulled");
    setTimeout(() => leverBtn.classList.remove("is-pulled"), 320);

    const targetIdx = pickNextIndex(st, isPreview);
    const targetPhrase = PHRASES[targetIdx];
    const targetIcon = iconFor(targetIdx);
    const finalCells = [
      { icon: targetIcon, label: targetPhrase.theme },
      { icon: "☀️", label: "Morning" },
      { icon: "🌇", label: "After School" },
    ];

    marqueeText.textContent = "SPINNING THE REELS...";
    pullBtn.disabled = true;

    const cellH = reels[0].el.clientHeight || 156;
    const durations = [950, 1450, 1950];
    const steps = [12, 16, 20];

    reels.forEach((r, rIdx) => {
      r.el.classList.remove("is-locked");
      const items = [];
      for (let k = 0; k < steps[rIdx]; k++) {
        const randP = Math.floor(Math.random() * PHRASES.length);
        items.push(renderReelCell(iconFor(randP), PHRASES[randP].theme));
      }
      items.push(renderReelCell(finalCells[rIdx].icon, finalCells[rIdx].label));
      r.strip.style.transition = "none";
      r.strip.style.transform = "translateY(0px)";
      r.strip.innerHTML = items.join("");

      // Force reflow then animate down to final item
      void r.strip.offsetHeight;
      r.strip.style.transition = "transform " + durations[rIdx] + "ms cubic-bezier(0.14, 0.85, 0.22, 1)";
      r.strip.style.transform = "translateY(-" + (steps[rIdx] * cellH) + "px)";

      setTimeout(() => {
        r.el.classList.add("is-locked");
        playTone(440 + rIdx * 140, 0.14, "triangle", 0.09);
      }, durations[rIdx]);
    });

    setTimeout(() => {
      spinning = false;
      cabinet.classList.remove("is-spinning");
      playBellChime();
      if (!isPreview) {
        st.lastDate = today;
        st.todayIndex = targetIdx;
        if (!st.used.includes(targetIdx)) st.used.push(targetIdx);
        st.history.unshift({ date: today, index: targetIdx });
        st.history = st.history.slice(0, 30);
        saveState(st);
      }
      showResult(targetIdx, isPreview);
      updateUI();
    }, durations[2] + 80);
  }

  pullBtn.addEventListener("click", spinReels);
  leverBtn.addEventListener("click", spinReels);
  previewToggle.addEventListener("change", updateUI);

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.textContent = soundOn ? "🔊 Sound on" : "🔇 Sound off";
  });

  resetBtn.addEventListener("click", () => {
    saveState({ used: [], history: [], lastDate: null, todayIndex: null });
    resultCards.classList.add("hidden");
    resultEmpty.classList.remove("hidden");
    setReelsIdle();
    updateUI();
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const which = btn.dataset.copy;
      const text = which === "morning" ? morningText.textContent : afterText.textContent;
      if (!text) return;
      navigator.clipboard?.writeText(text).catch(() => {});
      const prev = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = prev; }, 1200);
    });
  });

  historyList.addEventListener("click", (e) => {
    const chip = e.target.closest(".history-chip");
    if (!chip) return;
    const idx = Number(chip.dataset.idx);
    setReelsStatic(idx);
    showResult(idx, false, chip.dataset.date);
  });

  // Boot
  const st = loadState();
  if (st.lastDate === todayKey() && st.todayIndex !== null) {
    setReelsStatic(st.todayIndex);
    showResult(st.todayIndex, false);
  } else {
    setReelsIdle();
  }
  updateUI();
})();
