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

// Shareable machine links
(function () {
  const modal = document.getElementById('prodModal');
  const cards = document.querySelectorAll('.prod-card');
  if (!modal || !cards.length) return;

  // Give every machine an id made from its name (e.g. "Vertical Sand Mill" -> vertical-sand-mill)
  const used = {};
  cards.forEach(function (card) {
    let slug = card.querySelector('h3').textContent.toLowerCase()
      .replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (used[slug]) { used[slug]++; slug += '-' + used[slug]; } else { used[slug] = 1; }
    card.id = slug;
  });

  function machineUrl(card) {
    return location.origin + location.pathname + '#' + card.id;
  }

  function addShareRow(card) {
    let row = document.getElementById('modalShare');
    if (!row) {
      row = document.createElement('div');
      row.id = 'modalShare';
      row.className = 'modal-share';
      document.getElementById('modalDetails').insertAdjacentElement('afterend', row);
    }
    const title = card.querySelector('h3').textContent.trim();
    const url = machineUrl(card);
    const waText = 'Check out the ' + title + ' by V-Make Equipengg: ' + url;
    row.innerHTML =
      '<button type="button" class="btn btn-outline-dark btn-sm" id="copyLinkBtn">Copy Link</button>' +
      '<a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' +
      encodeURIComponent(waText) + '">Share on WhatsApp</a>';

    document.getElementById('copyLinkBtn').addEventListener('click', function () {
      const btn = this;
      function done() {
        btn.textContent = 'Link Copied \u2713';
        setTimeout(function () { btn.textContent = 'Copy Link'; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
      } else {
        window.prompt('Copy this link:', url);
      }
    });
  }

  // When a machine opens: show its link in the address bar and add the share buttons
  const prevToggle = window.toggleDetails;
  window.toggleDetails = function (btn) {
    prevToggle(btn);
    const card = btn.closest('.prod-card');
    history.replaceState(null, '', '#' + card.id);
    addShareRow(card);
  };

  // When the popup closes: remove the machine from the address bar
  new MutationObserver(function () {
    if (!modal.classList.contains('open') && location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });

  // Open the machine named in the link
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const card = document.getElementById(id);
    if (card && card.classList.contains('prod-card')) {
      card.scrollIntoView({ block: 'center' });
      window.toggleDetails(card.querySelector('.details-toggle'));
    }
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();

// Featured slides: clicking the photo or name opens that machine's popup on the Products page
document.querySelectorAll('.fs-slide').forEach(function (slide) {
  const link = slide.querySelector('.fs-actions a');
  if (!link) return;
  [slide.querySelector('.fs-media'), slide.querySelector('h3')].forEach(function (el) {
    if (!el) return;
    el.style.cursor = 'pointer';
    el.addEventListener('click', function () { window.location.href = link.getAttribute('href'); });
  });
});

// Back button closes the product popup instead of leaving the page
(function () {
  const modal = document.getElementById('prodModal');
  if (!modal) return;
  let pushed = false;
  const prev = window.toggleDetails;
  window.toggleDetails = function (btn) {
    if (!modal.classList.contains('open')) { history.pushState(null, '', location.pathname); pushed = true; }
    prev(btn);
  };
  new MutationObserver(function () {
    if (pushed && !modal.classList.contains('open')) { pushed = false; history.back(); }
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('popstate', function () { pushed = false; closeProdModal(); });
})();
