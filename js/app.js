(function () {
  const main = document.getElementById("main"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let C, stop = () => {}, filter = null, tour = { slug: null, i: 0 }, shown = null;
  // f() marks text the CMS preview can edit in place.
  const f = (path, v) => `data-f="${path}">${esc(v)}`;
  const isCase = x => x.kind !== "link";

  /* ---------- Home ---------- */
  function tile(x, wideTile) {
    const n = C.projects.indexOf(x), p = `projects.${n}`, out = !isCase(x);
    return `<a class="tile${wideTile ? " big" : ""}" ${out ? `href="${url(x.link)}" target="_blank" rel="noopener"` : `href="#/${esc(x.slug)}"`} style="view-transition-name:t-${n}">
      <div class="pic" data-n="${n}" style="background:${esc(x.color || "")}"></div>
      <h3 ${f(p + ".title", x.title)}</h3><p ${f(p + ".summary", x.summary)}</p>${out ? `<span class="out">On ${/behance/.test(x.link) ? "Behance" : /dribbble/.test(x.link) ? "Dribbble" : "another site"}</span>` : ""}</a>`;
  }
  function grid(box) {
    const list = C.projects.filter(x => (x.groups || []).includes(filter));
    box.innerHTML = list.map((x, i) => tile(x, list.length % 2 && !i)).join("") || `<p class="none">Nothing here yet.</p>`;
    box.querySelectorAll(".pic").forEach(e => {
      const x = C.projects[e.dataset.n]; e.inert = true;
      if (!isCase(x)) { e.innerHTML = x.image ? `<img src="${url(x.image)}" alt="" loading="lazy">` : ""; return; }
      if (x.cover) { e.innerHTML = `<img src="${url(x.cover)}" alt="" loading="lazy">`; return; }
      e.classList.add(x.kind === "prototype" || (x.kind === "screens" && !x.wide) ? "phone" : "flat"); mountProject(e, x);
    });
  }
  function home() {
    const P = C.person; document.title = `${P.name}, ${P.role}`;
    if (!C.filters.some(t => t.id === filter)) filter = (C.filters[0] || {}).id;
    main.innerHTML = `<section class="hero"><svg class="letters" aria-hidden="true"></svg>${P.photo ? `<img class="me" data-img="person.photo" src="${url(P.photo)}" alt="Portrait of ${esc(P.name)}">` : ""}
        <div class="who"><h1 ${f("person.name", P.name)}</h1><p ${f("person.role", P.role)}</p></div><p class="intro" ${f("person.intro", P.intro)}</p></section>
      <section id="work" class="work"><h2 class="vh">Projects</h2><div class="tabs" role="group" aria-label="Filter projects">${C.filters.map((t, i) => `<button type="button" data-id="${esc(t.id)}" aria-pressed="${t.id === filter}"><span ${f(`filters.${i}.label`, t.label)}</span></button>`).join("")}</div><div class="grid"></div></section>
      <section id="about" class="about"><h2>About</h2><div class="bio" >${paras(P.about).map(t => `<p>${esc(t)}</p>`).join("")}</div>
        <dl>${C.experience.map((x, i) => `<div><dt ${f(`experience.${i}.when`, x.when)}</dt><dd><b ${f(`experience.${i}.what`, x.what)}</b><span ${f(`experience.${i}.where`, x.where)}</span></dd></div>`).join("")}${C.extras.map((x, i) => `<div><dt ${f(`extras.${i}.label`, x.label)}</dt><dd ${f(`extras.${i}.text`, x.text)}</dd></div>`).join("")}</dl></section>
      <footer id="contact">${P.email ? `<a class="mail" href="mailto:${esc(P.email)}">${esc(P.email)}</a>` : ""}<p>${[["LinkedIn", P.linkedin], ["Dribbble", P.dribbble], ["Behance", P.behance]].filter(a => a[1]).map(a => `<a href="${url(a[1])}">${a[0]}</a>`).join("")}<a href="portfolio.pdf" download>PDF version</a></p></footer>`;
    const box = main.querySelector(".grid"); grid(box);
    main.querySelector(".tabs").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.dataset.id === filter) return;
      filter = b.dataset.id; main.querySelectorAll(".tabs button").forEach(o => o.setAttribute("aria-pressed", o === b));
      if (document.startViewTransition && !calm) document.startViewTransition(() => grid(box)); else grid(box);
    });
    return mountHero(main.querySelector(".hero"));
  }

  /* ---------- Case studies: interactive tour and full version ---------- */
  function caseHead(x, full) {
    return `<div class="case-bar"><a href="#work">All projects</a><div class="switch" role="group" aria-label="Version"><a href="#/${esc(x.slug)}" ${full ? "" : 'aria-current="true"'}>Interactive</a><a href="#/${esc(x.slug)}/full" ${full ? 'aria-current="true"' : ""}>Full version</a></div></div>`;
  }
  const nextOf = x => { const l = C.projects.filter(isCase); return l[(l.indexOf(x) + 1) % l.length]; };
  const facts = (x, p) => (x.facts || []).length ? `<dl class="facts">${x.facts.map((k, i) => `<div><dt ${f(`${p}.facts.${i}.label`, k.label)}</dt><dd ${f(`${p}.facts.${i}.text`, k.text)}</dd></div>`).join("")}</dl>` : "";
  const more = x => x.link ? `<a href="${url(x.link)}" target="_blank" rel="noopener">${esc(x.linkLabel || "See more")}</a>` : "";

  function interactive(x) {
    const p = `projects.${C.projects.indexOf(x)}`, steps = x.steps || [], Q = x.question && x.question.q && (x.question.options || []).length ? x.question : null;
    document.title = `${x.title}, ${C.person.name}`;
    if (tour.slug !== x.slug) tour = { slug: x.slug, i: 0, pick: null };
    const cards = [
      { show: steps[0], html: () => `<h1 ${f(p + ".title", x.title)}</h1><p class="lead" ${f(p + ".summary", x.summary)}</p>${facts(x, p)}`, next: "Start" },
      ...(x.problem ? [{ html: () => `<h2>The problem</h2><p class="lead" ${f(p + ".problem", x.problem)}</p>` }] : []),
      ...(Q ? [{ html: () => `<h2 ${f(p + ".question.q", Q.q)}</h2><div class="opts">${Q.options.map((o, i) => `<button type="button" data-o="${i}" aria-pressed="${tour.pick === i}">${esc(o.a)}</button>`).join("")}</div><p class="reply" aria-live="polite">${tour.pick != null && Q.options[tour.pick] ? esc(Q.options[tour.pick].reply) : ""}</p>` }] : []),
      ...steps.map((s, i) => ({ show: s, html: () => `<h2 ${f(`${p}.steps.${i}.title`, s.title)}</h2><p class="lead" ${f(`${p}.steps.${i}.text`, s.text)}</p>` })),
      { end: true, html: () => { const n = nextOf(x); return `<h2>${x.outcome ? "What changed" : "That was the short version"}</h2>${x.outcome ? `<p class="lead" ${f(p + ".outcome", x.outcome)}</p>` : ""}<p class="ends"><a class="btn" href="#/${esc(x.slug)}/full">Read the full version</a>${more(x)}${n !== x ? `<a href="#/${esc(n.slug)}">Next project: ${esc(n.title)}</a>` : ""}</p>`; } }
    ];
    main.innerHTML = `<article class="tour">${caseHead(x)}<div class="stage${x.dark ? " dark" : ""}" style="background:${esc(x.color || "")}"><div class="mount"></div>${x.hint ? `<p class="hint" ${f(p + ".hint", x.hint)}</p>` : ""}</div>
      <div class="panel"><div class="dots" aria-hidden="true">${cards.map(() => "<i></i>").join("")}</div><div class="card-in" tabindex="-1"></div>
      <div class="nav"><button type="button" class="back">Back</button><span class="count"></span><button type="button" class="btn fwd">Next</button></div></div></article>`;
    const q = s => main.querySelector(s), card = q(".card-in");
    const visual = visuals(q(".mount"), x);
    function go(i, focus) {
      const dir = i < tour.i ? -1 : 1; tour.i = i = Math.max(0, Math.min(cards.length - 1, i)); const c = cards[i];
      card.innerHTML = c.html(); if (c.show) visual.set(c.show);
      if (focus) { card.focus({ preventScroll: true }); if (!calm) card.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }); }
      main.querySelectorAll(".dots i").forEach((d, k) => d.className = k <= i ? "on" : "");
      q(".count").textContent = `${i + 1} of ${cards.length}`; q(".back").style.visibility = i ? "" : "hidden";
      q(".fwd").textContent = c.next || "Next"; q(".fwd").style.visibility = c.end ? "hidden" : "";
      if (focus && innerWidth < 900) scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }
    q(".fwd").onclick = () => go(tour.i + 1, true); q(".back").onclick = () => go(tour.i - 1, true);
    card.addEventListener("click", e => { const b = e.target.closest("[data-o]"); if (!b) return; tour.pick = +b.dataset.o; const o = Q.options[tour.pick];
      card.querySelectorAll("[data-o]").forEach(k => k.setAttribute("aria-pressed", k === b)); card.querySelector(".reply").textContent = o.reply; const s = steps[(+o.show || 0) - 1]; if (s) visual.set(s); });
    const keys = e => { if (e.target.closest(".stage,[contenteditable],input,textarea") || e.altKey || e.metaKey || e.ctrlKey) return; if (e.key === "ArrowRight") go(tour.i + 1, true); if (e.key === "ArrowLeft") go(tour.i - 1, true); };
    addEventListener("keydown", keys); go(tour.i);
    return () => removeEventListener("keydown", keys);
  }
  // A step may bring its own picture; otherwise the project's visual moves to that step.
  function visuals(el, x) {
    const a = document.createElement("div"), b = document.createElement("img"); a.className = "mount"; b.className = "film"; b.alt = ""; b.hidden = true; el.append(a, b);
    const api = mountProject(a, x);
    return { set(s) { const own = !!s.image; a.hidden = own; b.hidden = !own; if (own) b.src = String(s.image); else api.set(s); } };
  }
  function full(x) {
    const p = `projects.${C.projects.indexOf(x)}`, n = nextOf(x); document.title = `${x.title}, full case study, ${C.person.name}`;
    main.innerHTML = `<article class="full">${caseHead(x, true)}<header><h1 ${f(p + ".title", x.title)}</h1><p class="lead" ${f(p + ".summary", x.summary)}</p>${facts(x, p)}</header>
      ${x.problem ? `<section class="txt"><h2>The problem</h2><p ${f(p + ".problem", x.problem)}</p></section>` : ""}
      ${(x.steps || []).map((s, i) => `<section class="pair"><div class="stage${x.dark ? " dark" : ""}" style="background:${esc(x.color || "")}"><div class="mount" data-i="${i}"></div></div><div><h2 ${f(`${p}.steps.${i}.title`, s.title)}</h2><p ${f(`${p}.steps.${i}.text`, s.text)}</p></div></section>`).join("")}
      ${(x.sections || []).map((s, i) => `<section class="txt">${s.title ? `<h2 ${f(`${p}.sections.${i}.title`, s.title)}</h2>` : ""}${paras(s.text).map(t => `<p>${esc(t)}</p>`).join("")}${s.image ? `<img data-img="${p}.sections.${i}.image" src="${url(s.image)}" alt="${esc(s.alt)}" loading="lazy">` : ""}</section>`).join("")}
      ${x.outcome ? `<section class="txt"><h2>What changed</h2><p ${f(p + ".outcome", x.outcome)}</p></section>` : ""}
      <p class="ends">${more(x)}${n !== x ? `<a class="btn" href="#/${esc(n.slug)}">Next project: ${esc(n.title)}</a>` : ""}</p></article>`;
    main.querySelectorAll(".mount[data-i]").forEach(e => visuals(e, x).set(x.steps[e.dataset.i]));
    return () => {};
  }

  /* ---------- Routing ---------- */
  function route(o) {
    const h = decodeURIComponent(location.hash.slice(1)); if (h === "main") return main.focus();
    const m = h.match(/^\/([^/]+)(\/full)?$/), x = m && C.projects.find(k => k.slug === m[1] && isCase(k));
    const key = x ? m[1] + (m[2] || "") : "home", fresh = key !== shown || (o && o.force);
    if (fresh) { stop(); if (key !== shown) tour = m && tour.slug === m[1] ? tour : { slug: null, i: 0 }; const moved = key !== shown; shown = key; stop = x ? (m[2] ? full(x) : interactive(x)) : home(); if (moved && !(o && o.first)) { main.focus({ preventScroll: true }); scrollTo(0, 0); } }
    const t = !x && h && h[0] !== "/" && document.getElementById(h); if (t && !(o && o.force)) t.scrollIntoView();
  }
  addEventListener("hashchange", () => C && route());

  /* ---------- Live preview inside the CMS (same origin only) ---------- */
  const inCMS = parent !== window && (window.PREVIEW || new URLSearchParams(location.search).has("preview"));
  if (inCMS) {
    let editing = true; const say = m => parent.postMessage({ from: "preview", ...m }, self.origin === "null" ? "*" : self.origin);
    addEventListener("message", e => {
      if (e.source !== parent || e.origin !== self.origin) return;
      if (e.data.content) { const y = scrollY; C = window.CONTENT = e.data.content; route({ force: true, first: shown === null }); scrollTo({ top: y, behavior: "instant" }); mark(); }
      if (e.data.go != null) { location.hash = e.data.go; }
      if (e.data.editing != null) { editing = e.data.editing; mark(); }
    });
    const mark = () => { document.documentElement.classList.toggle("cms", editing); main.querySelectorAll("[data-f]").forEach(e => editing ? e.setAttribute("contenteditable", "plaintext-only") : e.removeAttribute("contenteditable")); };
    new MutationObserver(ms => { if (ms.some(m => m.addedNodes.length && !m.target.closest("[data-f]"))) mark(); }).observe(main, { childList: true, subtree: true });
    main.addEventListener("input", e => { const t = e.target.closest && e.target.closest("[data-f]"); if (t) say({ path: t.dataset.f, value: t.textContent }); });
    main.addEventListener("keydown", e => { if (editing && e.target.closest("[data-f]") && e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
    main.addEventListener("click", e => { if (!editing) return; const im = e.target.closest("[data-img]"); if (im) { e.preventDefault(); say({ image: im.dataset.img }); } else if (e.target.closest("[data-f]")) e.preventDefault(); }, true);
    addEventListener("hashchange", () => say({ at: location.hash.slice(1) }));
    say({ ready: true });
  } else loadContent().then(c => { C = c; route({ first: true }); }).catch(() => { main.innerHTML = `<p class="none">The content could not be loaded. Please reload the page.</p>`; });
})();
