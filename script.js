/* ============================================================
   MAISON LUXE — script.js
   E-commerce logic: products, cart, wishlist, search, modal
   ============================================================ */

'use strict';

// ── Product Data ───────────────────────────────────────────────────────────────
const PRODUCTS = [
  {
    id: 1, name: 'Caramel Tote', cat: 'bags',
    price: 8500, orig: null,
    emoji: '👜', badge: 'new', rating: 4.9,
    desc: 'Full-grain vegetable-tanned leather tote with magnetic snap closure and gold-tone hardware. Fits a 15" laptop comfortably.',
    bgColor: '#F3EDE3'
  },
  {
    id: 2, name: 'Heritage Satchel', cat: 'bags',
    price: 12500, orig: 15000,
    emoji: '💼', badge: 'sale', rating: 4.8,
    desc: 'Classic structured satchel in burnished cognac leather. Features adjustable shoulder strap and twin front pockets.',
    bgColor: '#EDE4D8'
  },
  {
    id: 3, name: 'Linen Evening Clutch', cat: 'bags',
    price: 4200, orig: null,
    emoji: '👛', badge: null, rating: 4.7,
    desc: 'Refined evening clutch in natural Belgian linen with gold chain handle. Perfect for formal occasions.',
    bgColor: '#F0EDE8'
  },
  {
    id: 4, name: 'Waxed Canvas Backpack', cat: 'backpacks',
    price: 9800, orig: null,
    emoji: '🎒', badge: 'hot', rating: 5.0,
    desc: 'Rugged waxed canvas backpack with leather trim. Water-resistant, 25L capacity, padded laptop sleeve.',
    bgColor: '#E8EDE0'
  },
  {
    id: 5, name: 'Bamboo Vase Set', cat: 'home',
    price: 3500, orig: null,
    emoji: '🏺', badge: 'new', rating: 4.8,
    desc: 'Set of 3 hand-thrown ceramic vases inspired by Japanese wabi-sabi aesthetics. Food-safe glazing.',
    bgColor: '#F0EBE0'
  },
  {
    id: 6, name: 'Belgian Linen Throw', cat: 'home',
    price: 5800, orig: 7200,
    emoji: '🛋️', badge: 'sale', rating: 4.9,
    desc: 'Stonewashed Belgian linen throw in warm ivory. Breathable, durable, and gets softer with every wash.',
    bgColor: '#EEEAE3'
  },
  {
    id: 7, name: 'Reed Diffuser Set', cat: 'home',
    price: 2800, orig: null,
    emoji: '✨', badge: null, rating: 4.6,
    desc: 'Artisanal reed diffuser with notes of amber, sandalwood, and bergamot. Lasts up to 8 weeks.',
    bgColor: '#EDE8E4'
  },
  {
    id: 8, name: 'Marble Coaster Set', cat: 'home',
    price: 1900, orig: null,
    emoji: '🪨', badge: null, rating: 4.7,
    desc: 'Set of 4 genuine Italian marble coasters, each uniquely veined. Includes a protective brass holder.',
    bgColor: '#EDEAE7'
  },
  {
    id: 9, name: 'Hand-Painted Silk Scarf', cat: 'accessories',
    price: 3200, orig: null,
    emoji: '🧣', badge: 'hot', rating: 4.9,
    desc: 'Limited-edition 90×90cm silk twill scarf, hand-painted by artisans in Lahore. Arrives in a gift box.',
    bgColor: '#EDE4E8'
  },
  {
    id: 10, name: 'Slim Leather Wallet', cat: 'accessories',
    price: 4500, orig: 5500,
    emoji: '💳', badge: 'sale', rating: 4.8,
    desc: 'Minimalist bifold wallet in full-grain calf leather. 6 card slots, 2 cash pockets, RFID shielding.',
    bgColor: '#EDE6DC'
  },
  {
    id: 11, name: 'Handwoven Wicker Basket', cat: 'home',
    price: 2600, orig: null,
    emoji: '🧺', badge: 'new', rating: 4.5,
    desc: 'Handwoven rattan storage basket by artisans in Sindh. Includes a removable cotton liner.',
    bgColor: '#EDE9E0'
  },
  {
    id: 12, name: 'Compact Crossbody Bag', cat: 'bags',
    price: 7200, orig: null,
    emoji: '👝', badge: null, rating: 4.8,
    desc: 'Compact pebbled leather crossbody with adjustable strap. Three compartments, gold zip closure.',
    bgColor: '#EDE0D8'
  },
  {
    id: 13, name: 'City Commuter Backpack', cat: 'backpacks',
    price: 11500, orig: 13000,
    emoji: '🎒', badge: 'sale', rating: 4.7,
    desc: 'Sleek urban backpack in ballistic nylon with leather accents. USB charging port and anti-theft pocket.',
    bgColor: '#E4E8E0'
  },
  {
    id: 14, name: 'Brass Candle Holder Trio', cat: 'home',
    price: 3100, orig: null,
    emoji: '🕯️', badge: 'new', rating: 4.8,
    desc: 'Set of three graduated brass pillar candle holders with antiqued finish. Suitable for taper candles.',
    bgColor: '#EDEAD8'
  },
];

