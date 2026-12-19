(() => {
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const WEEK_KEY = "dinner-deal-week-v1";
  const $ = (id) => document.getElementById(id);

  const deckCountEl = $("deckCount");
  const cuisineRow = $("cuisineRow");
  const cardsTable = $("cardsTable");
  const chosenBanner = $("chosenBanner");
  const chosenEmoji = $("chosenEmoji");
  const chosenTitle = $("chosenTitle");
  const chosenIngredients = $("chosenIngredients");
  const weekGrid = $("weekGrid");
  const pantryTags = $("pantryTags");

  let allMeals = [];
  let flags = { quick: false, lunchbox: false, veg: false, kidFriendly: false };
  let activeCuisine = "All";

  // 3 dealt cards: { meal, flipped, locked }
  let hand = [null, null, null];
  let weekPlan = {}; // { "Monday-lunch": { id, locked }, "Monday-dinner": { id, locked } }

  function filteredPool(extraFlag) {
    return allMeals.filter((m) => {
      if (activeCuisine !== "All" && m.cuisine !== activeCuisine) return false;
      if (flags.quick && !m.quick) return false;
      if (flags.lunchbox && !m.lunchbox) return false;
      if (flags.veg && !m.veg) return false;
      if (flags.kidFriendly && !m.kidFriendly) return false;
      if (extraFlag && !m[extraFlag]) return false;
      return true;
    });
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderCuisines() {
    const cuisines = ["All", ...new Set(allMeals.map((m) => m.cuisine))];
    cuisineRow.innerHTML = cuisines.map((c) =>
      '<button type="button" class="cchip' + (c === activeCuisine ? ' is-on' : '') + '" data-cuisine="' + c + '">' + c + '</button>'
    ).join("");
  }

  function updateDeckCount() {
    const pool = filteredPool();
    deckCountEl.textContent = pool.length + " card" + (pool.length === 1 ? "" : "s") + " in deck";
  }

  function dealHand(keepLocked = false) {
    const pool = filteredPool();
    const source = pool.length >= 3 ? pool : allMeals;
    const lockedIds = new Set(keepLocked ? hand.filter((h) => h && h.locked).map((h) => h.meal.id) : []);
    const candidates = shuffle(source.filter((m) => !lockedIds.has(m.id)));
    let cIdx = 0;

    hand = [0, 1, 2].map((i) => {
      if (keepLocked && hand[i] && hand[i].locked) return hand[i];
      const meal = candidates[cIdx++] || source[i % source.length];
      return { meal, flipped: false, locked: false };
    });
    chosenBanner.classList.add("hidden");
    renderHand();
  }

  function renderHand() {
    cardsTable.innerHTML = hand.map((slot, i) => {
      if (!slot) return "";
      const m = slot.meal;
      const tags = [
        m.quick ? "⚡ " + m.mins + "m" : "🕒 " + m.mins + "m",
        m.lunchbox ? "🍱 Lunchbox" : null,
        m.veg ? "🌱 Veg" : null,
        m.kidFriendly ? "⭐ Kid fave" : null,
      ].filter(Boolean);

      return (
        '<div class="card-slot' + (slot.flipped ? ' is-flipped' : '') + (slot.locked ? ' is-locked' : '') + '" data-slot="' + i + '">' +
          '<div class="card-inner">' +
            '<div class="card-face card-back">' +
              '<div class="card-back__crest">🍽️</div>' +
              '<span class="card-back__num">Card #' + (i + 1) + '</span>' +
              '<h3>Tap to Flip</h3>' +
              '<p>Reveal the mystery meal</p>' +
            '</div>' +
            '<div class="card-face card-front">' +
              '<div class="card-front__top">' +
                '<span class="cuisine-badge">' + m.cuisine + '</span>' +
                '<span class="time-badge">' + m.mins + ' min</span>' +
              '</div>' +
              '<div class="card-emoji">' + m.emoji + '</div>' +
              '<h3 class="card-title">' + m.name + '</h3>' +
              '<p class="card-blurb">' + m.blurb + '</p>' +
              '<div class="card-tags">' + tags.map((t) => '<span class="mini-tag">' + t + '</span>').join("") + '</div>' +
              '<div class="card-actions">' +
                '<button type="button" class="pick-btn" data-action="pick" data-slot="' + i + '">Cook This!</button>' +
                '<button type="button" class="lock-btn" data-action="lock" data-slot="' + i + '">' + (slot.locked ? '🔒 Kept' : '🔓 Keep') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function showChosen(meal) {
    chosenEmoji.textContent = meal.emoji;
    chosenTitle.textContent = meal.name + " (" + meal.mins + " min)";
    chosenIngredients.textContent = "Key ingredients: " + meal.ingredients;
    chosenBanner.classList.remove("hidden");
  }

  // Week Plan Logic
  function loadWeek() {
    try {
      const raw = localStorage.getItem(WEEK_KEY);
      if (raw) weekPlan = JSON.parse(raw);
    } catch {}
  }
  function saveWeek() {
    try { localStorage.setItem(WEEK_KEY, JSON.stringify(weekPlan)); } catch {}
  }

  function dealWholeWeek() {
    const lunchPool = shuffle(filteredPool("lunchbox").length ? filteredPool("lunchbox") : filteredPool().length ? filteredPool() : allMeals);
    const dinnerPool = shuffle(filteredPool().length ? filteredPool() : allMeals);
    let li = 0, di = 0;

    DAYS.forEach((day) => {
      const lk = day + "-lunch";
      const dk = day + "-dinner";
      if (!weekPlan[lk] || !weekPlan[lk].locked) {
        const m = lunchPool[li++ % lunchPool.length];
        weekPlan[lk] = { id: m.id, locked: false };
      }
      if (!weekPlan[dk] || !weekPlan[dk].locked) {
        const m = dinnerPool[di++ % dinnerPool.length];
        weekPlan[dk] = { id: m.id, locked: false };
      }
    });
    saveWeek();
    renderWeek();
  }

  function mealById(id) {
    return allMeals.find((m) => m.id === id) || allMeals[0];
  }

  function renderWeek() {
    const pantry = new Set();
    weekGrid.innerHTML = DAYS.map((day) => {
      const slots = ["lunch", "dinner"].map((kind) => {
        const key = day + "-" + kind;
        const entry = weekPlan[key] || { id: allMeals[0].id, locked: false };
        const m = mealById(entry.id);
        m.ingredients.split(",").forEach((ing) => pantry.add(ing.trim()));
        return (
          '<div class="slot-row' + (entry.locked ? ' is-locked' : '') + '">' +
            '<div class="slot-head">' +
              '<span class="slot-label">' + (kind === "lunch" ? "🍱 Lunch" : "🍽️ Dinner") + '</span>' +
              '<div class="slot-btns">' +
                '<button type="button" class="slot-btn" data-wact="lock" data-key="' + key + '">' + (entry.locked ? "🔒" : "🔓") + '</button>' +
                '<button type="button" class="slot-btn" data-wact="redeal" data-key="' + key + '" data-kind="' + kind + '">🔄</button>' +
              '</div>' +
            '</div>' +
            '<div class="slot-meal">' + m.emoji + ' ' + m.name + '</div>' +
            '<div class="slot-meta">' + m.cuisine + ' · ' + m.mins + ' min</div>' +
          '</div>'
        );
      }).join("");
      return '<article class="day-card"><h3 class="day-card__title">' + day + '</h3>' + slots + '</article>';
    }).join("");

    pantryTags.innerHTML = [...pantry].sort().slice(0, 36).map((i) => '<span class="pantry-pill">' + i + '</span>').join("");
  }

  // Event listeners
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const which = btn.dataset.tab;
      $("viewDeal").classList.toggle("hidden", which !== "deal");
      $("viewWeek").classList.toggle("hidden", which !== "week");
    });
  });

  document.querySelectorAll(".fchip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const flag = btn.dataset.flag;
      flags[flag] = !flags[flag];
      btn.classList.toggle("is-on", flags[flag]);
      updateDeckCount();
    });
  });

  cuisineRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".cchip");
    if (!btn) return;
    activeCuisine = btn.dataset.cuisine;
    renderCuisines();
    updateDeckCount();
  });

  cardsTable.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      e.stopPropagation();
      const idx = Number(actionBtn.dataset.slot);
      if (actionBtn.dataset.action === "pick") {
        hand[idx].locked = true;
        renderHand();
        showChosen(hand[idx].meal);
      } else if (actionBtn.dataset.action === "lock") {
        hand[idx].locked = !hand[idx].locked;
        renderHand();
      }
      return;
    }
    const slotEl = e.target.closest(".card-slot");
    if (!slotEl) return;
    const idx = Number(slotEl.dataset.slot);
    if (!hand[idx].flipped) {
      hand[idx].flipped = true;
      slotEl.classList.add("is-flipped");
    }
  });

  $("dealBtn").addEventListener("click", () => dealHand(false));
  $("redealUnlockedBtn").addEventListener("click", () => dealHand(true));
  $("flipAllBtn").addEventListener("click", () => {
    hand.forEach((h) => { if (h) h.flipped = true; });
    renderHand();
  });
  $("copyTonightBtn").addEventListener("click", () => {
    const txt = chosenTitle.textContent + " | " + chosenIngredients.textContent;
    navigator.clipboard?.writeText(txt).catch(() => {});
    $("copyTonightBtn").textContent = "Copied!";
    setTimeout(() => { $("copyTonightBtn").textContent = "Copy"; }, 1200);
  });

  $("dealWeekBtn").addEventListener("click", dealWholeWeek);
  $("clearLocksBtn").addEventListener("click", () => {
    Object.values(weekPlan).forEach((v) => { v.locked = false; });
    saveWeek();
    renderWeek();
  });
  $("copyWeekBtn").addEventListener("click", () => {
    const lines = DAYS.map((d) => {
      const l = mealById(weekPlan[d + "-lunch"]?.id);
      const dn = mealById(weekPlan[d + "-dinner"]?.id);
      return d + ": Lunch - " + l.name + " | Dinner - " + dn.name;
    });
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
    $("copyWeekBtn").textContent = "Copied!";
    setTimeout(() => { $("copyWeekBtn").textContent = "📋 Copy Week Plan"; }, 1200);
  });

  weekGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-wact]");
    if (!btn) return;
    const key = btn.dataset.key;
    if (btn.dataset.wact === "lock") {
      weekPlan[key].locked = !weekPlan[key].locked;
    } else if (btn.dataset.wact === "redeal") {
      const pool = btn.dataset.kind === "lunch" && filteredPool("lunchbox").length ? filteredPool("lunchbox") : filteredPool().length ? filteredPool() : allMeals;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      weekPlan[key] = { id: pick.id, locked: false };
    }
    saveWeek();
    renderWeek();
  });

  // Boot
  fetch("./meals.json")
    .then((r) => r.json())
    .then((data) => {
      allMeals = data;
      renderCuisines();
      updateDeckCount();
      dealHand(false);
      // Flip the first card automatically? Better: flip all 3 after initial load or leave face-down?
      // Leave face-down for mystery! Wait: on initial load, users love seeing the crisp mystery deck ready to flip.
      loadWeek();
      if (!Object.keys(weekPlan).length) dealWholeWeek();
      else renderWeek();
    });
})();
