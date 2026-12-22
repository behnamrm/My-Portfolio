/* The name as a living alphabet. Letters near the pointer grow tall and heavy;
   left alone, a slow wave passes through them. */
window.mountHero = function (el) {
  const svg = el.querySelector(".letters"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BASE = [140, 125, 145, 150, 165, 185], L = [..."BEHNAM"].map((c, i) => ({ c, i, a: .12, v: 0, x: 0 }));
  svg.innerHTML = L.map(() => "<path/>").join("");
  const paths = [...svg.children]; let W, H, narrow, figW, base, px = null, raf = 0, seen = true, dead = false;
  function size() {
    W = el.clientWidth; H = el.clientHeight; narrow = W < 760;
    const f = el.querySelector(".me"), Hf = f ? f.offsetHeight : 0; figW = f ? f.offsetWidth : 0;
    base = !f ? H * .6 : narrow ? f.offsetTop - 6 : H - Hf * .63;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); draw();
  }
  function draw() {
    const u = narrow ? W / 900 : W / 1400, gap = (narrow ? 20 : 26) * u, split = narrow || !figW ? 0 : figW * .56;
    const sides = split ? [[0, 1, 2], [3, 4, 5]] : [[0, 1, 2, 3, 4, 5]], room = (W - split) / sides.length;
    sides.forEach((ids, s) => {
      const stroke = i => (7 + L[i].a * 40) * u, grow = i => BASE[i] * (1 + L[i].a * .55);
      const free = room - ids.reduce((n, i) => n + stroke(i), 0) - gap * (ids.length - 1), sum = ids.reduce((n, i) => n + grow(i), 0);
      let x = s * (room + split);
      ids.forEach(i => {
        const o = L[i], w = stroke(i), width = free * grow(i) / sum, rest = narrow ? 300 * u : Math.min(base * .62, 250 * u + 30);
        const h = Math.min(base - w - 4, rest * (1 + o.a * .75));
        const g = Type.glyph(o.c, { w, r: .1 * u + o.a * .1, waist: .5 - o.a * .06, slant: 0, h, pull: 0 }, width / BASE[i]);
        o.x = x + w / 2 + width / 2;
        paths[i].setAttribute("d", g.d); paths[i].setAttribute("transform", `translate(${x + w / 2} ${base - w / 2})`); paths[i].setAttribute("stroke-width", w);
        x += width + w + gap;
      });
    });
  }
  function tick(t) {
    if (dead || !seen) { raf = 0; return; }
    L.forEach(o => {
      const near = px == null ? Math.pow(.5 + .5 * Math.sin(t / 1100 - o.i * .85), 5) * .6 : Math.exp(-Math.pow((px - o.x) / (W * .1), 2));
      o.v = (o.v + (near - o.a) * .05) * .8; o.a = Math.max(0, Math.min(1.15, o.a + o.v));
    });
    draw(); raf = requestAnimationFrame(tick);
  }
  const go = () => { if (!raf && !still && !dead) raf = requestAnimationFrame(tick); };
  const at = e => { px = e.clientX - el.getBoundingClientRect().left; if (still) { L.forEach(o => o.a = Math.exp(-Math.pow((px - o.x) / (W * .1), 2))); draw(); } };
  el.addEventListener("pointermove", at); el.addEventListener("pointerdown", e => { at(e); L.forEach(o => o.v += .12); });
  for (const n of ["pointerleave", "pointercancel"]) el.addEventListener(n, () => px = null);
  el.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") px = null; });
  const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) go(); }); io.observe(el);
  const ro = new ResizeObserver(size); ro.observe(el); const im = el.querySelector(".me"); if (im) im.addEventListener("load", size);
  size(); go();
  return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
};
