#!/usr/bin/env node
'use strict';
// In ra JSON {key: câu} cho mọi câu trong các đoạn văn (STORIES trong data.js + myStories trong pack/index.json).
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '\n;this.STORIES = STORIES;', ctx);
const texts = Object.values(ctx.STORIES);
try { const j = JSON.parse(fs.readFileSync(path.join(root, 'pack/index.json'), 'utf8')); (j.custom?.myStories || []).forEach(s => texts.push(s.text)); (Object.values(j.custom?.stories || {})).forEach(t => texts.push(t)); } catch { }
// giống core.js: sentKey / splitSents
const sentKey = s => 't:' + s.toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const out = {};
for (const t0 of texts) { if (typeof t0 !== 'string') continue; const t = t0.replace(/\n[ \t]*-{3,}[ \t]*\n/g, '\n'); t.replace(/[^.!?]+[.!?]*"?\s*/g, m => { if (m.trim()) out[sentKey(m.trim())] = m.trim(); return m; }); }
console.log(JSON.stringify(out));
