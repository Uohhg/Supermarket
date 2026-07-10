// Cart storage helpers (localStorage-based — no backend required)
const CART_KEY = 'css_cart';

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(product) {
  const cart = readCart();
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, unit: product.unit, qty: 1 });
  }
  writeCart(cart);
}

function removeFromCart(id) {
  const cart = readCart().filter(item => item.id !== id);
  writeCart(cart);
}

function setQty(id, qty) {
  const cart = readCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, qty);
  writeCart(cart);
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function formatNaira(amount) {
  return '₦' + amount.toLocaleString('en-NG');
}

/* ---------- render cart page ---------- */
function renderCartPage() {
  const container = document.getElementById('cart-container');
  if (!container) return;

  const cart = readCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        Your cart is empty.<br><br>
        <a class="btn btn-dark" href="products.html">Browse products</a>
      </div>`;
    return;
  }

  const rows = cart.map(item => `
    <tr>
      <td class="cart-item-name">${item.name}<br><span class="ticket-meta">${formatNaira(item.price)} / ${item.unit}</span></td>
      <td><input type="number" min="1" class="qty-input" value="${item.qty}" data-id="${item.id}" aria-label="Quantity for ${item.name}"></td>
      <td>${formatNaira(item.price * item.qty)}</td>
      <td><button class="remove-btn" data-id="${item.id}">Remove</button></td>
    </tr>
  `).join('');

  const total = cartTotal(cart);

  container.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr><th>Item</th><th>Qty</th><th>Subtotal</th><th></th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="cart-summary">
      <div class="row"><span>Items</span><span>${cart.reduce((s, i) => s + i.qty, 0)}</span></div>
      <div class="row total"><span>Total</span><span>${formatNaira(total)}</span></div>
    </div>
  `;

  container.querySelectorAll('.qty-input').forEach(input => {
    input.addEventListener('change', e => {
      setQty(e.target.dataset.id, parseInt(e.target.value, 10) || 1);
      renderCartPage();
    });
  });

  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      removeFromCart(e.target.dataset.id);
      renderCartPage();
    });
  });
}

document.addEventListener('DOMContentLoaded', renderCartPage);
