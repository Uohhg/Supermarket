// Fetches data/products.json and renders product tickets.
// Also powers the "featured" strip on the homepage.

let ALL_PRODUCTS = [];
let ACTIVE_CATEGORY = 'All';
let ACTIVE_QUERY = '';

async function loadProducts() {
  const res = await fetch('data/products.json');
  ALL_PRODUCTS = await res.json();
  return ALL_PRODUCTS;
}

function ticketMarkup(product) {
  const outOfStock = product.stock <= 0;
  return `
    <article class="ticket">
      <span class="ticket-notch left" aria-hidden="true"></span>
      <span class="ticket-notch right" aria-hidden="true"></span>
      <div class="ticket-media">
        <img src="${product.image}" alt="${product.name}" loading="lazy"
             onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${product.name}'}))">
      </div>
      <div class="ticket-body">
        <span class="ticket-cat">${product.category}</span>
        <h3 class="ticket-name">${product.name}</h3>
        <span class="ticket-meta">${product.stock} in stock · per ${product.unit}</span>
        <div class="ticket-foot">
          <span class="ticket-price">${product.price.toLocaleString('en-NG')}</span>
          <button class="ticket-add" data-id="${product.id}" ${outOfStock ? 'disabled' : ''}>
            ${outOfStock ? 'Sold out' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderGrid(targetEl, products) {
  if (products.length === 0) {
    targetEl.innerHTML = `<div class="empty-state">No products match your search.</div>`;
    return;
  }
  targetEl.innerHTML = products.map(ticketMarkup).join('');
  targetEl.querySelectorAll('.ticket-add').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = ALL_PRODUCTS.find(p => p.id === btn.dataset.id);
      if (product && typeof addToCart === 'function') {
        addToCart(product);
        btn.textContent = 'Added ✓';
        setTimeout(() => { btn.textContent = 'Add'; }, 900);
      }
    });
  });
}

function applyFilters() {
  return ALL_PRODUCTS.filter(p => {
    const matchesCategory = ACTIVE_CATEGORY === 'All' || p.category === ACTIVE_CATEGORY;
    const matchesQuery = p.name.toLowerCase().includes(ACTIVE_QUERY.toLowerCase());
    return matchesCategory && matchesQuery;
  });
}

// --- VULNERABLE-BY-DESIGN: DOM-based XSS -----------------------------------
// Reflects the "q" URL parameter straight into the page with innerHTML and no
// sanitization or encoding. Intentional, for the security-testing assignment.
// Demo payload:  products.html?q=<img src=x onerror=alert(document.title)>
// See README "Known vulnerabilities" for the fix (use textContent instead).
function renderSearchBanner() {
  const banner = document.getElementById('search-banner');
  if (!banner) return;
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if (q) {
    banner.innerHTML = 'Showing results related to: ' + q; // vulnerable line
  }
}
// -----------------------------------------------------------------------------

async function initProductsPage() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  renderSearchBanner();
  await loadProducts();
  renderGrid(grid, ALL_PRODUCTS);

  const chipBar = document.getElementById('filter-bar');
  if (chipBar) {
    const categories = ['All', ...new Set(ALL_PRODUCTS.map(p => p.category))];
    chipBar.innerHTML = categories.map(cat =>
      `<button class="filter-chip ${cat === 'All' ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
    ).join('');
    chipBar.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        ACTIVE_CATEGORY = chip.dataset.cat;
        chipBar.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        renderGrid(grid, applyFilters());
      });
    });
  }

  const search = document.getElementById('product-search');
  if (search) {
    search.addEventListener('input', () => {
      ACTIVE_QUERY = search.value;
      renderGrid(grid, applyFilters());
    });
  }
}

async function initFeaturedStrip() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;
  await loadProducts();
  renderGrid(grid, ALL_PRODUCTS.slice(0, 4));
}

document.addEventListener('DOMContentLoaded', () => {
  initProductsPage();
  initFeaturedStrip();
});
