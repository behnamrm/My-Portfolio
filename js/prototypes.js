/* Working prototypes. Each one is a function (root) => ({ set(state) }).
   set() lets a case study move the prototype to the moment being discussed. */
(function () {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = () => window.PRINT || matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Moves a number to a target so state changes can be followed by eye.
  function glide(get, put) {
    let id;
    return { stop() { cancelAnimationFrame(id); }, to(v) {
      cancelAnimationFrame(id);
      if (still()) return put(v);
      const a = get(), t0 = performance.now();
      (function step(now) {
        const k = clamp((now - t0) / 700, 0, 1), e = 1 - Math.pow(1 - k, 3);
        put(a + (v - a) * e); if (k < 1) id = requestAnimationFrame(step);
      })(t0);
    } };
  }

  function bus(root) {
    root.innerHTML = `<div class="bus">
      <p class="bus-line">Line 7 to Harbour</p>
      <p class="bus-say"></p><p class="bus-sub"></p>
      <svg viewBox="0 0 260 270" aria-hidden="true">
        <path class="walk" d="M30 250 C40 225 62 226 70 205"/>
        <path class="route" d="M70 205 C95 150 30 130 80 95 S190 130 190 75 S215 30 235 22"/>
        <g class="stops"></g>
        <circle class="home" cx="235" cy="22" r="9"/>
        <circle class="me" r="8"/><rect class="van" x="-13" y="-8" width="26" height="16" rx="5"/>
      </svg>
      <label><span class="bus-time"></span><input type="range" min="0" max="1000" aria-label="Time"></label></div>`;
    const q = s => root.querySelector(s), box = q(".bus"), walk = q(".walk"), route = q(".route"), input = q("input");
    const LW = walk.getTotalLength(), LR = route.getTotalLength(), stops = [0, .2, .4, .6, .8];
    q(".stops").innerHTML = stops.map(s => { const p = route.getPointAtLength(LR * s); return `<circle cx="${p.x}" cy="${p.y}" r="5"/>`; }).join("");
    let t = 0;
    // 0–.2 wait, .2–.42 walk, .42–1 ride. The whole trip is 40 minutes.
    function put(v) {
      t = clamp(v, 0, 1); input.value = t * 1000;
      const min = Math.round(t * 40), ride = clamp((t - .42) / .58, 0, 1), on = t >= .42;
      const me = on ? route.getPointAtLength(LR * ride) : walk.getPointAtLength(LW * clamp((t - .2) / .22, 0, 1));
      const van = route.getPointAtLength(LR * ride);
      q(".me").setAttribute("transform", `translate(${me.x} ${me.y})`); q(".me").style.opacity = on ? 0 : 1;
      q(".van").setAttribute("transform", `translate(${van.x} ${van.y})`); q(".van").style.opacity = t > .3 ? 1 : 0;
      const left = stops.filter(s => s > ride).length + 1;
      let say, sub;
      if (t < .2) { const n = Math.max(1, 8 - min); say = `Leave in ${n} min`; sub = "Finish your drink. The walk is counted."; }
      else if (t < .42) { say = "Walk now"; sub = `${Math.max(1, 17 - min)} min until the bus. You will make it.`; }
      else if (ride < .8) { say = `${left} stops to go`; sub = "Put your phone away. We will buzz you."; }
      else if (t < 1) { say = "Get off next"; sub = "Your stop is Harbour."; }
      else { say = "You are home"; sub = "Good night."; }
      q(".bus-say").textContent = say; q(".bus-sub").textContent = sub;
      box.classList.toggle("alert", ride >= .8 && t < 1);
      const c = 23 * 60 + 40 + min; q(".bus-time").textContent = `${String(Math.floor(c / 60) % 24).padStart(2, "0")}:${String(c % 60).padStart(2, "0")}`;
      input.setAttribute("aria-valuetext", say);
    }
    const g = glide(() => t, put);
    input.addEventListener("input", () => { g.stop(); put(input.value / 1000); });
    put(.08);
    return { set: s => g.to(s.t) };
  }

  function loaf(root) {
    const ticks = Array.from({ length: 13 }, (_, i) => { const a = (-135 + i * 22.5) * Math.PI / 180; const s = Math.sin(a), c = -Math.cos(a);
      return `<line x1="${s * 88}" y1="${c * 88}" x2="${s * 98}" y2="${c * 98}"/>`; }).join("");
    root.innerHTML = `<div class="loaf">
      <p class="loaf-q">Dough mixed at 08:00</p><p class="loaf-a"></p><p class="loaf-d"></p>
      <svg class="dough" viewBox="0 0 260 130" aria-hidden="true"><path class="bowl" d="M40 70H220C216 108 180 122 130 122S44 108 40 70Z"/><path class="puff"/></svg>
      <svg class="dial" viewBox="-110 -110 220 220" role="slider" tabindex="0" aria-label="Room temperature" aria-valuemin="18" aria-valuemax="30">
        <g class="ticks">${ticks}</g><circle class="knob" r="78"/><g class="needle"><circle cy="-58" r="9"/></g><text text-anchor="middle" y="12"></text></svg>
      <button class="fridge" type="button" role="switch"><span>Move to fridge</span><i></i></button></div>`;
    const q = s => root.querySelector(s), dial = q(".dial"), sw = q(".fridge");
    let temp = 21, fridge = false;
    function put(v) {
      temp = clamp(v, 18, 30);
      const T = Math.round(temp), hrs = fridge ? 26 : 9 * Math.pow(2, -(temp - 18) / 6);
      const mins = Math.round((8 + hrs) * 60 / 5) * 5, h = Math.floor(mins / 60);
      q(".loaf-a").textContent = `${String(h % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
      q(".loaf-d").textContent = h >= 24 ? "Bake tomorrow" : "Ready to bake today";
      const up = fridge ? 6 : 14 + (temp - 18) * 4;
      q(".puff").setAttribute("d", `M46 72C46 ${72 - up} 88 ${70 - up} 130 ${70 - up}S214 ${72 - up} 214 72Z`);
      q(".needle").setAttribute("transform", `rotate(${-135 + (temp - 18) * 22.5})`);
      q("text").textContent = T + "°"; dial.setAttribute("aria-valuenow", T); dial.setAttribute("aria-valuetext", T + " degrees");
      sw.setAttribute("aria-checked", fridge); q(".loaf").classList.toggle("cold", fridge);
    }
    const g = glide(() => temp, put);
    const point = e => { const b = dial.getBoundingClientRect();
      let a = Math.atan2(e.clientX - b.x - b.width / 2, -(e.clientY - b.y - b.height / 2)) * 180 / Math.PI;
      put(18 + (clamp(a, -135, 135) + 135) / 22.5); };
    dial.addEventListener("pointerdown", e => { g.stop(); dial.setPointerCapture(e.pointerId); point(e); });
    dial.addEventListener("pointermove", e => { if (dial.hasPointerCapture(e.pointerId)) point(e); });
    dial.addEventListener("keydown", e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); g.stop(); put(Math.round(temp) + d); } });
    sw.addEventListener("click", () => { fridge = !fridge; put(temp); });
    put(21);
    return { set(s) { fridge = !!s.fridge; g.to(s.temp); } };
  }

  function even(root) {
    const people = ["Ana", "Joon", "Sol"], dishes = [["Dumplings", 9], ["Mushroom noodles", 14], ["Fish curry", 17], ["Bottle of wine", 24]];
    root.innerHTML = `<div class="even"><p class="even-h">Who had what?</p>
      <div class="who" role="group" aria-label="Person">${people.map((p, i) => `<button type="button" data-p="${i}">${p}<b></b></button>`).join("")}</div>
      <ul>${dishes.map((d, i) => `<li><button type="button" data-d="${i}"><span>${d[0]}</span><span>€${d[1]}</span><i></i></button></li>`).join("")}</ul>
      <p class="rest"></p></div>`;
    let active = 0, shares = [[0], [], [], []];
    function draw() {
      const tot = [0, 0, 0]; let rest = 0;
      shares.forEach((s, i) => s.length ? s.forEach(p => tot[p] += dishes[i][1] / s.length) : rest += dishes[i][1]);
      root.querySelectorAll("[data-p]").forEach((b, i) => { b.setAttribute("aria-pressed", i === active); b.lastChild.textContent = "€" + tot[i].toFixed(2); });
      root.querySelectorAll("[data-d]").forEach((b, i) => {
        b.setAttribute("aria-pressed", shares[i].includes(active));
        b.lastChild.innerHTML = [...shares[i]].sort().map(p => `<em class="c${p}"></em>`).join("");
      });
      root.querySelector(".rest").textContent = rest ? `€${rest} still to claim` : "All settled";
      root.firstChild.classList.toggle("done", !rest);
    }
    root.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.p) active = +b.dataset.p;
      if (b.dataset.d) { const s = shares[b.dataset.d], k = s.indexOf(active); k < 0 ? s.push(active) : s.splice(k, 1); }
      draw();
    });
    draw();
    return { set(s) { active = s.active; shares = s.shares.map(a => [...a]); draw(); } };
  }

  const makers = { bus, loaf, even };
  window.mountProject = function (el, pr) {
    if (pr.kind === "prototype") { const d = document.createElement("div"); d.className = "device"; el.append(d); return makers[pr.proto](d); }
    if (pr.kind === "embed" && pr.src) { el.innerHTML = `<iframe class="embed" src="${pr.src}" title="${pr.title} prototype" loading="lazy" allowfullscreen></iframe>`; return { set() {} }; }
    if (pr.src) {
      el.innerHTML = `<video class="film" src="${pr.src}" ${pr.poster ? `poster="${pr.poster}"` : ""} controls playsinline preload="metadata"></video>`;
      const v = el.firstChild; return { set(s) { if (s.at != null) v.currentTime = s.at; } };
    }
    el.innerHTML = `<div class="film empty"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M18 10L50 30L18 50Z"/></svg><p>No video added yet</p></div>`;
    return { set() {} };
  };
})();