// ── State ──────────────────────────────────────────────────────────────────────
let cart      = JSON.parse(localStorage.getItem('ml_cart')      || '[]');
let wishlist  = JSON.parse(localStorage.getItem('ml_wishlist')  || '[]');
let currentFilter = 'all';
let currentSort   = 'default';
let modalProductId = null;
let modalQty       = 1;

// ── Persist ────────────────────────────────────────────────────────────────────
function persist() {
  localStorage.setItem('ml_cart',     JSON.stringify(cart));
  localStorage.setItem('ml_wishlist', JSON.stringify(wishlist));
}

// ── Utility ────────────────────────────────────────────────────────────────────
function formatPrice(n) {
  return 'PKR ' + n.toLocaleString('en-PK');
}

function stars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? '½' : '';
  return '★'.repeat(full) + half + ' ' + rating.toFixed(1);
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Navbar scroll effect ───────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.style.boxShadow = window.scrollY > 10
    ? '0 4px 32px rgba(0,0,0,.35)'
    : '0 2px 24px rgba(0,0,0,.25)';
});

// ── Mobile menu ────────────────────────────────────────────────────────────────
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('mobile-drawer').classList.toggle('open');
  document.getElementById('mobile-overlay').classList.toggle('visible');
});

function closeMobileMenu() {
  document.getElementById('mobile-drawer').classList.remove('open');
  document.getElementById('mobile-overlay').classList.remove('visible');
}

// ── Search ─────────────────────────────────────────────────────────────────────
document.getElementById('search-toggle').addEventListener('click', () => {
  const bar = document.getElementById('search-bar');
  bar.classList.toggle('open');
  if (bar.classList.contains('open')) document.getElementById('search-input').focus();
});

document.getElementById('search-close').addEventListener('click', () => {
  document.getElementById('search-bar').classList.remove('open');
  document.getElementById('search-input').value = '';
  renderProducts('all', 'default');
});

document.getElementById('search-input').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase().trim();
  if (!q) { renderProducts(currentFilter, currentSort); return; }

  const results = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.cat.toLowerCase().includes(q) ||
    p.desc.toLowerCase().includes(q)
  );
  renderFilteredProducts(results);
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
});

// ── Filter tabs ────────────────────────────────────────────────────────────────
document.getElementById('filter-tabs').addEventListener('click', (e) => {
  if (!e.target.classList.contains('filter-tab')) return;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  e.target.classList.add('active');
  currentFilter = e.target.dataset.filter;
  renderProducts(currentFilter, currentSort);
});

document.getElementById('sort-select').addEventListener('change', (e) => {
  currentSort = e.target.value;
  renderProducts(currentFilter, currentSort);
});

// ── Products ───────────────────────────────────────────────────────────────────
function getFiltered(filter) {
  if (filter === 'all')  return [...PRODUCTS];
  if (filter === 'sale') return PRODUCTS.filter(p => p.orig);
  return PRODUCTS.filter(p => p.cat === filter);
}

function applySort(list, sort) {
  const l = [...list];
  if (sort === 'price-asc')  l.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') l.sort((a, b) => b.price - a.price);
  if (sort === 'rating')     l.sort((a, b) => b.rating - a.rating);
  return l;
}

function renderProducts(filter, sort) {
  currentFilter = filter;
  currentSort   = sort;
  const list = applySort(getFiltered(filter), sort);
  renderFilteredProducts(list);
}

