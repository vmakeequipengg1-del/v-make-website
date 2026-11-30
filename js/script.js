// Hamburger menu
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });
}

// Product details toggle
function toggleDetails(btn) {
  const details = btn.nextElementSibling;
  const isOpen = details.classList.contains('open');

  // Close all
  document.querySelectorAll('.prod-details.open').forEach(d => d.classList.remove('open'));
  document.querySelectorAll('.details-toggle.open').forEach(b => b.classList.remove('open'));

  // Open this one if it was closed
  if (!isOpen) {
    details.classList.add('open');
    btn.classList.add('open');
  }
}

// Category filter
const catTabs = document.querySelectorAll('.cat-tab');
const prodCards = document.querySelectorAll('.prod-card');

catTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    catTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    prodCards.forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});
// Product popup
const prodModal = document.getElementById('prodModal');

window.toggleDetails = function (btn) {
  if (!prodModal) return;
  const card = btn.closest('.prod-card');
  const title = card.querySelector('h3').textContent;
  const img = card.dataset.image;

  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBadge').textContent = card.querySelector('.prod-cat-badge').textContent;
  document.getElementById('modalShort').textContent = card.querySelector('.prod-short').textContent;
  document.getElementById('modalDetails').innerHTML = card.querySelector('.prod-details').innerHTML;
  document.getElementById('modalMedia').innerHTML = img
    ? '<img src="' + img + '" alt="' + title + '">'
    : '<div class="modal-noimg">Photo coming soon</div>';

  prodModal.classList.add('open');
  document.body.style.overflow = 'hidden';
};

function closeProdModal() {
  if (!prodModal) return;
  prodModal.classList.remove('open');
  document.body.style.overflow = '';
}

if (prodModal) {
  document.getElementById('modalClose').addEventListener('click', closeProdModal);
  prodModal.addEventListener('click', (e) => { if (e.target === prodModal) closeProdModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeProdModal(); });
}

// Product popup with photo gallery (replaces the single-photo version above)
window.toggleDetails = function (btn) {
  if (!prodModal) return;
  const card = btn.closest('.prod-card');
  const title = card.querySelector('h3').textContent;
  const imgs = (card.dataset.images || card.dataset.image || '').split(',').filter(Boolean);

  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBadge').textContent = card.querySelector('.prod-cat-badge').textContent;
  document.getElementById('modalShort').textContent = card.querySelector('.prod-short').textContent;
  document.getElementById('modalDetails').innerHTML = card.querySelector('.prod-details').innerHTML;

  const media = document.getElementById('modalMedia');
  if (imgs.length) {
    let html = '<img class="modal-main" src="' + imgs[0] + '" alt="' + title + '">';
    if (imgs.length > 1) {
      html += '<div class="modal-thumbs">' + imgs.map(function (s, i) {
        return '<img src="' + s + '" class="' + (i === 0 ? 'active' : '') + '" alt="' + title + ' view ' + (i + 1) + '">';
      }).join('') + '</div>';
    }
    media.innerHTML = html;
    media.querySelectorAll('.modal-thumbs img').forEach(function (t) {
      t.addEventListener('click', function () {
        media.querySelector('.modal-main').src = t.getAttribute('src');
        media.querySelectorAll('.modal-thumbs img').forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
      });
    });
  } else {
    media.innerHTML = '<div class="modal-noimg">Photo coming soon</div>';
  }

  prodModal.classList.add('open');
  document.body.style.overflow = 'hidden';
};

// Product search
const prodSearch = document.getElementById('prodSearch');
if (prodSearch) {
  const noResults = document.getElementById('noResults');
  const allTab = document.querySelector('.cat-tab[data-filter="all"]');

  prodSearch.addEventListener('input', function () {
    const q = prodSearch.value.trim().toLowerCase();
    if (q && allTab && !allTab.classList.contains('active')) allTab.click();

    let shown = 0;
    document.querySelectorAll('.prod-card').forEach(function (card) {
      const text = (
        card.querySelector('h3').textContent + ' ' +
        card.querySelector('.prod-short').textContent + ' ' +
        card.querySelector('.prod-cat-badge').textContent
      ).toLowerCase();
      const match = !q || text.indexOf(q) !== -1;
      card.classList.toggle('search-hidden', !match);
      if (match) shown++;
    });
    noResults.style.display = shown ? 'none' : 'block';
  });
}

// Request Quote -> WhatsApp with machine name
(function () {
  const prevToggle = window.toggleDetails;
  if (!prevToggle) return;
  window.toggleDetails = function (btn) {
    prevToggle(btn);
    const card = btn.closest('.prod-card');
    const link = document.querySelector('#modalDetails a.btn');
    if (!card || !link) return;
    const title = card.querySelector('h3').textContent.trim();
    const msg = 'Hello V-Make Equipengg, I would like a quote for ' + title + '. Please share details and pricing.';
    link.href = 'https://wa.me/918169291550?text=' + encodeURIComponent(msg);
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Request Quote on WhatsApp';
  };
})();

// Featured products slider (home page)
(function () {
  const slider = document.getElementById('featuredSlider');
  if (!slider) return;
  const track = slider.querySelector('.fs-track');
  const slides = slider.querySelectorAll('.fs-slide');
  const dotsWrap = document.getElementById('fsDots');
  let index = 0, timer = null, startX = 0;

  slides.forEach(function (_, i) {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Go to machine ' + (i + 1));
    d.addEventListener('click', function () { go(i); start(); });
    dotsWrap.appendChild(d);
  });
  const dots = dotsWrap.querySelectorAll('button');

  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(-' + (index * 100) + '%)';
    dots.forEach(function (d, n) { d.classList.toggle('active', n === index); });
  }
  function stop() { clearInterval(timer); }
  function start() {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(function () { go(index + 1); }, 5000);
  }

  slider.querySelector('.fs-prev').addEventListener('click', function () { go(index - 1); start(); });
  slider.querySelector('.fs-next').addEventListener('click', function () { go(index + 1); start(); });
  slider.addEventListener('mouseenter', stop);
  slider.addEventListener('mouseleave', start);
  slider.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; stop(); }, { passive: true });
  slider.addEventListener('touchend', function (e) {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    start();
  });

  go(0);
  start();
})();
