import { db, CATS, esc } from './db.js';

function card(p) {
  const imgs = p.images.map(esc);
  return `<div class="prod-card" data-category="${esc(p.category)}" data-images="${imgs.join(',')}">
    <div class="prod-card-top">
      ${imgs[0] ? `<div class="prod-icon has-img"><img src="${imgs[0]}" alt="${esc(p.name)}"></div>` : '<div class="prod-icon">⚙️</div>'}
      <div class="prod-info">
        <span class="prod-cat-badge">${CATS[p.category] || 'Other'}</span>
        <h3>${esc(p.name)}</h3>
        <p class="prod-short">${esc(p.short_description)}</p>
      </div>
    </div>
    <button class="details-toggle" onclick="toggleDetails(this)">View Details <span class="arrow">▼</span></button>
    <div class="prod-details"><p style="white-space:pre-line">${esc(p.details || 'Details coming soon. Contact us for specifications and pricing.')}</p><a href="contact.html" class="btn btn-primary btn-sm">Request Quote</a></div>
  </div>`;
}

try {
  const { data, error } = await db.from('products').select('*').eq('hidden', false).order('id');
  if (error) throw error;
  if (data.length) document.getElementById('productsGrid').innerHTML = data.map(card).join('');
} catch (e) {
  console.error(e);
}

const s = document.createElement('script');
s.src = '/js/script.js';
document.body.appendChild(s);
