/* A small parametric alphabet: B E H N A M drawn from six numbers. */
(function () {
  const BASE = { w: 34, r: 0.35, waist: 0.5, slant: 0, h: 225, hue: 230, pull: 0 };
  const LIMITS = { w: [8, 44], r: [0, 1], waist: [0.28, 0.72], slant: [-0.25, 0.25], h: [130, 290], hue: [0, 360] };
  const WIDTH = { B: 140, E: 125, H: 145, N: 150, A: 165, M: 185 };

  // Polyline with softened corners. A point may carry its own radius as a third value.
  function line(pts, r, closed) {
    const n = pts.length, out = [], f = v => v.toFixed(1);
    for (let i = 0; i < n; i++) {
      const c = pts[i];
      if (!closed && (i === 0 || i === n - 1)) { out.push((i ? "L" : "M") + f(c[0]) + " " + f(c[1])); continue; }
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      const la = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, lb = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
      const d = Math.min(c[2] == null ? r : c[2], la / 2, lb / 2);
      if (!d) { out.push((i ? "L" : "M") + f(c[0]) + " " + f(c[1])); continue; } // sharp corner
      const p = [c[0] + (a[0] - c[0]) * d / la, c[1] + (a[1] - c[1]) * d / la];
      const q = [c[0] + (b[0] - c[0]) * d / lb, c[1] + (b[1] - c[1]) * d / lb];
      out.push((i ? "L" : "M") + f(p[0]) + " " + f(p[1]) + "Q" + f(c[0]) + " " + f(c[1]) + " " + f(q[0]) + " " + f(q[1]));
    }
    return out.join("") + (closed ? "Z" : "");
  }

  // Returns { d, handles } in local units: x 0..W, y -h..0 (baseline at 0).
  function glyph(ch, p, scale) {
    const W = WIDTH[ch] * (scale || 1), H = p.h, m = -H * (1 - p.waist), t = -H;
    const sk = pt => [pt[0] - (pt[1] + H / 2) * p.slant, pt[1], pt[2]];
    const R = p.r * 60, L = (pts, r, c) => line(pts.map(sk), r, c);
    let d = "", hs = {};
    if (ch === "B") {
      const x = W * 0.88;
      d = L([[0, t, 0], [x, t], [x, m], [0, m, 0]], R + 12, true) + L([[0, m, 0], [W, m], [W, 0], [0, 0, 0]], R + 12, true);
      hs.night = [0, m];
    } else if (ch === "E") {
      d = L([[W, t], [0, t], [0, 0], [W, 0]], R) + L([[0, m], [W * 0.9, m]], 0);
      const at = (k, w) => w * 0.12 + w * 0.88 * (p[k] - LIMITS[k][0]) / (LIMITS[k][1] - LIMITS[k][0]);
      hs.hue = [at("hue", W), t]; hs.w = [at("w", W * 0.9), m]; hs.r = [at("r", W), 0];
    } else if (ch === "H") {
      d = L([[0, t], [0, 0]], 0) + L([[W, t], [W, 0]], 0) + L([[0, m], [W, m]], 0);
      hs.waist = [W / 2, m];
    } else if (ch === "N") {
      d = L([[0, 0], [0, t], [W, 0], [W, t]], R * 0.6);
      hs.slant = [W, t];
    } else if (ch === "A") {
      const y = m * 0.62, k = W / 2 * (-y / H);
      d = L([[0, 0], [W / 2, t], [W, 0]], R * 0.8) + L([[k + p.w * 0.35, y], [W - k - p.w * 0.35, y]], 0);
      hs.h = [W / 2, t + R * 0.16];
    } else if (ch === "M") {
      const v = -H * 0.38 + p.pull;
      d = L([[0, 0], [0, t], [W / 2, v], [W, t], [W, 0]], R * 0.6);
      hs.pull = [W / 2, v - R * 0.12];
    }
    for (const k in hs) hs[k] = sk(hs[k]);
    return { d, handles: hs, W };
  }

  // Fits a word to a width. Gaps follow the weight so letters never touch.
  function word(text, p, width) {
    const gap = p.w + 16, chars = [...text];
    const sum = chars.reduce((a, c) => a + WIDTH[c], 0);
    const k = (width - gap * (chars.length - 1) - p.w) / sum;
    let x = p.w / 2;
    return chars.map(c => { const g = glyph(c, p, k); g.x = x; g.ch = c; x += g.W + gap; return g; });
  }
  const stroke = p => `fill="none" stroke="currentColor" stroke-width="${p.w}" stroke-linejoin="${p.r > 0.5 ? "round" : "miter"}" stroke-linecap="${p.r > 0.5 ? "round" : "square"}"`;
  function wordSVG(text, p, width) {
    return `<svg viewBox="0 ${-p.h - p.w / 2} ${width} ${p.h + p.w + 8}" role="img" aria-label="${text}">` +
      word(text, p, width).map(g => `<path transform="translate(${g.x} 0)" d="${g.d}" ${stroke(p).replace("miter", "round")}/>`).join("") + "</svg>";
  }
  window.Type = { BASE, LIMITS, glyph, word, wordSVG, stroke };
})();
