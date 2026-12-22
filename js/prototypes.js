/* Working prototypes. Each one is a function (root) => ({ set(state) }).
   set() lets a case study move the prototype to the moment being discussed. */
(function () {
  const zoom = z => { const n = String(z || "").split(/[ ,]+/).map(Number); return n.length === 3 && n.every(isFinite) ? n : [50, 50, 1]; };

  // Habit Land, rebuilt from the My habits and Challenges screens.
  function habits(root) {
    const others = [["Marc Fischer", 600], ["Leila Niazi", 550], ["Aidin Mansoori", 490], ["Maryam Azizi", 350], ["Natalie Sam", 300]];
    let tab = "habits", done = 3, pts = 440, timer = 0, left = 0;
    root.innerHTML = `<div class="hl"><p class="hl-t"></p><div class="hl-main"></div>
      <div class="hl-nav"><button type="button" data-tab="habits">My habits</button><button type="button" data-tab="challenges">Challenges</button></div></div>`;
    const q = s => root.querySelector(s);
    const label = () => timer ? `${String(left).padStart(2, "0")}:00` : "Start (25m)";
    const ring = (n, of) => `<svg class="ring" viewBox="0 0 48 48" role="img" aria-label="${n} of ${of} done"><circle cx="24" cy="24" r="19"/><circle class="v" cx="24" cy="24" r="19" pathLength="100" stroke-dasharray="${100 * n / of} 100"/><text x="24" y="29" text-anchor="middle">${n}/${of}</text></svg>`;
    function draw() {
      const full = done >= 4;
      q(".hl-t").textContent = tab === "habits" ? "My habits" : "Challenges";
      root.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === tab));
      if (tab === "habits") q(".hl-main").innerHTML = `<div class="days" aria-hidden="true">${["Fri", "Sat", "Sun", "Mon", "Tue"].map((d, i) => `<span class="${i ? "" : "on"}">${d}<b>${27 + i}</b></span>`).join("")}</div>
        <div class="card"><div><b>Learning English</b><em>${full ? 36 : 35} days</em></div>${ring(done, 4)}<button type="button" class="go-b" ${full ? "disabled" : ""}>${full ? "Done" : label()}</button></div>
        <div class="card"><div><b>Reading Book</b><em>48 days</em></div>${ring(6, 6)}<button type="button" class="go-b" disabled>Done</button></div>`;
      else {
        const rows = [...others, ["You", pts]].sort((x, y) => y[1] - x[1]);
        q(".hl-main").innerHTML = `<div class="card tall"><div><b>Learning Watercolor</b><em>35 days</em></div><button type="button" class="go-b">${label()}</button>
          <ol>${rows.map((r, i) => `<li class="${r[0] === "You" ? "you" : ""}"><i>${i + 1}</i>${r[0]}<b>${r[1]}pt</b></li>`).join("")}</ol></div>
          <p class="hl-say" aria-live="polite">${rows[0][0] === "You" ? "First place!" : "+60 points for each session"}</p>`;
      }
    }
    const stop = () => { clearInterval(timer); timer = 0; };
    root.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tab) { stop(); tab = b.dataset.tab; draw(); q(`[data-tab=${tab}]`).focus({ preventScroll: true }); return; }
      if (timer) return;
      left = 25;
      timer = setInterval(() => {
        if (!root.isConnected) return stop();
        if (--left > 0) { const g = q(".go-b"); g.textContent = label(); return; }
        stop(); if (tab === "habits") done++; else pts += 60; draw();
      }, 60);
      q(".go-b").textContent = label();
    });
    draw();
    return { set(s) { stop(); tab = s.tab; if (s.done != null) done = s.done; if (s.pts != null) pts = s.pts; draw(); } };
  }

  // Detris: falling German words on a 10 by 15 grid.
  function detris(root) {
    const COLS = 10, ROWS = 15, WORDS = ["HAUS", "BROT", "HUND", "TEE", "KATZE", "APFEL", "MILCH", "BUCH", "TISCH", "EI", "ZUG", "BAUM"];
    const START = ["..........", "..........", "..........", "..........", "..........", "..........", "..........", "..........", "..........", "..........", ".......T..", "S......A..", "PBLAU..G..", "IWASSER...", "EGARTEN..."];
    let view = "menu", grid, piece, bag, score = 0, timer = 0, picked = null;
    root.innerHTML = `<div class="dt" tabindex="-1"></div>`;
    const box = root.firstChild;
    const cells = (p = piece) => [...p.w].map((ch, i) => [p.x + (p.v ? 0 : i), p.y + (p.v ? i : 0), ch]);
    const fits = p => cells(p).every(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS && !grid[y][x]);
    const next = () => { if (!bag.length) bag = [...WORDS]; piece = { w: bag.shift(), x: 3, y: 0, v: false }; return fits(piece); };
    const stop = () => { clearInterval(timer); timer = 0; };
    function begin(run) { stop(); grid = START.map(r => [...r].map(c => c === "." ? "" : c)); bag = [...WORDS]; score = 0; view = "game"; next(); if (!run) piece.y = 4; draw(); if (run) timer = setInterval(() => { if (!root.isConnected) return stop(); down(); }, 650); }
    const move = d => { const p = { ...piece, ...d }; if (fits(p)) { piece = p; paint(); return true; } return false; };
    function down() {
      if (move({ y: piece.y + 1 })) return true;
      cells().forEach(([x, y, ch]) => grid[y][x] = ch);
      const kept = grid.filter(r => r.some(c => !c)), n = ROWS - kept.length;
      score += 10 + n * 100; grid = [...Array.from({ length: n }, () => Array(COLS).fill("")), ...kept];
      if (!next()) { stop(); view = "over"; draw(); } else paint();
      return false;
    }
    function act(k) {
      if (!timer) return begin(true);
      if (k === "l") move({ x: piece.x - 1 }); if (k === "r") move({ x: piece.x + 1 });
      if (k === "t") { const v = !piece.v, len = piece.w.length; move({ v, x: v ? piece.x : Math.min(piece.x, COLS - len) }); }
      if (k === "d") while (down());
    }
    function paint() {
      const f = box.querySelector(".field"); if (!f) return;
      const live = new Map(cells().map(([x, y, ch]) => [y * COLS + x, ch]));
      f.innerHTML = grid.map((r, y) => r.map((c, x) => { const l = live.get(y * COLS + x); return `<i class="${l ? "live" : c ? "set" : ""}">${l || c}</i>`; }).join("")).join("");
      box.querySelector(".pt").textContent = score + " pt";
    }
    function draw() {
      if (view === "menu" || view === "over") box.innerHTML = `<p class="logo" aria-label="Detris">${[..."Detris"].map(c => `<span>${c}</span>`).join("")}</p>${view === "over" ? `<p class="over-t">Game over: ${score} pt</p>` : ""}
        <button type="button" class="big m" data-a="play">${view === "over" ? "Play again" : "Missions"}</button><button type="button" class="big g" data-a="quiz">Multiplayer</button>`;
      else if (view === "game") { box.innerHTML = `<p class="top"><button type="button" data-a="menu">Menu</button><span class="pt"></span></p><div class="field" role="img" aria-label="Game field"></div>
        <div class="keys">${[["l", "Left", "M15 5L8 12L15 19"], ["t", "Turn", "M18 8A8 8 0 1 0 20 13M19 3V8H14"], ["d", "Drop", "M12 4V19M6 13L12 19L18 13"], ["r", "Right", "M9 5L16 12L9 19"]].map(k => `<button type="button" data-k="${k[0]}" aria-label="${k[1]}"><svg viewBox="0 0 24 24"><path d="${k[2]}"/></svg></button>`).join("")}</div>`; paint(); }
      else box.innerHTML = `<p class="top"><button type="button" data-a="menu">Menu</button><span>1 of 6</span></p><p class="ask">Was ist die Hauptstadt von Deutschland?</p>
        <div class="ans">${["Berlin", "London", "Milan", "Paris"].map((c, i) => `<button type="button" data-c="${i}" class="${picked == null ? "" : i === 0 ? "yes" : i === picked ? "no" : ""}">${c}</button>`).join("")}</div>
        <p class="dots" aria-live="polite">${picked == null ? "Pick an answer" : picked ? "Leider falsch. Berlin!" : "Richtig!"}</p>`;
    }
    root.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.k) return act(b.dataset.k);
      if (b.dataset.c) { picked = +b.dataset.c; draw(); return; }
      if (b.dataset.a === "play") begin(true); if (b.dataset.a === "menu") { stop(); view = "menu"; draw(); } if (b.dataset.a === "quiz") { stop(); picked = null; view = "quiz"; draw(); }
      box.focus({ preventScroll: true });
    });
    box.addEventListener("keydown", e => { if (view !== "game") return; const k = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "t", ArrowDown: "d" }[e.key]; if (k) { e.preventDefault(); act(k); } });
    draw();
    return { set(s) { stop(); picked = null; if (s.view === "game") begin(false); else { view = s.view; draw(); } } };
  }

  // Real screens. Phone screens switch on tap; wide ones zoom between regions.
  function screens(el, pr) {
    let i = 0;
    if (pr.wide) {
      const zs = (pr.steps || []).map(d => zoom(d.zoom)); if (!zs.length) zs.push(zoom());
      el.innerHTML = `<button type="button" class="wide" aria-label="Move to the next part of the page"><img src="${url(pr.screens[0].src)}" alt="${esc(pr.screens[0].alt)}"></button>`;
      const img = el.querySelector("img"), put = z => { img.style.transformOrigin = `${z[0]}% ${z[1]}%`; img.style.transform = `scale(${z[2]})`; };
      el.firstChild.onclick = () => put(zs[i = (i + 1) % zs.length]);
      return { set(s) { const z = zoom(s.zoom); i = Math.max(0, zs.findIndex(k => String(k) === String(z))); put(z); } };
    }
    el.innerHTML = `<div class="device shots-d">${pr.screens.map((s, n) => `<button type="button" aria-label="Next screen. ${esc(s.alt)}"><img src="${url(s.src)}" alt=""></button>`).join("")}</div>`;
    const all = [...el.querySelectorAll("button")], put = n => { i = n; all.forEach((b, k) => { b.classList.toggle("on", k === n); b.tabIndex = k === n ? 0 : -1; }); };
    all.forEach(b => b.onclick = () => { put((i + 1) % all.length); all[i].focus({ preventScroll: true }); });
    put(0);
    return { set: s => put(Math.min(all.length, Math.max(1, +s.screen || 1)) - 1) };
  }

  const makers = { habits, detris };
  // Named moments a case study step can point to. The CMS offers these in a menu.
  window.MOMENTS = {
    habits: { start: { tab: "habits", done: 3 }, done: { tab: "habits", done: 4 }, challenge: { tab: "challenges", pts: 440 } },
    detris: { menu: { view: "menu" }, game: { view: "game" }, quiz: { view: "quiz" } }
  };
  const idle = { set() {} };
  // Puts a project's visual into el. set(step) moves it to that step.
  window.mountProject = function (el, pr) {
    if (pr.kind === "prototype" && makers[pr.proto]) {
      const d = document.createElement("div"); d.className = "device"; el.append(d);
      const api = makers[pr.proto](d), M = window.MOMENTS[pr.proto];
      return { set: s => M[s.moment] && api.set(M[s.moment]) };
    }
    if (pr.kind === "screens" && pr.screens && pr.screens.some(s => s.src)) return screens(el, { ...pr, screens: pr.screens.filter(s => s.src) });
    if (pr.kind === "embed" && pr.src) { el.innerHTML = `<iframe class="embed" src="${url(pr.src)}" title="${esc(pr.title)} prototype" loading="lazy" allowfullscreen></iframe>`; return idle; }
    if (pr.kind === "video" && pr.src) {
      el.innerHTML = `<video class="film" src="${url(pr.src)}" ${pr.poster ? `poster="${url(pr.poster)}"` : ""} controls playsinline preload="metadata"></video>`;
      const v = el.firstChild; return { set(s) { if (s.at !== "" && s.at != null) v.currentTime = +s.at; } };
    }
    if (pr.image) { el.innerHTML = `<img class="film" src="${url(pr.image)}" alt="">`; return idle; }
    el.innerHTML = `<div class="film empty"><p>No picture yet</p></div>`;
    return idle;
  };
})();
