// Regenerates js/sources.js – an embedded copy of the project files.
// The dashboard needs it to build the ZIP exports when the site is opened by double-click (file://), where browsers block reading sibling files.
// Run after editing any project file:   node tools/build-sources.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['index.html', 'README.md', 'css/style.css', 'css/dashboard.css', 'js/store.js', 'js/app.js', 'js/media-db.js', 'js/backup.js', 'js/dashboard.js', 'assets/logos/AEC-logo.jpeg', 'tools/build-sources.mjs']; // keep identical to Backup.DEV_FILES
const out = Object.fromEntries(FILES.map(f => [f, readFileSync(join(root, f)).toString('base64')]));
writeFileSync(join(root, 'js/sources.js'), '/* GENERATED copy of the project files (used by the dashboard exports under file://). Regenerate: node tools/build-sources.mjs */\nwindow.AEC_SOURCES=' + JSON.stringify(out) + ';\n');
console.log('js/sources.js written (' + FILES.length + ' files)');
