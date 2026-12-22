/* Lays the content out as 16:9 sheets. tools/make-pdf.mjs prints this page. */
loadContent().then(C => {
  const P = C.person, sheet = (cls, html, bg) => { const s = document.createElement("section"); s.className = "sheet " + cls; s.innerHTML = html; if (bg) s.style.background = bg; document.body.append(s); return s; };
  const own = (e, x, s) => { if (s && s.image) e.innerHTML = `<img class="film" src="${url(s.image)}" alt="">`; else { const a = mountProject(e, x.kind === "video" || x.kind === "embed" ? { image: x.poster || x.cover } : x); if (s) a.set(s); } };
  const link = x => x.link ? `<p><a href="${url(x.link)}">${esc(x.linkLabel || x.link)}</a></p>` : "";
  sheet("cover", `<div class="row"><h1>${esc(P.name)}</h1><p>${esc(P.role)}</p></div>${Type.wordSVG("BEHNAM", { ...Type.BASE, w: 9, r: .1, h: 250 }, 1080)}<p class="lead">${esc(P.intro)}</p>`);
  C.projects.filter(x => x.kind !== "link").forEach(x => {
    const o = sheet("over", `<div class="tx"><h1>${esc(x.title)}</h1><p class="lead">${esc(x.summary)}</p><p>${esc(x.problem)}</p><dl class="facts">${(x.facts || []).map(k => `<div><dt>${esc(k.label)}</dt><dd>${esc(k.text)}</dd></div>`).join("")}</dl>${x.outcome ? `<p>${esc(x.outcome)}</p>` : ""}${link(x)}</div><div class="stage"><div class="mount"></div></div>`);
    o.querySelector(".stage").style.background = x.color || ""; own(o.querySelector(".mount"), x, (x.steps || [])[0]);
    for (let i = 0; i < (x.steps || []).length; i += 4) {
      const part = x.steps.slice(i, i + 4), d = sheet("dec" + (x.dark ? " dark" : ""), part.map(s => `<section><div class="mount"></div><div class="cap"><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></div></section>`).join(""), x.color);
      d.querySelectorAll(".mount").forEach((e, k) => own(e, x, part[k]));
    }
    (x.sections || []).forEach(s => sheet("sec", `<div><h2>${esc(s.title)}</h2>${paras(s.text).map(t => `<p>${esc(t)}</p>`).join("")}</div>${s.image ? `<img src="${url(s.image)}" alt="">` : ""}`));
  });
  const L = C.projects.filter(x => x.kind === "link");
  if (L.length) sheet("more", `<h1>More work</h1><div class="rowl">${L.slice(0, 8).map(x => `<a href="${url(x.link)}"><img src="${url(x.image)}" alt=""><b>${esc(x.title)}</b>${esc(x.summary)}</a>`).join("")}</div>`);
  sheet("end", `<h1>${esc(P.name)}</h1><div>${paras(P.about).map(t => `<p class="lead">${esc(t)}</p>`).join("")}</div><dl>${C.experience.map(x => `<div><dt>${esc(x.when)}</dt><dd>${esc(x.what)}<br>${esc(x.where)}</dd></div>`).join("")}</dl><p class="ln">${P.email ? `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>` : ""}${[["LinkedIn", P.linkedin], ["Dribbble", P.dribbble], ["Behance", P.behance]].filter(a => a[1]).map(a => `<a href="${url(a[1])}">${a[0]}</a>`).join("")}</p>`);
  document.body.dataset.ready = "1";
});
