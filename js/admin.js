import { db, CATS, esc, slugify } from './db.js';
const $ = id => document.getElementById(id);
const say = t => { $('msg').textContent = t; if (t) scrollTo(0, 0); };
let role, products = [], editing = null;

$('category').innerHTML = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');

async function start() {
  const { data: { session } } = await db.auth.getSession();
  role = session && (await db.from('profiles').select('role').single()).data?.role;
  if (!role) return location.replace('/login');
  $('panel').hidden = false;
  $('who').textContent = `${session.user.email} (${role})`;
  await load();
}

async function load() {
  const { data, error } = await db.from('products').select('*').order('id');
  if (error) return say(error.message);
  products = data;
  $('import').hidden = !(role === 'admin' && !data.length);
  $('list').innerHTML = `<h2>${data.length} products</h2>` + data.map(p => `<div class="row">
    <img src="${esc(p.images[0] || '/assets/images/logo.jpeg')}" alt=""><span>${esc(p.name)}${p.hidden ? ' (hidden)' : ''}</span>
    <button class="btn btn-outline-dark btn-sm" data-act="edit" data-id="${p.id}">Edit</button>
    <button class="btn btn-outline-dark btn-sm" data-act="hide" data-id="${p.id}">${p.hidden ? 'Show' : 'Hide'}</button>
    ${role === 'admin' ? `<button class="btn btn-outline-dark btn-sm" data-act="delete" data-id="${p.id}">Delete</button>` : ''}
  </div>`).join('');
}

$('logout').onclick = async () => { await db.auth.signOut(); location.replace('/login'); };
$('form').onreset = () => { editing = null; $('formTitle').textContent = 'Add product'; };

$('list').onclick = async e => {
  const { act, id } = e.target.dataset;
  const p = products.find(x => x.id == id);
  if (!p) return;
  if (act === 'edit') {
    editing = p;
    $('formTitle').textContent = 'Edit: ' + p.name;
    $('name').value = p.name;
    $('category').value = p.category;
    $('short').value = p.short_description || '';
    $('details').value = p.details || '';
    $('photos').value = '';
    return $('form').scrollIntoView();
  }
  if (act === 'delete' && !confirm(`Delete "${p.name}" permanently?`)) return;
  const q = act === 'delete' ? db.from('products').delete() : db.from('products').update({ hidden: !p.hidden });
  const { error } = await q.eq('id', p.id);
  say(error ? error.message : 'Done');
  load();
};

$('form').onsubmit = async e => {
  e.preventDefault();
  $('save').disabled = true;
  try {
    const name = $('name').value.trim();
    let slug = editing?.name === name ? editing.slug : slugify(name) || 'product';
    if (products.some(p => p.slug === slug && p.id !== editing?.id)) slug += '-' + Date.now();
    const row = { name, slug, category: $('category').value, short_description: $('short').value, details: $('details').value };
    const urls = [];
    for (const file of $('photos').files) {
      const path = `${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`;
      const { error } = await db.storage.from('product-images').upload(path, file);
      if (error) throw error;
      urls.push(db.storage.from('product-images').getPublicUrl(path).data.publicUrl);
    }
    if (urls.length) row.images = urls;
    const q = editing ? db.from('products').update(row).eq('id', editing.id) : db.from('products').insert(row);
    const { error } = await q;
    if (error) throw error;
    $('form').reset();
    say('Saved');
    load();
  } catch (err) {
    say(err.message);
  }
  $('save').disabled = false;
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
    const images = (c.dataset.images || c.dataset.image || '').split(',').filter(Boolean).map(s => s.replace('..', ''));
    return { name, slug, images, category: c.dataset.category, short_description: c.querySelector('.prod-short').textContent.trim() };
  });
  const { error } = await db.from('products').insert(rows);
  say(error ? error.message : `Imported ${rows.length} products`);
  $('import').disabled = false;
  load();
};

start();

$('search').oninput = () => document.querySelectorAll('.row').forEach(r => {
  r.hidden = !r.textContent.toLowerCase().includes($('search').value.toLowerCase());
});