function renderFilteredProducts(list) {
  const grid = document.getElementById('products-grid');
  document.getElementById('product-count').textContent =
    `Showing ${list.length} product${list.length !== 1 ? 's' : ''}`;

  if (list.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--mid);">
      <div style="font-size:48px;margin-bottom:1rem">🔍</div>
      <p style="font-family:var(--font-serif);font-size:22px;margin-bottom:.5rem">No products found</p>
      <p style="font-size:14px">Try a different search or filter.</p>
    </div>`;
    return;
  }

  grid.innerHTML = list.map(p => cardHTML(p)).join('');
}

function cardHTML(p) {
  const inWish = wishlist.includes(p.id);
  const badgeHTML = p.badge
    ? `<span class="prod-badge badge-${p.badge}">${p.badge}</span>` : '';
  const origHTML = p.orig
    ? `<span class="prod-orig">${formatPrice(p.orig)}</span>` : '';

  return `
    <div class="prod-card" data-id="${p.id}">
      <div class="prod-img" style="background:${p.bgColor}">
        <div class="prod-emoji-bg">${p.emoji}</div>
        ${badgeHTML}
        <button class="wish-btn ${inWish ? 'active' : ''}"
          data-id="${p.id}"
          onclick="toggleWishlist(event, ${p.id})"
          aria-label="Toggle wishlist">
          ${inWish ? '❤️' : '🤍'}
        </button>
        <div class="card-actions">
          <button class="quick-add-btn" onclick="quickAdd(event, ${p.id})">Add to Cart</button>
          <button class="quick-view-btn" onclick="openModal(event, ${p.id})">Quick View</button>
        </div>
      </div>
      <div class="prod-info">
        <div class="prod-cat">${p.cat}</div>
        <div class="prod-name">${p.name}</div>
        <div class="prod-bottom">
          <div>
            <span class="prod-price">${formatPrice(p.price)}</span>
            ${origHTML}
          </div>
          <div class="prod-stars">${stars(p.rating)}</div>
        </div>
      </div>
    </div>`;
}

// ── Quick Add ──────────────────────────────────────────────────────────────────
function quickAdd(e, id) {
  e.stopPropagation();
  addToCart(id, 1);
}

// ── Wishlist ───────────────────────────────────────────────────────────────────
function toggleWishlist(e, id) {
  e.stopPropagation();
  const idx = wishlist.indexOf(id);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist');
  } else {
    wishlist.push(id);
    showToast('❤️ Added to wishlist');
  }
  persist();
  updateWishlistCount();

  // Update button in DOM without full re-render
  const btn = e.currentTarget;
  btn.classList.toggle('active', wishlist.includes(id));
  btn.textContent = wishlist.includes(id) ? '❤️' : '🤍';
}

function updateWishlistCount() {
  document.getElementById('wishlist-count').textContent = wishlist.length;
}

// ── Cart ───────────────────────────────────────────────────────────────────────
function addToCart(id, qty = 1) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const item = cart.find(c => c.id === id);
  if (item) item.qty += qty;
  else cart.push({ id, qty });
  persist();
  updateCartCount();
  showToast(`✦ ${p.name} added to cart`);
}

function updateCartCount() {
  const total = cart.reduce((s, c) => s + c.qty, 0);
  document.getElementById('cart-count').textContent = total;
}

// Cart sidebar open/close
function openCart() {
  const overlay = document.getElementById('cart-overlay');
  overlay.style.display = 'flex';
  requestAnimationFrame(() => {
    overlay.classList.add('open');
    requestAnimationFrame(() => overlay.classList.add('visible'));
  });
  renderCart();
}

function closeCart() {
  const overlay = document.getElementById('cart-overlay');
  overlay.classList.remove('visible');
  setTimeout(() => {
    overlay.classList.remove('open');
    overlay.style.display = 'none';
  }, 350);
}

document.getElementById('cart-toggle').addEventListener('click', openCart);
document.getElementById('cart-close').addEventListener('click', closeCart);
document.getElementById('cart-cont').addEventListener('click', closeCart);

document.getElementById('cart-overlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('cart-overlay')) closeCart();
});

function renderCart() {
  const wrap   = document.getElementById('cart-items-wrap');
  const footer = document.getElementById('cart-footer');

  if (cart.length === 0) {
    wrap.innerHTML = `<div class="cart-empty">
      <div class="cart-empty-icon">🛒</div>
      <h3>Your cart is empty</h3>
      <p>Discover our curated collection</p>
    </div>`;
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';
  const subtotal = cart.reduce((s, c) => {
    const p = PRODUCTS.find(x => x.id === c.id);
    return s + (p ? p.price * c.qty : 0);
  }, 0);
  const shipping = subtotal >= 5000 ? 0 : 250;
  const total    = subtotal + shipping;

  document.getElementById('cart-subtotal').textContent = formatPrice(subtotal);
  document.getElementById('cart-total').textContent    = formatPrice(total);

  wrap.innerHTML = cart.map(c => {
    const p = PRODUCTS.find(x => x.id === c.id);
    if (!p) return '';
    return `<div class="cart-item">
      <div class="cart-item-img">${p.emoji}</div>
      <div class="cart-item-body" style="flex:1">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <div class="cart-item-name">${p.name}</div>
            <div class="cart-item-cat">${p.cat}</div>
            <div class="cart-item-price">${formatPrice(p.price * c.qty)}</div>
          </div>
          <button class="cart-remove-btn" onclick="removeFromCart(${p.id})">Remove</button>
        </div>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
          <span class="qty-val">${c.qty}</span>
          <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  persist();
  updateCartCount();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  persist();
  updateCartCount();
  renderCart();
  showToast('Item removed from cart');
}

