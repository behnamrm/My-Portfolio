/* A CMS with no server. It edits content.json, shows the real site as a live
   preview, and publishes text and pictures to GitHub as a single commit.
   The access key stays in this browser and is only sent to api.github.com. */
(function () {
  const $ = s => document.querySelector(s), K = window.CMS, form = $("#form"), site = $("#site");
  const el = (t, a, ...kids) => { const e = document.createElement(t); for (const k in a) k in e && k !== "list" ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...kids.filter(x => x != null)); return e; };
  const copy = o => JSON.parse(JSON.stringify(o));
  let C, live, files = {}, history = [], key = null, baseSha = null, open = new Set(["projects"]), ready = false, busy = false;

  /* ---------- Reading and writing values by path ---------- */
  const get = p => p.split(".").reduce((o, k) => o == null ? o : o[k], C);
  function put(p, v, o = {}) {
    const ks = p.split("."), last = ks.pop(), box = ks.reduce((a, k) => a[k] == null ? (a[k] = {}) : a[k], C);
    if (Object.is(box[last], v)) return;
    snap(p); box[last] = v; changed(o);
  }
  let lastSnap = "", lastAt = 0;
  function snap(tag) { const now = Date.now(); if (tag === lastSnap && now - lastAt < 1500) { lastAt = now; return; } lastSnap = tag; lastAt = now; history.push(copy(C)); if (history.length > 60) history.shift(); $("#undo").disabled = false; }
  const dirty = () => JSON.stringify(C) !== JSON.stringify(live);
  let saveT, sendT;
  function changed({ quiet, rebuild } = {}) {
    if (rebuild) build();
    if (!quiet) { clearTimeout(sendT); sendT = setTimeout(send, 250); }
    clearTimeout(saveT); saveT = setTimeout(() => store("draft", { C, files, live }).then(() => status(), () => status("This browser could not keep a draft. Publish before you close the page.", true)), 400);
    status();
  }
  function status(t, bad) { const s = $("#state"); s.textContent = t || (dirty() ? "Unpublished changes, kept in this browser" : "Everything is published"); s.className = bad ? "bad" : ""; $("#publish").disabled = busy || !dirty(); $("#discard").disabled = busy || !dirty(); }

  /* ---------- Draft storage ---------- */
  function store(name, v) {
    return new Promise((ok, no) => { const r = indexedDB.open("portfolio-cms", 1); r.onupgradeneeded = () => r.result.createObjectStore("k"); r.onerror = () => no(r.error);
      r.onsuccess = () => { const t = r.result.transaction("k", v === undefined ? "readonly" : "readwrite"), o = t.objectStore("k"), q = v === undefined ? o.get(name) : v === null ? o.delete(name) : o.put(v, name); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = t.onabort = () => no(t.error); }; });
  }

  /* ---------- Preview ---------- */
  // New pictures are not on the site yet, so the preview gets their data instead of their path.
  const forPreview = () => JSON.parse(JSON.stringify(C), (k, v) => typeof v === "string" && files[v] ? files[v] : v);
  const post = m => ready && site.contentWindow.postMessage(m, self.origin === "null" ? "*" : self.origin);
  const send = () => post({ content: forPreview() });
  addEventListener("message", e => {
    if (e.source !== site.contentWindow || e.origin !== self.origin || !e.data || e.data.from !== "preview") return;
    const m = e.data;
    if (m.ready) { ready = true; send(); post({ editing: $("#inline").checked }); }
    if (m.path && typeof get(m.path) === "string") { put(m.path, String(m.value), { quiet: true }); const f = form.querySelector(`[data-p="${CSS.escape(m.path)}"]`); if (f) f.value = m.value; }
    if (m.image && get(m.image) !== undefined) choose(m.image, "image");
  });
  function fit() { const w = +$(".sizes [aria-pressed=true]").dataset.w, b = $(".frame"), k = Math.min(1, b.clientWidth / w); site.style.width = w + "px"; site.style.height = b.clientHeight / k + "px"; site.style.transform = `scale(${k}) translateX(-50%)`; }
  new ResizeObserver(fit).observe($(".frame"));

  /* ---------- Form ---------- */
  const slugify = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const fresh = (s, n) => { const has = v => C.projects.some((p, i) => i !== n && p.slug === v); let b = slugify(s) || "project", v = b, i = 2; while (has(v)) v = `${b}-${i++}`; return v; };
  const row = (label, input, help) => el("label", { className: "fld" }, el("span", { textContent: label }), input, help ? el("small", { textContent: help }) : null);
  const text = (p, label, help, type) => { const i = el("input", { type: type || "text", value: get(p) ?? "" }); i.dataset.p = p; i.oninput = () => put(p, i.value); return row(label, i, help); };
  const area = (p, label, help) => { const i = el("textarea", { value: get(p) ?? "" }); i.dataset.p = p; i.oninput = () => put(p, i.value); return row(label, i, help); };
  const pick = (p, label, opts, o) => { const i = el("select", {}, ...opts.map(a => el("option", { value: a[0], textContent: a[1] }))); i.value = get(p) ?? ""; i.onchange = () => put(p, i.value, o); return row(label, i); };
  const check = (p, label) => { const i = el("input", { type: "checkbox", checked: !!get(p) }); i.onchange = () => put(p, i.checked); return el("label", { className: "chk" }, i, label); };
  const color = (p, label) => { const i = el("input", { type: "color", value: get(p) || "#d8dfe6" }); i.oninput = () => put(p, i.value); return row(label, i); };
  function media(p, label, kind = "image", help) {
    const v = get(p), src = v && (files[v] || (/^https?:/.test(v) ? v : window.INLINE && window.INLINE[v] || (v.startsWith("data:") ? v : K.site + v)));
    const view = !v ? el("span", { className: "no" }) : kind === "video" ? el("video", { src, muted: true }) : el("img", { src, alt: "" });
    return el("div", { className: "fld" }, el("span", { textContent: label }), el("div", { className: "pic" }, view, el("div", {}, el("button", { type: "button", textContent: v ? "Replace" : "Choose file", onclick: () => choose(p, kind) }), v ? el("button", { type: "button", textContent: "Remove", onclick: () => put(p, "", { rebuild: true }) }) : null)), help ? el("small", { textContent: help }) : null);
  }
  function list(p, name, title, fields, make, o = {}) {
    const items = get(p) || [];
    const change = fn => { snap("list" + Date.now()); if (!get(p)) put(p, []); fn(get(p)); changed({ rebuild: true }); };
    const swap = (i, j) => change(a => { [a[i], a[j]] = [a[j], a[i]]; const A = `${p}.${i}`, B = `${p}.${j}`; open = new Set([...open].map(k => k === A || k.startsWith(A + ".") ? B + k.slice(A.length) : k === B || k.startsWith(B + ".") ? A + k.slice(B.length) : k)); });
    const drop = s => { const pre = p + "."; open = new Set([...open].filter(k => !k.startsWith(pre)).concat(s ? [s] : [])); };
    return el("div", {}, ...items.map((it, i) => {
      const q = `${p}.${i}`, box = el("div", { className: "in" }), d = el("details", { open: open.has(q) }, el("summary", { textContent: title(it, i) || `New ${name}` }), box);
      const fill = () => { if (box.childElementCount) return; box.append(...fields(q, it, i).filter(Boolean), el("div", { className: "tools" },
        el("button", { type: "button", textContent: "Move up", disabled: !i, onclick: () => swap(i, i - 1) }), el("button", { type: "button", textContent: "Move down", disabled: i === items.length - 1, onclick: () => swap(i, i + 1) }),
        o.dup ? el("button", { type: "button", textContent: "Duplicate", onclick: () => change(a => { const c = copy(it); c.title += " copy"; c.slug = fresh(c.title); a.splice(i + 1, 0, c); drop(`${p}.${i + 1}`); }) }) : null,
        el("button", { type: "button", className: "del", textContent: "Delete", onclick: () => { change(a => { a.splice(i, 1); drop(); }); status(`Deleted. Press Undo to bring it back.`); } }))); };
      if (d.open) fill();
      d.ontoggle = () => { if (d.open) { open.add(q); fill(); if (p === "projects" && it.kind !== "link") post({ go: "/" + it.slug }); } else open.delete(q); };
      return d;
    }), el("button", { type: "button", className: "add", textContent: `Add ${name}`, onclick: () => change(a => { a.push(make()); open.add(`${p}.${a.length - 1}`); }) }));
  }
  const part = (id, title, ...kids) => { const d = el("details", { open: open.has(id) }, el("summary", { textContent: title }), el("div", { className: "in" }, ...kids.filter(Boolean))); d.ontoggle = () => d.open ? open.add(id) : open.delete(id); return d; };

  const KINDS = [["pictures", "Pictures, one for each step"], ["screens", "Phone or desktop screens"], ["video", "Video"], ["embed", "Figma or other prototype link"], ["prototype", "Coded prototype"], ["link", "Only a link to another site"]];
  const MOMENTS = { habits: [["start", "Habits, one session left"], ["done", "Habits, day complete"], ["challenge", "Challenges"]], detris: [["menu", "Menu"], ["game", "Game"], ["quiz", "Quiz"]] };
  function project(q, x, n) {
    const re = { rebuild: true }, isLink = x.kind === "link";
    const title = text(q + ".title", "Title"); title.querySelector("input").onchange = e => { if (/^(new-project|project)(-\d+)?$/.test(x.slug) || !x.slug) { put(q + ".slug", fresh(e.target.value, n)); post({ go: "/" + x.slug }); } };
    const stepFields = s => [text(s + ".title", "Heading"), area(s + ".text", "Text"),
      x.kind === "prototype" ? pick(s + ".moment", "Show in the prototype", MOMENTS[x.proto] || []) : null,
      x.kind === "screens" && !x.wide ? text(s + ".screen", "Show screen number", "", "number") : null,
      x.kind === "screens" && x.wide ? text(s + ".zoom", "Zoom", "Three numbers: across %, down %, size. 50 50 1 is the whole picture.") : null,
      x.kind === "video" ? text(s + ".at", "Jump to second", "", "number") : null,
      media(s + ".image", x.kind === "pictures" ? "Picture" : "Use a picture instead (optional)")];
    return [title, area(q + ".summary", "One line summary"),
      el("div", { className: "grp" }, el("span", { className: "lbl", textContent: "Show under" }), ...C.filters.map(f => { const i = el("input", { type: "checkbox", checked: (x.groups || []).includes(f.id) }); i.onchange = () => put(q + ".groups", C.filters.map(k => k.id).filter(k => k === f.id ? i.checked : (x.groups || []).includes(k)).concat((x.groups || []).filter(k => !C.filters.some(a => a.id === k)))); return el("label", { className: "chk" }, i, f.label); })),
      pick(q + ".kind", "Type", KINDS.filter(k => k[0] !== "prototype" || x.kind === "prototype"), re),
      isLink || x.kind === "pictures" ? media(q + ".image", "Main picture") : null,
      x.kind === "screens" ? el("div", {}, check(q + ".wide", "Desktop screen (uses the first picture)"), el("span", { className: "lbl", textContent: "Screens" }), list(q + ".screens", "screen", (s, i) => `${i + 1}. ${s.alt || "Screen"}`, s => [media(s + ".src", "Picture"), text(s + ".alt", "Description", "Read aloud to people who can’t see it.")], () => ({ src: "", alt: "" }))) : null,
      x.kind === "video" ? el("div", {}, media(q + ".src", "Video file", "video", "MP4, up to 25 MB."), media(q + ".poster", "Still picture")) : null,
      x.kind === "embed" ? text(q + ".src", "Embed link", "In Figma: Share, Get embed code, then copy the address in quotes.") : null,
      isLink ? null : media(q + ".cover", "Picture in the project list (optional)"),
      text(q + ".link", isLink ? "Link" : "Link to more (optional)", "", "url"), isLink ? null : text(q + ".linkLabel", "Link text"),
      isLink ? null : color(q + ".color", "Background colour"), isLink ? null : check(q + ".dark", "Light text on the background colour"),
      isLink ? null : part(q + "/story", "Problem and result", area(q + ".problem", "The problem"), area(q + ".outcome", "What changed", "Hidden while empty."), text(q + ".hint", "Hint under the prototype")),
      isLink ? null : part(q + "/facts", "Facts", list(q + ".facts", "fact", f => `${f.label}: ${f.text}`, f => [text(f + ".label", "Label"), text(f + ".text", "Text")], () => ({ label: "Role", text: "" }))),
      isLink ? null : part(q + "/q", "Question (interactive version)", text(q + ".question.q", "Question", "Leave empty to skip the question."), list(q + ".question.options", "answer", o => o.a, o => [text(o + ".a", "Answer"), area(o + ".reply", "Reply after choosing it"), pick(o + ".show", "Then show the picture from", [["", "No change"], ...(x.steps || []).map((s, i) => [i + 1, `Step ${i + 1}: ${s.title}`])])], () => ({ a: "", reply: "", show: "" }))),
      isLink ? null : part(q + "/steps", "Steps (both versions)", list(q + ".steps", "step", (s, i) => `${i + 1}. ${s.title}`, stepFields, () => ({ title: "", text: "", image: "" }))),
      isLink ? null : part(q + "/sections", "Extra sections (full version only)", list(q + ".sections", "section", s => s.title || (s.text || "").slice(0, 40), s => [text(s + ".title", "Heading"), area(s + ".text", "Text", "Leave an empty line between paragraphs."), media(s + ".image", "Picture"), text(s + ".alt", "Picture description")], () => ({ title: "", text: "", image: "", alt: "" }))),
      isLink ? null : text(q + ".slug", "Web address", "Changing this breaks links people already have.")];
  }
  function build() {
    const y = form.scrollTop; form.replaceChildren(
      el("h2", { textContent: "Projects" }), list("projects", "project", x => x.title, project, () => ({ slug: fresh("New project"), title: "New project", summary: "", groups: [C.filters[0] ? C.filters[0].id : ""], kind: "pictures", image: "", color: "#d8dfe6", dark: false, hint: "", facts: [], problem: "", question: { q: "", options: [] }, steps: [], sections: [], outcome: "", linkLabel: "", link: "" }), { dup: true }),
      el("h2", { textContent: "Page" }),
      part("person", "First screen", text("person.name", "Name"), text("person.role", "Role"), area("person.intro", "Short text"), media("person.photo", "Photo", "image", "A cut-out PNG or WebP with a transparent background fits the lettering best.")),
      part("about", "About and contact", area("person.about", "About you", "Leave an empty line between paragraphs."), text("person.email", "Email"), text("person.linkedin", "LinkedIn", "", "url"), text("person.dribbble", "Dribbble", "", "url"), text("person.behance", "Behance", "", "url")),
      part("exp", "Experience and education", list("experience", "entry", x => `${x.when}: ${x.what}`, x => [text(x + ".when", "When"), text(x + ".what", "What"), area(x + ".where", "Where and details")], () => ({ when: "", what: "", where: "" }))),
      part("extras", "Tools and languages", list("extras", "line", x => x.label, x => [text(x + ".label", "Label"), area(x + ".text", "Text")], () => ({ label: "", text: "" }))),
      part("filters", "Project filters", el("p", { textContent: "The first filter is the one visitors see when they arrive." }), list("filters", "filter", x => x.label, x => [text(x + ".label", "Name")], () => ({ id: "f" + Date.now().toString(36), label: "New filter" }))));
    form.scrollTop = y;
  }

  /* ---------- Pictures and videos ---------- */
  let target = null; const file = $("#file");
  function choose(p, kind) { target = p; file.accept = kind === "video" ? "video/mp4,video/webm" : "image/*"; file.value = ""; file.click(); }
  const asData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
  file.onchange = async () => {
    const f = file.files[0], p = target; if (!f) return;
    try {
      let blob = f; const video = f.type.startsWith("video/");
      if (!video && !f.type.startsWith("image/")) throw new Error("Please choose a picture or an MP4 video.");
      if (!video && !/svg|gif/.test(f.type)) {   // shrink large photos so the site stays fast
        const bmp = await createImageBitmap(f).catch(() => { throw new Error("This browser can’t read that picture. Try JPG, PNG or WebP."); }), k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height)), c = el("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
        c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); const out = await new Promise(r => c.toBlob(r, "image/webp", .88)); if (out && (k < 1 || out.size < f.size)) blob = out;
      }
      if (blob.size > 25e6) throw new Error("That file is larger than 25 MB. Please make it smaller first.");
      const ext = { "image/webp": "webp", "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/svg+xml": "svg", "image/avif": "avif", "video/mp4": "mp4", "video/webm": "webm" }[blob.type]; if (!ext) throw new Error("That file type is not supported.");
      const path = `media/uploads/${(slugify(f.name.replace(/\.[^.]+$/, "")) || "file").slice(0, 40)}-${Date.now().toString(36)}.${ext}`;
      files[path] = await asData(blob); put(p, path, { rebuild: true });
    } catch (e) { status(e.message, true); }
  };

  /* ---------- GitHub ---------- */
  const repo = `/repos/${K.owner}/${K.repo}`;
  async function gh(path, body, method) {
    let r; try { r = await fetch("https://api.github.com" + path, { method: method || (body ? "POST" : "GET"), cache: "no-store", headers: { Authorization: "Bearer " + key, Accept: "application/vnd.github+json" }, body: body && JSON.stringify(body) }); }
    catch { throw new Error("GitHub could not be reached. Check your connection."); }
    if (r.ok) return r.json();
    const e = new Error(r.status === 401 ? "GitHub did not accept the key. It may have expired." : r.status === 403 || r.status === 404 ? "The key can’t open this repository. It needs Contents: Read and write for " + K.repo + "." : r.status === 409 || r.status === 422 ? "GitHub refused the change because something else was saved at the same time. Try again." : "GitHub returned an error (" + r.status + ")."); e.code = r.status; throw e;
  }
  const decode = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), c => c.charCodeAt(0)));
  const remote = () => gh(`${repo}/contents/content.json?ref=${encodeURIComponent(K.branch)}`);
  async function connect(k) {
    key = k; try {
      const r = await remote(), now = JSON.parse(decode(r.content)), clean = !dirty(), same = JSON.stringify(now) === JSON.stringify(live);
      if (clean) { C = copy(now); live = now; history = []; build(); send(); baseSha = r.sha; } else if (same) baseSha = r.sha; else baseSha = "moved";
      $("#connect").textContent = "Disconnect"; status();
    } catch (e) { key = null; throw e; }
  }
  const dlg = $("#dlg");
  function askKey(then) {
    const i = el("input", { type: "password", autocomplete: "off", spellcheck: false }), keep = el("input", { type: "checkbox" }), say = el("p", { role: "alert" }), ok = el("button", { type: "button", className: "pri", textContent: "Connect" });
    ok.onclick = async () => { if (!i.value.trim()) return i.focus(); ok.disabled = true; say.textContent = "Connecting…"; try { await connect(i.value.trim()); sessionStorage.setItem("cms-key", key); if (keep.checked) localStorage.setItem("cms-key", key); dlg.close(); if (then) then(); } catch (e) { say.textContent = e.message; ok.disabled = false; } };
    i.onkeydown = e => { if (e.key === "Enter") ok.click(); };
    dlg.replaceChildren(el("h2", { textContent: "Connect GitHub" }), el("p", { textContent: "The editor saves to your repository with an access key that only you have." }),
      el("ol", {}, el("li", {}, el("a", { href: "https://github.com/settings/personal-access-tokens/new", target: "_blank", rel: "noopener", textContent: "Create a fine-grained key on GitHub" })), el("li", { textContent: `Under Repository access, choose Only select repositories, then ${K.repo}.` }), el("li", { textContent: "Under Permissions, set Contents to Read and write." }), el("li", { textContent: "Copy the key and paste it here." })),
      row("Access key", i), el("label", { className: "chk" }, keep, "Remember on this computer (only on your own)"), say, el("div", { className: "tools" }, el("button", { type: "button", textContent: "Cancel", onclick: () => dlg.close() }), ok));
    dlg.showModal(); i.focus();
  }
  function confirmBox(title, body, yes, fn) { dlg.replaceChildren(el("h2", { textContent: title }), el("p", { textContent: body }), el("div", { className: "tools" }, el("button", { type: "button", textContent: "Cancel", onclick: () => dlg.close() }), el("button", { type: "button", className: "pri", textContent: yes, onclick: () => { dlg.close(); fn(); } }))); dlg.showModal(); }

  async function publish(force) {
    if (!key) return askKey(() => publish());
    if (busy) return;
    const seen = new Set(), bad = C.projects.find(p => p.kind !== "link" && (!p.slug || p.slug !== slugify(p.slug) || seen.has(p.slug) || !seen.add(p.slug)));
    if (bad) return status(`“${bad.title}” needs its own web address: small letters, numbers and dashes.`, true);
    busy = true; status("Publishing…");
    try {
      const head = (await gh(`${repo}/git/ref/heads/${K.branch}`)).object.sha, now = await remote();
      if (now.sha !== baseSha && !force) { busy = false; status(); return confirmBox("The site changed since you started", "Someone, or another browser, published a different version. Publishing now replaces its text with yours. The old version stays in GitHub’s history.", "Publish mine", () => publish(true)); }
      const sent = copy(C), body = JSON.stringify(sent, null, 2) + "\n", used = Object.keys(files).filter(p => body.includes(JSON.stringify(p))), tree = [{ path: "content.json", mode: "100644", type: "blob", content: body }];
      for (const p of used) { status(`Uploading ${tree.length} of ${used.length}…`); tree.push({ path: p, mode: "100644", type: "blob", sha: (await gh(`${repo}/git/blobs`, { content: files[p].split(",")[1], encoding: "base64" })).sha }); }
      const base = (await gh(`${repo}/git/commits/${head}`)).tree.sha, t = await gh(`${repo}/git/trees`, { base_tree: base, tree }), c = await gh(`${repo}/git/commits`, { message: "Update content from the editor", tree: t.sha, parents: [head] });
      await gh(`${repo}/git/refs/heads/${K.branch}`, { sha: c.sha, force: false }, "PATCH");
      live = sent; baseSha = t.tree && (t.tree.find(f => f.path === "content.json") || {}).sha; busy = false;
      await store("draft", { C, files, live }).catch(() => {}); status(dirty() ? "" : "Published. The site updates in about a minute.");
    } catch (e) { busy = false; status(); status(e.message + " Your changes are still here.", true); }
  }

  /* ---------- Buttons and start ---------- */
  $("#publish").onclick = () => publish();
  $("#connect").onclick = () => { if (!key) return askKey(); key = baseSha = null; sessionStorage.removeItem("cms-key"); localStorage.removeItem("cms-key"); $("#connect").textContent = "Connect GitHub"; status(); };
  $("#undo").onclick = () => { if (!history.length) return; C = history.pop(); lastSnap = ""; $("#undo").disabled = !history.length; changed({ rebuild: true }); };
  $("#discard").onclick = () => confirmBox("Discard all unpublished changes?", "The editor goes back to the published version.", "Discard changes", () => { snap("discard" + Date.now()); C = copy(live); changed({ rebuild: true }); });
  $("#inline").onchange = e => post({ editing: e.target.checked });
  $(".sizes").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelectorAll(".sizes button").forEach(o => o.setAttribute("aria-pressed", o === b)); fit(); };
  $(".view").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelectorAll(".view button").forEach(o => o.setAttribute("aria-pressed", o === b)); $(".cols").classList.toggle("show-prev", b.dataset.v === "prev"); };
  addEventListener("beforeunload", e => { if (busy) e.preventDefault(); });
  (async () => {
    try {
      const now = window.CONTENT || await fetch(K.site + "content.json", { cache: "no-store" }).then(r => { if (!r.ok) throw 0; return r.json(); });
      const d = await store("draft").catch(() => null);
      C = copy(now); live = now;
      if (d && d.C && JSON.stringify(d.C) !== JSON.stringify(d.live)) { C = d.C; files = d.files || {}; live = d.live; }   // unpublished work wins
      build(); status();
      if (window.SITE_HTML) site.srcdoc = window.SITE_HTML; else site.src = K.site + "index.html?preview";
      const k = sessionStorage.getItem("cms-key") || localStorage.getItem("cms-key"); if (k) await connect(k);
    } catch (e) { status(e && e.message ? e.message : "The content could not be loaded. Reload the page.", true); }
  })();
})();
