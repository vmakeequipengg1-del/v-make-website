import { db } from './db.js';
import { FIELDS } from './fields.js';
const { data } = await db.from('site_content').select('*');
const saved = Object.fromEntries((data || []).map(r => [r.key, r.value]));
const pairs = Object.values(FIELDS).flat().filter(f => saved[f[0]]).map(f => [f[2], saved[f[0]], f[0]]);
const digits = s => s.replace(/\D/g, '');
const link = h => pairs.reduce((t, [a, b, k]) => k.startsWith('phone') ? t.replaceAll(digits(a), digits(b)) : k.startsWith('email') ? t.replaceAll(a, b) : t, h);
const fix = a => a.setAttribute('href', link(a.getAttribute('href')));
const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
let n;
while ((n = walk.nextNode())) {
  if (n.parentElement.tagName !== 'SCRIPT') n.textContent = pairs.reduce((t, [a, b]) => t.replaceAll(a, b), n.textContent);
}
document.querySelectorAll('a[href]').forEach(fix);
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a) fix(a); }, true);
