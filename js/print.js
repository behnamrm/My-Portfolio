/* Lays the same content out as 16:9 sheets. tools/make-pdf.mjs prints this page. */
(function () {
  const C = window.CONTENT, P = C.person, sheet = (cls, html, style) => { const s = document.createElement("section"); s.className = "sheet " + cls; s.innerHTML = html; if (style) s.style = style; document.body.append(s); return s; };
  sheet("cover", `<div class="row"><p><b>${P.role}</b></p><p>${P.city}</p></div>${Type.wordSVG(P.name.toUpperCase(), Type.BASE, 1080)}<p class="lede">${P.pdfIntro}</p>`);
  C.projects.forEach(x => {
    const film = x.kind !== "prototype";
    const o = sheet("over", `<div class="txt"><h1>${x.title}</h1><p class="lede">${x.summary}</p><p>${x.problem}</p><dl>${Object.entries(x.facts).map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join("")}</dl><p><b>Result</b><br>${x.outcome}</p>${x.sample ? `<p><span class="sample">Sample project</span></p>` : ""}</div><div class="stage" style="--stage:${x.color}"><div class="mount"></div></div>`);
    const m = o.querySelector(".mount");
    if (film && x.poster) m.innerHTML = `<img class="film" src="${x.poster}" alt="">`;
    else { const a = mountProject(m, film ? { kind: "video" } : x); if (!film) a.set(x.decisions[0].state); }
    const d = sheet("dec" + (x.slug === "night-bus" ? " dark" : ""), x.decisions.map(s => `<section><div class="mount"></div><div><h2>${s.title}</h2><p>${s.text}</p></div></section>`).join(""), `background:${x.color}`);
    if (!film) d.querySelectorAll(".mount").forEach((e, i) => mountProject(e, x).set(x.decisions[i].state));
    else d.style.alignItems = "center";
  });
  const l = [P.email, P.dribbble, P.behance, P.linkedin].filter(Boolean);
  sheet("end", `<h1>${P.name}</h1><div>${P.about.map(t => `<p class="lede">${t}</p>`).join("")}</div><dl>${C.experience.map(x => `<div><dt>${x.when}</dt><dd>${x.what}<br>${x.where}</dd></div>`).join("")}</dl><p>${l.length ? l.map(a => `<a href="${a.includes("@") && !a.includes("/") ? "mailto:" : ""}${a}">${a}</a>`).join("&emsp;") : "[Your email and links]"}</p>`);
})();
