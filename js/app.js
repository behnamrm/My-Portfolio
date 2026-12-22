(function () {
  const C = window.CONTENT, P = C.person, main = document.getElementById("main"), root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const p = { ...Type.BASE }; let night = false, stopHome = () => {};

  // The lettering's numbers also style the rest of the site.
  function theme() {
    const f = k => (p[k] - Type.LIMITS[k][0]) / (Type.LIMITS[k][1] - Type.LIMITS[k][0]);
    root.style.setProperty("--hue", p.hue.toFixed(1));
    root.style.setProperty("--wght", Math.round(300 + f("w") * 600));
    root.style.setProperty("--wdth", Math.round(130 - f("h") * 65));
    root.style.setProperty("--round", (p.r * 40).toFixed(1) + "px");
    root.classList.toggle("night", night);
  }

  /* ---------- Hero: a name with handles ---------- */
  const NAMES = { night: "Night", hue: "Colour", w: "Weight", r: "Roundness", waist: "Waist", slant: "Slant", h: "Height", pull: "Spring" };
  function hero(el) {
    const svg = el.querySelector(".name"), say = el.querySelector(".say");
    const NS = "http://www.w3.org/2000/svg";
    let rows, lag = [], vel = 0, held = null, raf = 0, dead = false;
    const paths = {}, knobs = {};
    svg.innerHTML = [..."BEHNAM"].map(c => `<path data-c="${c}"/>`).join("");
    svg.querySelectorAll("path").forEach(e => paths[e.dataset.c] = e);
    for (const k in NAMES) {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "knob-h"); g.setAttribute("tabindex", 0); g.dataset.k = k;
      g.setAttribute("role", k === "night" ? "switch" : k === "pull" ? "button" : "slider"); g.setAttribute("aria-label", NAMES[k]);
      if (Type.LIMITS[k]) { g.setAttribute("aria-valuemin", 0); g.setAttribute("aria-valuemax", 100); }
      g.innerHTML = `<circle class="hit" r="30"/><circle class="dot" r="11"/>`;
      svg.append(g); knobs[k] = g;
    }
    function layout() { rows = innerWidth < 700 ? ["BEH", "NAM"] : ["BEHNAM"]; draw(); }
    function draw() {
      const W = rows.length > 1 ? 560 : 1080, rowH = rows.length > 1 ? 300 : 320;
      svg.setAttribute("viewBox", `0 0 ${W} ${rowH * rows.length + 4}`);
      let n = 0;
      rows.forEach((r, ri) => Type.word(r, p, W).forEach(g => {
        const y = rowH * (ri + 1) - 22 + (g.ch === "M" ? 0 : (lag[(5 - n) * 4] || 0) * 0.35); n++;
        const e = paths[g.ch]; e.setAttribute("d", g.d); e.setAttribute("transform", `translate(${g.x} ${y})`);
        e.setAttribute("stroke-width", p.w); e.setAttribute("stroke-linejoin", p.r > .5 ? "round" : "miter"); e.setAttribute("stroke-linecap", p.r > .5 ? "round" : "square");
        for (const k in g.handles) knobs[k].setAttribute("transform", `translate(${g.x + g.handles[k][0]} ${y + g.handles[k][1]})`);
      }));
      for (const k in Type.LIMITS) knobs[k].setAttribute("aria-valuenow", pct(k));
      knobs.night.setAttribute("aria-checked", night);
      theme();
    }
    const pct = k => Math.round(100 * (p[k] - Type.LIMITS[k][0]) / (Type.LIMITS[k][1] - Type.LIMITS[k][0]));
    const tell = k => say.textContent = k === "night" ? (night ? "Night on" : "Night off") : k === "pull" ? "Spring: let go" : `${NAMES[k]} ${pct(k)}`;

    // Spring on the M. Its history ripples back through the other letters.
    function spring() {
      if (dead) return;
      if (held !== "pull") { vel += -p.pull * 0.09; vel *= 0.93; p.pull += vel; }
      lag.unshift(p.pull); lag.length = 24;
      if (held !== "pull" && Math.abs(vel) < .05 && lag.every(v => Math.abs(v || 0) < .15)) { p.pull = 0; vel = 0; lag = []; raf = 0; return draw(); }
      draw(); raf = requestAnimationFrame(spring);
    }
    const kick = () => { if (reduced) { p.pull = 0; draw(); } else if (!raf) raf = requestAnimationFrame(spring); };

    svg.addEventListener("pointerdown", e => {
      const g = e.target.closest(".knob-h"); if (!g) return;
      const k = g.dataset.k; stopTween();
      if (k === "night") { night = !night; draw(); tell(k); return; }
      g.setPointerCapture(e.pointerId); held = k; g.classList.add("held");
      const z = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width, x0 = e.clientX, y0 = e.clientY, s = p[k];
      if (k === "pull") kick();
      const move = ev => {
        const dx = (ev.clientX - x0) * z, dy = (ev.clientY - y0) * z, L = Type.LIMITS[k];
        if (k === "pull") p.pull = clamp(s + dy, -110, 90);
        else {
          const d = { hue: dx * 360 / 115, w: dx * 36 / 100, r: dx / 115, waist: dy / p.h, slant: dx / (p.h / 2), h: -dy }[k];
          p[k] = clamp(s + d, L[0], L[1]);
        }
        draw(); tell(k);
      };
      const up = () => { held = null; g.classList.remove("held"); g.removeEventListener("pointermove", move); if (k === "pull") kick(); };
      g.addEventListener("pointermove", move); g.addEventListener("lostpointercapture", up, { once: true });
      tell(k);
    });
    svg.addEventListener("keydown", e => {
      const k = e.target.dataset && e.target.dataset.k; if (!k) return;
      const press = e.key === "Enter" || e.key === " ", d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!press && !d) return;
      if (k === "night" && press) night = !night;
      else if (k === "pull" && press) { vel = 14; kick(); }
      else if (Type.LIMITS[k] && d) { const L = Type.LIMITS[k]; p[k] = clamp(p[k] + d * (L[1] - L[0]) / 20, L[0], L[1]); }
      else return;
      e.preventDefault(); stopTween(); draw(); tell(k);
    });
    svg.addEventListener("pointerover", e => { const g = e.target.closest(".knob-h"); if (g && !held) Type.LIMITS[g.dataset.k] ? tell(g.dataset.k) : say.textContent = NAMES[g.dataset.k]; });

    let tw = 0; const stopTween = () => cancelAnimationFrame(tw);
    function tween(to, ms) {
      stopTween(); if (reduced) { Object.assign(p, to); return draw(); }
      const a = {}, t0 = performance.now(); for (const k in to) a[k] = p[k];
      (function step(now) {
        if (dead) return;
        const t = clamp((now - t0) / ms, 0, 1), e = 1 - Math.pow(1 - t, 4);
        for (const k in to) p[k] = a[k] + (to[k] - a[k]) * e;
        draw(); if (t < 1) tw = requestAnimationFrame(step);
      })(t0);
    }
    const pick = () => { const o = {}; for (const k in Type.LIMITS) { const L = Type.LIMITS[k]; o[k] = L[0] + Math.random() * (L[1] - L[0]); } return o; };
    const rest = () => { const { pull, ...o } = Type.BASE; return o; };
    el.querySelector(".shuffle").onclick = () => { tween(pick(), 700); say.textContent = "Shuffled"; };
    el.querySelector(".reset").onclick = () => { night = false; tween(rest(), 700); say.textContent = "Back to the start"; };
    addEventListener("resize", layout); layout();
    if (!hero.seen && !reduced) { Object.assign(p, { w: 8, h: 130, waist: .72, slant: -.25 }); draw(); tween(rest(), 1300); }
    hero.seen = true;
    return () => { dead = true; stopTween(); cancelAnimationFrame(raf); p.pull = 0; removeEventListener("resize", layout); };
  }

  /* ---------- Playground: pieces to throw ---------- */
  function playground(box) {
    const letters = [..."BEHNAMBE"], n = C.shots.length || letters.length; let raf = 0;
    const roll = () => { const L = Type.LIMITS, r = k => L[k][0] + Math.random() * (L[k][1] - L[k][0]); return { w: r("w") * .9 + 4, r: r("r"), waist: r("waist"), slant: r("slant"), h: 170 + Math.random() * 60, pull: 0 }; };
    const face = (b, ch) => { const q = roll(), g = Type.glyph(ch, q); b.innerHTML = `<svg viewBox="${-60} ${-q.h - 45} ${g.W + 120} ${q.h + 90}" aria-hidden="true"><path d="${g.d}" ${Type.stroke(q)}/></svg>`; };
    const items = Array.from({ length: n }, (_, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = C.shots.length ? "piece shot" : "piece t" + i % 4;
      if (C.shots.length) { b.innerHTML = `<img src="${C.shots[i].src}" alt="${C.shots[i].alt || ""}" draggable="false">`; }
      else { b.setAttribute("aria-label", `Letter ${letters[i]}. Press to redraw, arrow keys to move.`); face(b, letters[i]); }
      box.append(b);
      return { b, i, x: 0, y: 0, vx: 0, vy: 0, held: false };
    });
    let top = n;
    const put = o => o.b.style.transform = `translate(${o.x}px,${o.y}px) rotate(${(o.i * 47 % 13) - 6}deg)`;
    const max = o => [box.clientWidth - o.b.offsetWidth, box.clientHeight - o.b.offsetHeight];
    function scatter() { items.forEach((o, i) => { const [mx, my] = max(o), cols = box.clientWidth < 600 ? 2 : 4, rws = Math.ceil(n / cols);
      o.x = mx * ((i % cols) + .5 * (Math.floor(i / cols) % 2) * .5) / (cols - .75); o.y = my * Math.floor(i / cols) / Math.max(1, rws - 1); o.x = clamp(o.x, 0, mx); o.vx = o.vy = 0; put(o); }); }
    function run() {
      let live = false;
      items.forEach(o => { if (o.held) return; const [mx, my] = max(o);
        if (Math.abs(o.vx) + Math.abs(o.vy) < .15) return; live = true;
        o.x += o.vx; o.y += o.vy; o.vx *= .96; o.vy *= .96;
        if (o.x < 0 || o.x > mx) { o.x = clamp(o.x, 0, mx); o.vx *= -.7; } if (o.y < 0 || o.y > my) { o.y = clamp(o.y, 0, my); o.vy *= -.7; } put(o); });
      raf = live ? requestAnimationFrame(run) : 0;
    }
    items.forEach(o => {
      let moved = 0, lx, ly;
      o.b.addEventListener("pointerdown", e => { o.held = true; o.vx = o.vy = moved = 0; lx = e.clientX; ly = e.clientY; o.b.style.zIndex = ++top; o.b.setPointerCapture(e.pointerId); });
      o.b.addEventListener("pointermove", e => { if (!o.held) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
        const [mx, my] = max(o); o.x = clamp(o.x + dx, 0, mx); o.y = clamp(o.y + dy, 0, my); o.vx = o.vx * .5 + dx * .5; o.vy = o.vy * .5 + dy * .5; put(o); });
      o.b.addEventListener("lostpointercapture", () => { o.held = false; if (!reduced && !raf) run(); });
      o.b.addEventListener("click", () => { if (moved < 6) { if (C.shots.length) open(C.shots[o.i].href, "_blank", "noopener"); else face(o.b, letters[o.i]); } moved = 0; });
      o.b.addEventListener("keydown", e => { const d = { ArrowUp: [0, -24], ArrowDown: [0, 24], ArrowLeft: [-24, 0], ArrowRight: [24, 0] }[e.key]; if (!d) return; e.preventDefault(); const [mx, my] = max(o); o.x = clamp(o.x + d[0], 0, mx); o.y = clamp(o.y + d[1], 0, my); put(o); });
    });
    let w = 0; const onSize = () => { if (box.clientWidth !== w) { w = box.clientWidth; scatter(); } };
    addEventListener("resize", onSize); onSize();
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", onSize); };
  }

  /* ---------- Pages ---------- */
  const tag = pr => pr.sample ? `<span class="sample">Sample project</span>` : "";
  function links() {
    const l = [["Dribbble", P.dribbble], ["Behance", P.behance], ["LinkedIn", P.linkedin]].filter(a => a[1]);
    return (P.email ? `<a class="mail" href="mailto:${P.email}">${P.email}</a>` : "") +
      `<p class="links">${l.map(a => `<a href="${a[1]}">${a[0]}</a>`).join("")}<a href="portfolio.pdf" download>Download the PDF version</a></p>`;
  }
  function home() {
    document.title = `${P.fullName}, ${P.role.toLowerCase()}`;
    main.innerHTML = `
    <section class="hero"><h1 class="vh">${P.name}</h1>
      <svg class="name" role="group" aria-label="${P.name}, lettering with eight controls"></svg>
      <div class="hero-foot"><p class="lede">${P.intro}</p>
        <div class="ctl"><p class="say" aria-live="polite">My name has eight handles. Pull one.</p><button type="button" class="shuffle">Shuffle</button><button type="button" class="reset">Reset</button></div></div></section>
    <section id="work" class="work"><h2 class="vh">Work</h2><div class="list">
      ${C.projects.map((x, i) => `<article class="item${i ? "" : " on"}"><h3><button type="button" aria-expanded="${!i}">${x.title}</button></h3>
        <div class="more"><div><p>${x.summary}</p>${tag(x)}<a class="go" href="#/${x.slug}">Read the case study<span class="vh">: ${x.title}</span></a></div></div>
        <div class="stage${x.dark ? " dark" : ""}" style="--stage:${x.color}"><div class="mount"></div><p class="hint">${x.hint}</p></div></article>`).join("")}
    </div></section>
    <section id="play" class="play"><div class="play-head"><h2>Loose pieces</h2><p>${C.shots.length ? "Smaller ideas and concepts. Drag them, throw them, or tap one to open it on Dribbble." : "Drag them, throw them, tap one to redraw it."}</p></div><div class="yard"></div></section>
    <section id="about" class="about"><h2>About</h2><div class="bio">${P.photo ? `<img src="${P.photo}" alt="${P.fullName}" width="900" height="700">` : ""}${P.about.map(t => `<p>${t}</p>`).join("")}</div>
      <dl>${C.experience.map(x => `<div><dt>${x.when}</dt><dd><b>${x.what}</b><br>${x.where}</dd></div>`).join("")}${Object.entries(C.extras || {}).map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></section>
    <section id="contact" class="contact"><h2>Say hello</h2>${links()}</section>`;
    const items = [...main.querySelectorAll(".item")];
    items.forEach((it, i) => {
      mountProject(it.querySelector(".mount"), C.projects[i]);
      it.querySelector("h3 button").addEventListener("click", () => items.forEach(o => { const on = o === it; o.classList.toggle("on", on); o.querySelector("h3 button").setAttribute("aria-expanded", on); }));
    });
    const a = hero(main.querySelector(".hero")), b = playground(main.querySelector(".yard"));
    return () => { a(); b(); };
  }
  function caseStudy(x) {
    document.title = `${x.title}: ${P.fullName}`;
    const next = C.projects[(C.projects.indexOf(x) + 1) % C.projects.length];
    main.innerHTML = `<article class="case">
      <header><h1>${x.title}</h1><div class="case-in"><p class="lede">${x.summary}</p>${tag(x)}
        <dl>${Object.entries(x.facts).map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join("")}</dl></div></header>
      <div class="tour"><div class="stage${x.dark ? " dark" : ""}" style="--stage:${x.color}"><div class="mount"></div><p class="hint">${x.hint}</p></div>
        <div class="steps"><section class="step"><h2>The problem</h2><p>${x.problem}</p></section>
        ${x.decisions.map((d, i) => `<section class="step" data-i="${i}"><h2>${d.title}</h2><p>${d.text}</p>${x.kind === "embed" || (x.kind === "video" && !x.src) ? "" : `<button type="button" class="show">Show me</button>`}</section>`).join("")}
        ${x.outcome || x.link ? `<section class="step">${x.outcome ? `<h2>What happened</h2><p>${x.outcome}</p>` : `<h2>Want the whole story?</h2>`}${x.link ? `<p><a href="${x.link.href}">${x.link.label}</a></p>` : ""}</section>` : ""}</div></div>
      <a class="next" href="#/${next.slug}"><span>Next project</span>${next.title}</a></article>`;
    const api = mountProject(main.querySelector(".mount"), x), stage = main.querySelector(".stage");
    const steps = [...main.querySelectorAll(".step[data-i]")];
    const wide = matchMedia("(min-width: 900px)");
    const io = new IntersectionObserver(es => es.forEach(e => {
      e.target.classList.toggle("now", e.isIntersecting);
      if (e.isIntersecting && wide.matches && x.kind !== "video") api.set(x.decisions[e.target.dataset.i].state);
    }), { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(s => { io.observe(s); const b = s.querySelector(".show"); if (b) b.onclick = () => {
      api.set(x.decisions[s.dataset.i].state);
      if (!wide.matches) stage.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" }); }; });
    return () => io.disconnect();
  }

  let at = null;
  function route(first) {
    const h = decodeURIComponent(location.hash.slice(1)), x = h[0] === "/" && C.projects.find(q => "/" + q.slug === h);
    if (h === "main") return main.focus();
    const page = x ? x.slug : "home";
    if (page !== at) { stopHome(); at = page; stopHome = x ? caseStudy(x) : home(); theme(); if (first !== true) main.focus({ preventScroll: true }); scrollTo(0, 0); }
    else if (h === "/" ) scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    const t = h && h[0] !== "/" && document.getElementById(h); if (t && t !== main) t.scrollIntoView();
  }
  addEventListener("hashchange", route); route(true);
})();
