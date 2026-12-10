/* DEVELOPMENT ONLY. Backup / restore / final-website export. No libraries, no network, works offline.
   Option A  Backup.exportFull()  -> complete development backup (data + media + the whole project incl. dashboard)
   Option B  Backup.exportSite()  -> separate, dashboard-free production website
   Restore   Backup.parse(file) / Backup.apply(parsed)                                                       */
(function () {
const A = AEC, enc = new TextEncoder(), dec = new TextDecoder();
const ck = (ok, en, ar, warn) => ({ ok: !!ok, en, ar: ar || en, warn: !!warn });
const passes = checks => checks.every(x => x.ok || x.warn);

/* ------------------------------------------------------------------ ZIP engine */
const CT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })();
const crc32 = b => { let c = -1; for (let i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 };
const dosNow = () => { const d = new Date(); return { t: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), d: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() } };

function zip(files) {                       // files: [{name, data:Uint8Array}] -> Blob (store method, UTF-8 names, valid DOS dates)
  if (files.length > 65535) throw new Error('Too many files for a ZIP archive');
  const now = dosNow(), parts = [], cd = []; let off = 0, cs = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), c = crc32(f.data), n = f.data.length;
    if (n >= 0xFFFFFFFF || off >= 0xFFFFFFFF) throw new Error('Archive too large (4 GB limit)');
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(8, 0, true);
    h.setUint16(10, now.t, true); h.setUint16(12, now.d, true); h.setUint32(14, c, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nm.length, true);
    parts.push(h.buffer, nm, f.data);
    const d = new DataView(new ArrayBuffer(46));
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(10, 0, true);
    d.setUint16(12, now.t, true); d.setUint16(14, now.d, true); d.setUint32(16, c, true); d.setUint32(20, n, true); d.setUint32(24, n, true); d.setUint16(28, nm.length, true); d.setUint32(42, off, true);
    cd.push(d.buffer, nm); cs += 46 + nm.length; off += 30 + nm.length + n;
  }
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, e.buffer], { type: 'application/zip' });
}
async function inflate(u8) {
  if (typeof DecompressionStream == 'undefined') throw new Error('This browser cannot read compressed ZIP files – use a backup created by this dashboard');
  const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter();
  w.write(u8).catch(() => {}); w.close().catch(() => {});
  return new Uint8Array(await new Response(ds.readable).arrayBuffer());
}
async function unzip(buf) {                 // ArrayBuffer -> { name: Uint8Array }; stored + deflate, CRC-checked
  const v = new DataView(buf), u = new Uint8Array(buf); let e = -1;
  for (let i = buf.byteLength - 22; i >= 0 && i > buf.byteLength - 70000; i--) if (v.getUint32(i, true) == 0x06054b50) { e = i; break }
  if (e < 0) throw new Error('Not a valid ZIP file');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = {};
  for (let i = 0; i < n; i++) {
    if (v.getUint32(p, true) != 0x02014b50) throw new Error('Corrupted ZIP');
    const m = v.getUint16(p + 10, true), crc = v.getUint32(p + 16, true), cz = v.getUint32(p + 20, true), uz = v.getUint32(p + 24, true),
      nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
    const name = dec.decode(u.subarray(p + 46, p + 46 + nl)).replace(/\\/g, '/');
    p += 46 + nl + xl + cl;
    if (name.endsWith('/')) continue;                                         // folder entry
    if (name.startsWith('/') || name.split('/').includes('..')) throw new Error('Unsafe path in ZIP: ' + name);
    const ds = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
    let data;
    if (m === 0) data = u.slice(ds, ds + uz);
    else if (m === 8) data = await inflate(u.subarray(ds, ds + cz));
    else throw new Error('Unsupported ZIP compression method in ' + name);
    if (data.length !== uz || crc32(data) !== crc) throw new Error('Corrupted file inside ZIP: ' + name);
    out[name] = data;
  }
  return out;
}
const download = (blob, name) => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.style.display = 'none';
  document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href) }, 60000);
};

