import { db, CATS, esc, slugify } from './db.js';
import { FIELDS } from './fields.js';
const $ = id => document.getElementById(id);
const say = t => { $('msg').textContent = t; scrollTo(0, 0); };
let role, tab, products = [], editing, images = [], files = [];
$('category').innerHTML = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');

function view(id) { ['listView', 'form', 'content', 'managers'].forEach(v => $(v).hidden = v !== id); }

async function open(name) {
  tab = name;
  say('');
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  if (name === 'managers') { view('managers'); return import('./managers.js').then(m => m.load()); }
  if (name === 'products') { view('listView'); return load(); }
  const { data, error } = await db.from('site_content').select('*');
  if (error) return say(error.message);
  const saved = Object.fromEntries(data.map(r => [r.key, r.value]));
  $('content').innerHTML = FIELDS[name].map(([k, label, def]) => `<label>${label}<textarea name="${k}" rows="${name === 'about' ? 4 : 1}" required>${esc(saved[k] || def)}</textarea></label>`).join('') + '<button class="btn btn-primary">Save changes</button>';
  view('content');
}

async function load() {
  const { data, error } = await db.from('products').select('*').order('id');
  if (error) return say(error.message);
  products = data;
  $('import').hidden = !(role === 'admin' && !data.length);
  $('list').innerHTML = data.map(p => `<div class="row"><img src="${esc(p.images[0] || '/assets/images/logo.jpeg')}" alt=""><span><b>${esc(p.name)}</b><br>${CATS[p.category] || 'Other'}${p.hidden ? ' · hidden' : ''}</span>
    <button class="btn btn-outline-dark btn-sm" data-act="edit" data-id="${p.id}">Edit</button>
    ${role === 'admin' ? `<button class="btn btn-outline-dark btn-sm" data-act="delete" data-id="${p.id}">Delete</button>` : ''}</div>`).join('');
}

function thumbs() {
  const all = [...images, ...files.map(f => URL.createObjectURL(f))];
  $('thumbs').innerHTML = all.map((src, i) => `<div><a href="${esc(src)}" target="_blank"><img src="${esc(src)}" alt="Photo ${i + 1}"></a><button type="button" data-i="${i}">✕</button></div>`).join('') || 'No photos yet';
}

function edit(p) {
  editing = p;
  $('form').reset();
  $('formTitle').textContent = p ? 'Edit product' : 'Add product';
  $('name').value = p?.name || '';
  $('category').value = p?.category || 'mills';
  $('short').value = p?.short_description || '';
  $('details').value = p?.details || '';
  $('visible').checked = !p?.hidden;
  images = [...(p?.images || [])];
  files = [];
  thumbs();
  say('');
  history.pushState(null, '', '#edit');
  view('form');
}

document.querySelector('.side').onclick = e => { const t = e.target.dataset.tab; if (t) { history.pushState(null, '', '#' + t); open(t); } };
$('add').onclick = () => edit();
$('back').onclick = () => history.back();
$('photos').onchange = () => { files.push(...$('photos').files); $('photos').value = ''; thumbs(); };
$('thumbs').onclick = e => {
  const { i } = e.target.dataset;
  if (i === undefined) return;
  if (i < images.length) images.splice(i, 1); else files.splice(i - images.length, 1);
  thumbs();
};
$('search').oninput = () => document.querySelectorAll('.row').forEach(r => r.hidden = !r.textContent.toLowerCase().includes($('search').value.toLowerCase()));

$('list').onclick = async e => {
  const { act, id } = e.target.dataset;
  const p = products.find(x => x.id == id);
  if (!p) return;
  if (act === 'edit') return edit(p);
  if (!confirm(`Delete "${p.name}" permanently?`)) return;
  const { error } = await db.from('products').delete().eq('id', p.id);
  say(error ? error.message : 'Deleted');
  load();
};

$('form').onsubmit = async e => {
  e.preventDefault();
  $('save').disabled = true;
  try {
    const name = $('name').value.trim();
    let slug = editing?.name === name ? editing.slug : slugify(name) || 'product';
    if (products.some(p => p.slug === slug && p.id !== editing?.id)) slug += '-' + Date.now();
    const urls = [...images];
    for (const file of files) {
      const path = `${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`;
      const { error } = await db.storage.from('product-images').upload(path, file);
      if (error) throw error;
      urls.push(db.storage.from('product-images').getPublicUrl(path).data.publicUrl);
    }
    const row = { name, slug, images: urls, category: $('category').value, short_description: $('short').value, details: $('details').value, hidden: !$('visible').checked };
    const { error } = await (editing ? db.from('products').update(row).eq('id', editing.id) : db.from('products').insert(row));
    if (error) throw error;
    note = 'Saved';
    history.back();
  } catch (err) { say(err.message); }
  $('save').disabled = false;
};

$('content').onsubmit = async e => {
  e.preventDefault();
  const rows = [...new FormData($('content'))].map(([key, value]) => ({ key, value: value.trim() }));
  const { error } = await db.from('site_content').upsert(rows);
  say(error ? error.message : 'Saved. Refresh the website to see it.');
};

$('import').onclick = async () => {
  $('import').disabled = true;
  const html = await (await fetch('/pages/products.html')).text();
  const used = {};
  const rows = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.prod-card')].map(c => {
    const name = c.querySelector('h3').textContent.trim();
    let slug = slugify(name);
    used[slug] = (used[slug] || 0) + 1;
    if (used[slug] > 1) slug += '-' + used[slug];
    return { name, slug, category: c.dataset.category, short_description: c.querySelector('.prod-short').textContent.trim(), images: (c.dataset.images || c.dataset.image || '').split(',').filter(Boolean).map(s => s.replace('..', '')) };
  });
  const { error } = await db.from('products').insert(rows);
  say(error ? error.message : 'Imported');
  load();
};

$('logout').onclick = async () => { await db.rpc('release_login'); await db.auth.signOut({ scope: 'local' }); location.replace('/login'); };

const { data: { session } } = await db.auth.getSession();
role = session && (await db.from('profiles').select('role').single()).data?.role;
if (role && !(await db.rpc('ping_login')).data) { await db.auth.signOut({ scope: 'local' }); role = null; }
setInterval(async () => {
  const { data, error } = await db.rpc('ping_login');
  if (!error && !data) { await db.auth.signOut({ scope: 'local' }); location.replace('/login'); }
}, 30000);
if (!role) location.replace('/login');
else {
  $('panel').hidden = false;
  $('who').textContent = `${session.user.email} (${role})`;
  if (role !== 'admin') document.querySelectorAll('[data-tab]:not([data-tab="products"])').forEach(b => b.remove());
  open('products');
}

let note = '';
window.addEventListener('popstate', async () => {
  const h = location.hash.slice(1);
  await open(role === 'admin' && (FIELDS[h] || h === 'managers') ? h : 'products');
  if (note) say(note);
  note = '';
});
