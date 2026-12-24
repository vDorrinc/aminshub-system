// npm run new -- <slug>   -> stories/<slug>.json from stories/_template.json (a working 21.5 s skeleton to edit).
import fs from 'fs';
import path from 'path';
import { ROOT } from './lib.mjs';
const slug = (process.argv[2] || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
if (!slug) { console.log('Usage: npm run new -- <slug>'); process.exit(1); }
const out = path.join(ROOT, 'stories', `${slug}.json`);
if (fs.existsSync(out)) { console.log(`Exists already: ${out}`); process.exit(1); }
const t = JSON.parse(fs.readFileSync(path.join(ROOT, 'stories', '_template.json'), 'utf8'));
t.slug = slug; fs.writeFileSync(out, JSON.stringify(t, null, 2));
console.log(`Created ${out}\nNext: edit it (stickman-storyboard / stickman-animation skills), then: npm run make -- ${slug} --stills`);