/* ------------------------------------------------------------------ helpers */
const text = u8 => dec.decode(u8), bytes = s => enc.encode(s);
const b64e = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s) };
const b64d = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u };
const stamp = () => new Date().toISOString().slice(0, 10);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif', 'image/bmp': 'bmp', 'application/pdf': 'pdf' };
const ext = m => { if (TYPES[(m.type || '').toLowerCase()]) return TYPES[m.type.toLowerCase()]; const e = String(m.name || '').split('.').pop().toLowerCase(); return /^[a-z0-9]{1,5}$/.test(e) && e !== String(m.name || '').toLowerCase() ? e : 'bin' };
const mpath = (id, m) => 'media/' + (/^image\//.test(m.type || '') ? 'images' : 'documents') + '/' + String(id).replace(/[^A-Za-z0-9_-]/g, '_') + '.' + ext(m);

/* ------------------------------------------------------------------ project sources (for the project copy / the public site) */
const PUBLIC_FILES = ['css/style.css', 'js/store.js', 'js/app.js', 'assets/logos/AEC-logo.jpeg'];
const DEV_FILES = ['index.html', 'README.md', 'css/style.css', 'css/dashboard.css', 'js/store.js', 'js/app.js', 'js/media-db.js', 'js/backup.js', 'js/dashboard.js', 'assets/logos/AEC-logo.jpeg', 'tools/build-sources.mjs'];
let emb = null;
async function embedded() {                 // js/sources.js is a generated copy of the project files; it is what makes exports possible under file://
  if (emb) return emb;
  if (!window.AEC_SOURCES) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/sources.js'; s.onload = res; s.onerror = () => rej(new Error('js/sources.js is missing – run "node tools/build-sources.mjs" or open the site through a web server')); document.head.appendChild(s) });
  return emb = window.AEC_SOURCES || {};
}
async function readSource(path) {
  if (location.protocol != 'file:') try { const r = await fetch(path, { cache: 'no-store' }); if (r.ok) return new Uint8Array(await r.arrayBuffer()) } catch (e) {}
  const S = await embedded(); if (S[path] != null) return b64d(S[path]);
  throw new Error('Project file not available: ' + path);
}
const makeSourcesJs = files => '/* GENERATED copy of the project files (used by the dashboard exports under file://). Regenerate: node tools/build-sources.mjs */\nwindow.AEC_SOURCES=' + JSON.stringify(Object.fromEntries(files.map(f => [f.name, b64e(f.data)]))) + ';\n';
async function readAll(list) { const out = []; for (const name of list) out.push({ name, data: await readSource(name) }); return out }

function publicIndex(html) {
  const a = html.replace(/<!--DEV-ONLY-START-->[\s\S]*?<!--DEV-ONLY-END-->/g, '').replace('<!--DATA-HOOK-->', '<script src="data/site-data.js"></script>');
  if (a === html || !a.includes('data/site-data.js') || /dashboard|backup|sources\.js|DEV-ONLY/i.test(a)) throw new Error('index.html cannot be converted to a public page');
  return a;
}

/* ------------------------------------------------------------------ collect current state */
async function collect() {
  const D = A.get(), rows = await A.allMedia(), have = new Map(rows.map(m => [m.id, m]));
  const refs = A.refs(D), missing = refs.filter(r => A.isMedia(r.ref) && !have.has(r.ref));
  return { D, rows, have, refs, missing };
}
const fileOf = async m => new Uint8Array(await m.blob.arrayBuffer());

/* ------------------------------------------------------------------ OPTION A: full backup */
async function exportFull() {
  const c = await collect(), files = [], meta = {}, created = new Date().toISOString();
  files.push({ name: 'data.json', data: bytes(JSON.stringify(c.D, null, 1)) });
  for (const m of c.rows) { const path = mpath(m.id, m); meta[m.id] = { path, type: m.type || '', name: m.name || '', size: m.blob.size }; files.push({ name: path, data: await fileOf(m) }) }
  files.push({ name: 'media.json', data: bytes(JSON.stringify(meta, null, 1)) });
  files.push({ name: 'backup-manifest.json', data: bytes(JSON.stringify({ app: 'AEC website', kind: 'full-backup', version: 2, created, counts: { projects: c.D.projects.length, certificates: c.D.certs.length, stats: c.D.stats.length, contacts: c.D.contacts.length, media: c.rows.length } }, null, 1)) });
  const src = await readAll(DEV_FILES);
  for (const f of src) files.push({ name: 'project/' + f.name, data: f.data });
  files.push({ name: 'project/js/sources.js', data: bytes(makeSourcesJs(src)) });
  files.push({ name: 'RESTORE.txt', data: bytes(RESTORE) });
  const blob = zip(files), name = 'aec-full-backup-' + stamp() + '.zip';
  const checks = await verifyFull(blob, c, meta);
  if (c.missing.length) checks.push(ck(false, 'WARNING: some content points to media that is not stored in this browser (they cannot be backed up): ' + c.missing.map(m => m.where).join('; '), 'تحذير: بعض المحتوى يشير إلى ملفات غير موجودة في هذا المتصفح: ' + c.missing.map(m => m.where).join('؛ '), true));
  return { ok: passes(checks), blob, name, checks, size: blob.size, media: c.rows.length, missing: c.missing };
}
async function verifyFull(blob, c, meta) {
  const k = []; let z;
  try { z = await unzip(await blob.arrayBuffer()); k.push(ck(true, 'ZIP re-opened and every file passed its CRC check (' + Object.keys(z).length + ' files)', 'تمت إعادة فتح الملف والتحقق من سلامة كل ملف (' + Object.keys(z).length + ' ملف)')) }
  catch (e) { return [ck(false, 'ZIP is invalid: ' + e.message)] }
  k.push(ck(z['data.json'] && same(JSON.parse(text(z['data.json'])), c.D), 'data.json equals the current website content (Arabic + English text, settings, statistics, projects, contacts, certificates, colors)', 'data.json مطابق للمحتوى الحالي (النصوص العربية والإنجليزية والإعدادات والإحصائيات والمشاريع والتواصل والشهادات والألوان)'));
  const bad = []; for (const m of c.rows) { const e = z[meta[m.id].path]; if (!e || e.length !== m.blob.size) bad.push(m.id) }
  k.push(ck(!bad.length, 'All ' + c.rows.length + ' uploaded media files (images + documents) are inside media/ with correct sizes' + (bad.length ? ' – PROBLEM: ' + bad.join(', ') : ''), 'كل ملفات الوسائط (' + c.rows.length + ') داخل مجلد media بأحجام صحيحة'));
  const proj = ['project/index.html', 'project/js/dashboard.js', 'project/js/media-db.js', 'project/js/backup.js', 'project/js/app.js', 'project/css/dashboard.css', 'project/assets/logos/AEC-logo.jpeg', 'project/js/sources.js'];
  k.push(ck(proj.every(f => z[f]), 'The development project (including the dashboard) is inside project/', 'المشروع التطويري (بما فيه لوحة التحكم) داخل مجلد project'));
  return k;
}
const RESTORE = `AEC - FULL BACKUP (development environment)

Contents
  data.json               all website data (AR + EN text, settings, statistics, projects, contacts, certificates, colors)
  media.json + media/     every uploaded image / PDF, linked to the data by id
  project/                the complete development website including the admin dashboard
  backup-manifest.json    summary

Restore on a fresh machine / browser
  1. Extract this ZIP (keep the original ZIP file too).
  2. Open project/index.html in Chrome or Edge (or serve the project/ folder).
  3. Click the dashed dashboard button in the sidebar -> Backup -> "Import backup" and choose THIS ZIP (the original, un-extracted file).
  4. Confirm. All content, images, documents, colors and settings are restored.
`;

/* ------------------------------------------------------------------ OPTION B: final website (no dashboard) */
async function exportSite(opt) {
  opt = opt || {};
  const c = await collect();
  if (c.missing.length && !opt.allowMissing) return { ok: false, needConfirm: true, missing: c.missing, checks: [] };
  const D = JSON.parse(JSON.stringify(c.D)), miss = new Set(c.missing.map(m => m.ref));
  if (miss.size) {                                           // only the exported COPY is touched, never the development data
    if (miss.has(D.settings.logo)) D.settings.logo = A.defaults().settings.logo;
    D.projects.forEach(p => p.imgs = (p.imgs || []).map(m => miss.has(m) ? 'ph:0' : m));
    D.certs.forEach(k => { if (miss.has(k.file)) k.file = '' });
  }
  const used = [...new Set(A.refs(D).filter(r => A.isMedia(r.ref)).map(r => r.ref))], media = {}, files = [];
  for (const id of used) { const m = c.have.get(id), path = mpath(id, m); media[id] = { path, type: m.type || '', name: m.name || '' }; files.push({ name: path, data: await fileOf(m) }) }
  const generated = new Date().toISOString(), payload = { format: 'aec-site/1', generated, data: D, media };
  const json = JSON.stringify(payload, null, 1);
  files.push(...await readAll(PUBLIC_FILES));
  files.push({ name: 'index.html', data: bytes(publicIndex(text(await readSource('index.html')))) });
  files.push({ name: 'data/site-data.js', data: bytes('/* AEC public website content (generated ' + generated + '). Static data: no LocalStorage, no server. */\nwindow.AEC_SITE_DATA=' + json + ';\n') });
  files.push({ name: 'data/site-data.json', data: bytes(json) });
  files.push({ name: 'README.md', data: bytes(SITE_README) });
  files.push({ name: '.nojekyll', data: new Uint8Array(0) });
  const blob = zip(files), name = 'aec-final-website-' + stamp() + '.zip';
  const checks = await verifySite(blob, D, media);
  if (miss.size) checks.push(ck(false, 'Note: ' + miss.size + ' missing media reference(s) were replaced by placeholders in the exported copy only (development data untouched): ' + c.missing.map(m => m.where).join('; '), 'ملاحظة: تم استبدال ' + miss.size + ' ملف مفقود بصورة بديلة في النسخة المصدّرة فقط', true));
  return { ok: passes(checks), blob, name, checks, size: blob.size, media: used.length, missing: c.missing };
}
async function verifySite(blob, D, media) {
  const k = []; let z;
  try { z = await unzip(await blob.arrayBuffer()); k.push(ck(true, 'ZIP re-opened and every file passed its CRC check (' + Object.keys(z).length + ' files)', 'تمت إعادة فتح الملف والتحقق من سلامة كل ملف (' + Object.keys(z).length + ' ملف)')) }
  catch (e) { return [ck(false, 'ZIP is invalid: ' + e.message)] }
  const names = Object.keys(z);
  const req = ['index.html', 'css/style.css', 'js/store.js', 'js/app.js', 'data/site-data.js', 'data/site-data.json', 'assets/logos/AEC-logo.jpeg'];
  k.push(ck(req.every(f => z[f]), 'All required public files are present', 'كل ملفات الموقع العام موجودة'));
  const forbidden = names.filter(n => /(^|\/)(admin|dashboard|backup|sources)[^/]*$|^tools\/|^project\//i.test(n));
  k.push(ck(!forbidden.length, 'No dashboard / backup / tooling files in the package' + (forbidden.length ? ' – FOUND: ' + forbidden.join(', ') : ''), 'لا توجد أي ملفات للوحة التحكم أو النسخ الاحتياطي' + (forbidden.length ? ' – وُجد: ' + forbidden.join('، ') : '')));
  const hits = names.filter(n => /^(index\.html|css\/.*\.css|js\/.*\.js)$/.test(n) && /dashboard|admin|backup|restore|sources\.js|putMedia|DEV-ONLY/i.test(text(z[n])));
  k.push(ck(!hits.length, 'No admin / dashboard / backup / editing code or links in index.html, CSS or JavaScript' + (hits.length ? ' – FOUND in: ' + hits.join(', ') : ''), 'لا توجد أي روابط أو شيفرة للوحة التحكم في HTML وCSS وJavaScript' + (hits.length ? ' – وُجد في: ' + hits.join('، ') : '')));
  const html = z['index.html'] ? text(z['index.html']) : '', refd = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]);
  k.push(ck(html && refd.every(r => z[r]) && html.includes('data/site-data.js'), 'index.html links only to files inside the package (' + refd.join(', ') + ')', 'ملف index.html يشير فقط إلى ملفات داخل الحزمة'));
  let j = null, js = null;
  try { j = JSON.parse(text(z['data/site-data.json'])); const t = text(z['data/site-data.js']); js = JSON.parse(t.slice(t.indexOf('window.AEC_SITE_DATA=') + 21, t.lastIndexOf(';'))) } catch (e) {}
  k.push(ck(j && js && same(j, js), 'data/site-data.js and data/site-data.json are identical', 'ملفا البيانات متطابقان'));
  k.push(ck(j && same(j.data, D), 'Exported content equals the latest saved content (Arabic + English text, logo, names, statistics, projects, contacts, social links, certificates, colors)', 'المحتوى المصدّر مطابق لآخر محتوى محفوظ'));
  const all = A.refs(D), unresolved = all.filter(r => A.isMedia(r.ref) ? !(media[r.ref] && z[media[r.ref].path] && z[media[r.ref].path].length) : (/^assets\//.test(r.ref) && !z[r.ref]));
  k.push(ck(!unresolved.length, 'Every media reference resolves to a file in the package (' + all.filter(r => A.isMedia(r.ref)).length + ' uploaded files + logo)' + (unresolved.length ? ' – UNRESOLVED: ' + unresolved.map(u => u.where).join('; ') : ''), 'كل مرجع وسائط يشير إلى ملف موجود في الحزمة'));
  return k;
}
const SITE_README = `# AEC - Amin Engineering Consultancy - final website

Static website: HTML + CSS + vanilla JavaScript. No dashboard, no backend, no external services, no LocalStorage needed for content.

## Run
* Offline: double-click index.html (or serve the folder with any static server).
* GitHub Pages: push the CONTENTS of this folder to a repository, then Settings -> Pages -> deploy from the branch root. (.nojekyll is included.)

## Structure
index.html - the page            css/style.css - styling (colors come from the data)
js/store.js, js/app.js - logic   data/site-data.js (+ .json copy) - all Arabic/English content, settings, colors
media/images, media/documents - uploaded project images and certificate files     assets/logos - logo

Language: Arabic (RTL, default) / English (LTR) switch at the bottom of the sidebar.
To change content later, edit it in the development project and export again.
`;

/* ------------------------------------------------------------------ restore (import a full backup) */
async function parse(file) {
  const z = await unzip(await file.arrayBuffer());
  if (!z['data.json']) {
    if (z['data/site-data.json']) throw new Error('This ZIP is a Final Website export, not a backup. Import a "full backup" ZIP instead.');
    throw new Error('data.json is missing – this is not a backup made by this dashboard');
  }
  let data, meta = {};
  try { data = A.migrate(JSON.parse(text(z['data.json']))); if (z['media.json']) meta = JSON.parse(text(z['media.json'])) } catch (e) { throw new Error('Backup JSON is damaged: ' + e.message) }
  for (const k of ['settings', 'colors']) if (!data[k] || typeof data[k] != 'object') throw new Error('Invalid data: ' + k);
  for (const k of ['stats', 'projects', 'contacts', 'certs']) if (!Array.isArray(data[k])) throw new Error('Invalid data: ' + k);
  data.projects.forEach(p => { if (!Array.isArray(p.imgs)) p.imgs = [] });
  for (const id in meta) { const p = meta[id].path || 'media/' + id; if (!z[p]) throw new Error('Missing media file: ' + p); meta[id].path = p }
  const missing = A.refs(data).filter(r => A.isMedia(r.ref) && !meta[r.ref]);
  return { data, meta, z, missing, count: Object.keys(meta).length };
}
async function apply(r) {
  const ids = Object.keys(r.meta);
  for (const id of ids) { const m = r.meta[id]; await A.putMedia(new File([r.z[m.path]], m.name || id, { type: m.type || '' }), id) }   // add/overwrite first ...
  for (const row of await A.allMedia()) if (!r.meta[row.id]) await A.delMedia(row.id);                                                   // ... then drop leftovers (nothing is lost if something fails midway)
  for (const k in A.cache) delete A.cache[k];
  A.save(r.data);
}

window.Backup = { exportFull, exportSite, parse, apply, download, zip, unzip, PUBLIC_FILES, DEV_FILES, makeSourcesJs };
})();
