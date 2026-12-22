/* Shared helpers. All content is escaped before it goes into the page. */
window.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
window.url = s => { s = String(s || "").trim(); return /^(https?:|mailto:|data:(image|video)\/|blob:)/i.test(s) || !/^[^/?#]*:/.test(s) ? esc(s) : "#"; };
window.paras = s => String(s || "").split(/\n\s*\n/).filter(t => t.trim());
window.loadContent = () => window.CONTENT ? Promise.resolve(window.CONTENT) : fetch("content.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("content.json: " + r.status); return r.json(); }).then(c => window.CONTENT = c);
