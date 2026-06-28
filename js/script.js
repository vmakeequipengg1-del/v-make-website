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