function proceedToCheckout() {
  showToast('✦ Redirecting to secure checkout…');
  closeCart();
}


// ── Product Modal ──────────────────────────────────────────────────────────────
function openModal(e, id) {
  e.stopPropagation();
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;

  modalProductId = id;
  modalQty       = 1;

  const badgeColors = { new: 'background:var(--dark);color:var(--accent)', sale: 'background:var(--red);color:#fff', hot: 'background:var(--accent);color:var(--dark)' };

  document.getElementById('modal-img').style.background   = p.bgColor;
  document.getElementById('modal-img').textContent        = p.emoji;
  document.getElementById('modal-name').textContent       = p.name;
  document.getElementById('modal-stars').textContent      = stars(p.rating);
  document.getElementById('modal-price').textContent      = formatPrice(p.price);
  document.getElementById('modal-orig').textContent       = p.orig ? formatPrice(p.orig) : '';
  document.getElementById('modal-desc').textContent       = p.desc;
  document.getElementById('modal-qty').textContent        = modalQty;

  const badge = document.getElementById('modal-badge');
  if (p.badge) {
    badge.textContent  = p.badge.toUpperCase();
    badge.style.cssText = badgeColors[p.badge] || '';
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }

  // Wishlist button
  const wishBtn = document.getElementById('modal-wish-btn');
  wishBtn.textContent = wishlist.includes(id) ? '❤️ In Wishlist' : '♡ Add to Wishlist';
  wishBtn.onclick = () => {
    const idx = wishlist.indexOf(id);
    if (idx > -1) { wishlist.splice(idx, 1); wishBtn.textContent = '♡ Add to Wishlist'; showToast('Removed from wishlist'); }
    else           { wishlist.push(id); wishBtn.textContent = '❤️ In Wishlist'; showToast('❤️ Added to wishlist'); }
    persist();
    updateWishlistCount();
    // sync grid wishlist button
    const gridWish = document.querySelector(`.wish-btn[data-id="${id}"]`);
    if (gridWish) {
      gridWish.classList.toggle('active', wishlist.includes(id));
      gridWish.textContent = wishlist.includes(id) ? '❤️' : '🤍';
    }
  };

  document.getElementById('modal-add-btn').onclick = () => {
    addToCart(id, modalQty);
    closeModal();
  };

  document.getElementById('modal-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function modalQtyChange(delta) {
  modalQty = Math.max(1, modalQty + delta);
  document.getElementById('modal-qty').textContent = modalQty;
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});


// ── Promo code ─────────────────────────────────────────────────────────────────
function copyCode() {
  navigator.clipboard.writeText('MAISON20').then(() => {
    showToast('✦ Code MAISON20 copied to clipboard!');
    document.getElementById('promo-label').textContent = 'Copied!';
    setTimeout(() => {
      document.getElementById('promo-label').textContent = 'MAISON20';
    }, 2000);
  }).catch(() => {
    showToast('✦ Code: MAISON20');
  });
}

// ── Filter from category cards / nav ──────────────────────────────────────────
function filterAndScroll(cat) {
  currentFilter = cat;
  // Update filter tab active state
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.filter === cat);
  });
  renderProducts(cat, currentSort);
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

// ── Newsletter ─────────────────────────────────────────────────────────────────
function subscribeNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input[type="email"]');
  showToast(`✦ Welcome! ${input.value} has been subscribed.`);
  input.value = '';
}

// ── Contact form ───────────────────────────────────────────────────────────────
function submitContact(e) {
  e.preventDefault();
  showToast('✦ Message sent! We\'ll reply within 24 hours.');
  e.target.reset();
}

// ── Keyboard shortcuts ─────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
    closeModal();
    document.getElementById('search-bar').classList.remove('open');
    closeMobileMenu();
  }
});

// ── Intersection observer (scroll-in animation) ────────────────────────────────
const observeEntrance = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.12 });

function setupAnimations() {
  document.querySelectorAll('.cat-card, .feature-item, .about-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity .5s ease, transform .5s ease';
    observeEntrance.observe(el);
  });
}

// ── Initialise ─────────────────────────────────────────────────────────────────
function init() {
  renderProducts('all', 'default');
  updateCartCount();
  updateWishlistCount();
  setupAnimations();
}

document.addEventListener('DOMContentLoaded', init);
