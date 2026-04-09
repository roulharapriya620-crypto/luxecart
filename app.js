/* ═══════════════════════════════════════════════════════
   LuxeCart — app.js
   Table of Contents:
     1.  Product Data
     2.  App State
     3.  DOM Helper
     4.  Render Products
     5.  Category Filter
     6.  Sort Filter
     7.  View Toggle (Grid / List)
     8.  Wishlist
     9.  Cart — Add / Remove / Change Qty
    10.  Cart UI Update
    11.  Cart Panel Open / Close
    12.  Product Detail Modal
    13.  Checkout Modal — Render
    14.  Checkout — Step 1  (Shipping)
    15.  Checkout — Step 2  (Payment)
    16.  Checkout — Step 3  (Confirmation)
    17.  Checkout — Finish Order
    18.  Newsletter
    19.  Promo Code
    20.  Toast Notifications
    21.  Navbar Scroll Effect
    22.  Back-to-Top Button
    23.  Event Listeners (wired once on DOMContentLoaded)
    24.  Init
═══════════════════════════════════════════════════════ */


/* ─────────────────────────────────────────────────────
   1. PRODUCT DATA
   Each object has:
     id      – unique number key
     name    – display name
     cat     – category string (matches filter chips)
     price   – current price in INR
     old     – original price (null = no discount)
     emoji   – display graphic
     rating  – integer 1–5
     badge   – "new" | "sale" | null
     desc    – longer description for product modal
───────────────────────────────────────────────────── */
const PRODUCTS = [
  {
    id: 1,
    name: 'Wireless Noise-Cancelling Headphones',
    cat: 'Electronics',
    price: 2999,
    old: 3999,
    emoji: '🎧',
    rating: 5,
    badge: 'sale',
    desc: 'Premium sound engineering with 30-hour battery life, adaptive active noise cancellation, and ultra-comfortable over-ear design. Perfect for work and travel.'
  },
  {
    id: 2,
    name: 'Minimalist Leather Watch',
    cat: 'Accessories',
    price: 1899,
    old: null,
    emoji: '⌚',
    rating: 5,
    badge: 'new',
    desc: 'Hand-crafted from genuine Italian leather with a Swiss quartz movement. Slim profile that transitions effortlessly from boardroom to weekend.'
  },
  {
    id: 3,
    name: 'Ergonomic Mechanical Keyboard',
    cat: 'Electronics',
    price: 1499,
    old: null,
    emoji: '⌨️',
    rating: 4,
    badge: null,
    desc: 'Cherry MX Blue switches with satisfying tactile feedback, full RGB backlighting, and an aircraft-grade aluminium chassis built to last a decade.'
  },
  {
    id: 4,
    name: 'Linen Oversized Blazer',
    cat: 'Fashion',
    price: 1290,
    old: 1690,
    emoji: '🧥',
    rating: 4,
    badge: 'sale',
    desc: 'Premium Belgian linen blend with a relaxed, oversized cut. Structured shoulders, unlined body for breathability. Available in Ecru and Slate.'
  },
  {
    id: 5,
    name: 'Ceramic Pour-Over Coffee Set',
    cat: 'Home',
    price: 790,
    old: null,
    emoji: '☕',
    rating: 5,
    badge: 'new',
    desc: 'Hand-thrown ceramic dripper and matching server, paired with two 240ml cups. Perfect for the slow morning ritual. Microwave and dishwasher safe.'
  },
  {
    id: 6,
    name: 'Ultrawide Monitor 34"',
    cat: 'Electronics',
    price: 54999,
    old: 69999,
    emoji: '🖥️',
    rating: 5,
    badge: 'sale',
    desc: 'Nano IPS curved panel with 144Hz refresh rate, 1ms response time, USB-C 65W Power Delivery, and factory-calibrated colour accuracy at ΔE < 2.'
  },
  {
    id: 7,
    name: 'Yoga Mat — Natural Cork',
    cat: 'Sports',
    price: 890,
    old: null,
    emoji: '🧘',
    rating: 4,
    badge: null,
    desc: 'Sustainably harvested natural cork surface provides superior grip when wet. 6mm thick TPE base with alignment lines. Carry strap included.'
  },
  {
    id: 8,
    name: 'Handwoven Rattan Tote',
    cat: 'Accessories',
    price: 650,
    old: null,
    emoji: '👜',
    rating: 4,
    badge: 'new',
    desc: 'Ethically sourced rattan from Lombok artisans. Full grain leather top handles, magnetic snap closure, and an interior zip pocket.'
  },
  {
    id: 9,
    name: 'Smart HEPA Air Purifier',
    cat: 'Home',
    price: 2190,
    old: 2790,
    emoji: '💨',
    rating: 5,
    badge: 'sale',
    desc: 'True HEPA H13 + activated carbon with 360° air intake. Covers 600 sq ft in 20 minutes. App control, auto mode, real-time AQI display.'
  },
  {
    id: 10,
    name: 'Trail Running Shoes',
    cat: 'Sports',
    price: 1690,
    old: null,
    emoji: '👟',
    rating: 5,
    badge: null,
    desc: 'Vibram Megagrip outsole for technical terrain. Sock-fit upper with no-tie laces. 8mm drop, 30mm stack height, and a rock plate for protection.'
  },
  {
    id: 11,
    name: 'Extra-Fine Merino Crew Neck',
    cat: 'Fashion',
    price: 950,
    old: null,
    emoji: '👕',
    rating: 4,
    badge: null,
    desc: '17.5 micron merino wool — the finest commercially available. Naturally odour-resistant, temperature-regulating, and machine washable on cold.'
  },
  {
    id: 12,
    name: 'Portable SSD 1TB',
    cat: 'Electronics',
    price: 1190,
    old: 1590,
    emoji: '💾',
    rating: 5,
    badge: 'sale',
    desc: 'USB 3.2 Gen 2×2 with sequential read of 2,100 MB/s. Bus-powered, titanium-grade housing, IP55 water and dust resistance. Works with phones too.'
  }
];


/* ─────────────────────────────────────────────────────
   2. APP STATE
   Single source of truth. Components read from here
   and call setter functions to mutate it.
───────────────────────────────────────────────────── */
const state = {
  cart:        [],        // Array<{ ...product, qty: number }>
  wishlist:    new Set(), // Set<product.id>
  currentCat:  'All',     // Active category filter string
  currentSort: 'default', // Active sort key
  currentView: 'grid',    // 'grid' | 'list'
  checkoutStep: 1,        // 1 | 2 | 3
  checkoutForm: {}        // Collected form field values
};


/* ─────────────────────────────────────────────────────
   3. DOM HELPER
   Shorthand for getElementById to keep code terse.
───────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);


/* ─────────────────────────────────────────────────────
   4. RENDER PRODUCTS
   Called whenever cat, sort, search, or cart changes.
   Builds product card HTML and injects into the grid.
───────────────────────────────────────────────────── */
function renderProducts() {
  const searchTerm = $('searchInput').value.toLowerCase().trim();

  // ── Filter by category & search query ──────────────
  let list = PRODUCTS.filter(p => {
    const matchCat    = state.currentCat === 'All' || p.cat === state.currentCat;
    const matchSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm);
    return matchCat && matchSearch;
  });

  // ── Sort ────────────────────────────────────────────
  // Spread first to avoid mutating the original PRODUCTS array
  switch (state.currentSort) {
    case 'price-asc':  list = [...list].sort((a, b) => a.price - b.price);                break;
    case 'price-desc': list = [...list].sort((a, b) => b.price - a.price);                break;
    case 'rating':     list = [...list].sort((a, b) => b.rating - a.rating);              break;
    case 'name':       list = [...list].sort((a, b) => a.name.localeCompare(b.name));     break;
    default: /* 'default' — keep insertion order */                                        break;
  }

  // ── Update results count text ───────────────────────
  $('resultsInfo').textContent =
    `Showing ${list.length} product${list.length !== 1 ? 's' : ''}`;

  // ── Build HTML ──────────────────────────────────────
  const grid = $('productsGrid');
  grid.innerHTML = '';

  if (list.length === 0) {
    grid.innerHTML =
      '<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--muted);">No products found 😔</div>';
    return;
  }

  list.forEach((p, index) => {
    const inCart   = state.cart.some(c => c.id === p.id);
    const inWish   = state.wishlist.has(p.id);
    const discount = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;

    // Badge label: show percentage for sale, text for others
    const badgeHTML = p.badge
      ? `<span class="card-badge badge-${p.badge}">${p.badge === 'sale' ? `−${discount}%` : p.badge}</span>`
      : '';

    // Wish heart (filled vs outline)
    const wishHTML =
      `<button class="card-wishlist ${inWish ? 'wished' : ''}"
               data-wish="${p.id}" title="Wishlist">
        ${inWish ? '♥' : '♡'}
       </button>`;

    // Star string: e.g. rating=4 → "★★★★☆"
    const starsStr = '★'.repeat(p.rating) + '☆'.repeat(5 - p.rating);

    // Old price HTML (only when a discount exists)
    const oldPriceHTML = p.old
      ? `<span class="old-p">${fmt(p.old)}</span>`
      : '';

    const card = document.createElement('div');
    card.className = 'product-card';
    card.style.animationDelay = `${index * 0.045}s`;
    card.dataset.id = p.id;

    card.innerHTML = `
      <div class="card-img">
        <span>${p.emoji}</span>
        ${badgeHTML}
        ${wishHTML}
      </div>
      <div class="card-body">
        <div class="card-cat">${p.cat}</div>
        <div class="card-name">${p.name}</div>
        <div class="card-stars">${starsStr} <span>(${p.rating}.0)</span></div>
        <div class="card-footer">
          <div class="card-price">
            ${oldPriceHTML}
            ${fmt(p.price)}
          </div>
          <button class="add-btn ${inCart ? 'in-cart' : ''}" data-add="${p.id}">
            ${inCart ? '✓ Added' : '+ Add'}
          </button>
        </div>
      </div>`;

    grid.appendChild(card);
  });
}

// Format number as Indian Rupee string  e.g.  2999 → "₹2,999"
function fmt(n) {
  return '₹' + n.toLocaleString('en-IN');
}

// Build star string (used in modals too)
function starsStr(n) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}


/* ─────────────────────────────────────────────────────
   5. CATEGORY FILTER
   Called when user clicks a .cat-item tile.
───────────────────────────────────────────────────── */
function filterCat(cat, el) {
  state.currentCat = cat;
  // Update active class on tiles
  document.querySelectorAll('.cat-item').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderProducts();
}


/* ─────────────────────────────────────────────────────
   6. SORT FILTER
   Called when user clicks a .filter-chip button.
───────────────────────────────────────────────────── */
function filterSort(sort, el) {
  state.currentSort = sort;
  // Update active class on chips
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderProducts();
}


/* ─────────────────────────────────────────────────────
   7. VIEW TOGGLE (Grid / List)
───────────────────────────────────────────────────── */
function setView(view) {
  state.currentView = view;
  $('productsGrid').classList.toggle('list-view', view === 'list');
  $('gridViewBtn').classList.toggle('active', view === 'grid');
  $('listViewBtn').classList.toggle('active', view === 'list');
}


/* ─────────────────────────────────────────────────────
   8. WISHLIST
   Toggle product in/out of state.wishlist Set.
   Re-render products so the heart icon updates.
───────────────────────────────────────────────────── */
function toggleWishlist(id) {
  if (state.wishlist.has(id)) {
    state.wishlist.delete(id);
    showToast('Removed from wishlist');
  } else {
    state.wishlist.add(id);
    showToast('♥ Added to wishlist');
  }
  renderProducts();
}


/* ─────────────────────────────────────────────────────
   9. CART — ADD / REMOVE / CHANGE QTY

   addToCart(id)
     • Finds product by id in PRODUCTS array.
     • If already in cart → does nothing (no duplicates).
     • Else pushes { ...product, qty: 1 } onto state.cart.
     • Fires toast + refreshes UI.

   changeQty(id, delta)
     • delta = +1 (increment) or -1 (decrement).
     • Math.max(1, qty+delta) prevents dropping below 1.
     • Re-renders cart panel UI.

   removeFromCart(id)
     • Filters the item out of state.cart.
     • Re-renders cart panel + product grid.
───────────────────────────────────────────────────── */
function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;

  if (!state.cart.find(c => c.id === id)) {
    state.cart.push({ ...product, qty: 1 });
    // Trim long names in toast message
    const name = product.name.length > 30
      ? product.name.slice(0, 30) + '…'
      : product.name;
    showToast(`${name} added to cart`);
  }

  updateCartUI();
  renderProducts(); // Refresh "✓ Added" button state
}

function changeQty(id, delta) {
  state.cart = state.cart.map(item =>
    item.id === id
      ? { ...item, qty: Math.max(1, item.qty + delta) }
      : item
  );
  updateCartUI();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(item => item.id !== id);
  updateCartUI();
  renderProducts();
}


/* ─────────────────────────────────────────────────────
   10. CART UI UPDATE
   Recalculates totals and rebuilds the cart panel DOM.
   Called after every cart mutation.
───────────────────────────────────────────────────── */
function updateCartUI() {
  // ── Totals ──────────────────────────────────────────
  const totalQty  = state.cart.reduce((sum, c) => sum + c.qty, 0);
  const subtotal  = state.cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const shipping  = subtotal >= 999 ? 0 : 49;   // Free above ₹999
  const total     = subtotal + shipping;

  // ── Nav badge ───────────────────────────────────────
  $('cartCount').textContent = totalQty;

  // ── Footer summary ──────────────────────────────────
  $('cartSubtotal').textContent = fmt(subtotal);
  $('cartShipping').innerHTML   = shipping === 0
    ? '<span class="free-shipping">Free 🎉</span>'
    : fmt(shipping);
  $('cartTotal').textContent    = fmt(total);
  $('cartFooter').style.display = state.cart.length ? 'block' : 'none';

  // ── Item list ───────────────────────────────────────
  const body = $('cartBody');

  if (state.cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛍</div>
        <p>Your cart is empty.</p>
        <p style="margin-top:.4rem;font-size:.8rem;">Add something beautiful!</p>
      </div>`;
    return;
  }

  body.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <div class="ci-thumb">${item.emoji}</div>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">${fmt(item.price * item.qty)}</div>
        <div class="ci-controls">
          <button class="qty-btn" data-qtyid="${item.id}" data-delta="-1">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" data-qtyid="${item.id}" data-delta="1">+</button>
        </div>
      </div>
      <button class="ci-remove" data-rmid="${item.id}">✕</button>
    </div>`).join('');
}


/* ─────────────────────────────────────────────────────
   11. CART PANEL — OPEN / CLOSE
───────────────────────────────────────────────────── */
function openCart() {
  $('cartOverlay').classList.add('open');
  $('cartPanel').classList.add('open');
  document.body.style.overflow = 'hidden';   // Prevent background scroll
}

function closeCart() {
  $('cartOverlay').classList.remove('open');
  $('cartPanel').classList.remove('open');
  document.body.style.overflow = '';
}


/* ─────────────────────────────────────────────────────
   12. PRODUCT DETAIL MODAL
───────────────────────────────────────────────────── */
function openProductModal(product) {
  const discount   = product.old
    ? Math.round((1 - product.price / product.old) * 100)
    : 0;

  const priceHTML = product.old
    ? `<span class="modal-old">${fmt(product.old)}</span>
       <span class="modal-save">Save ${discount}%</span>`
    : '';

  $('modalContent').innerHTML = `
    <div class="modal-top">
      <div class="modal-img-box">${product.emoji}</div>
      <div class="modal-info">
        <div class="modal-cat">${product.cat}</div>
        <h2 class="modal-name">${product.name}</h2>
        <div class="modal-stars">${starsStr(product.rating)} (${product.rating}.0)</div>
        <div class="modal-price-row">
          <span class="modal-price">${fmt(product.price)}</span>
          ${priceHTML}
        </div>
        <p class="modal-desc">${product.desc}</p>
        <div class="modal-tags">
          ${['Premium Quality','Fast Delivery','Free Returns','Authentic']
              .map(t => `<span class="modal-tag">${t}</span>`)
              .join('')}
        </div>
      </div>
    </div>
    <div class="modal-actions">
      <button class="modal-close-btn" id="modalCloseBtn">✕ Close</button>
      <button class="modal-add-btn" data-modalAdd="${product.id}">
        ${state.cart.find(c => c.id === product.id) ? '✓ Already in Cart' : '+ Add to Cart'}
      </button>
    </div>`;

  $('productModal').classList.add('open');
  document.body.style.overflow = 'hidden';

  // Wire close button (created dynamically, so bind here)
  $('modalCloseBtn').addEventListener('click', closeProductModal);
}

function closeProductModal() {
  $('productModal').classList.remove('open');
  document.body.style.overflow = '';
}


/* ─────────────────────────────────────────────────────
   13. CHECKOUT MODAL — RENDER
   Builds the correct step UI and injects it into
   #checkoutContent. Called after every step change.
───────────────────────────────────────────────────── */
function renderCheckout() {
  const subtotal = state.cart.reduce((s, c) => s + c.price * c.qty, 0);
  const shipping = subtotal >= 999 ? 0 : 49;
  const total    = subtotal + shipping;
  const step     = state.checkoutStep;

  // ── Step indicator HTML ─────────────────────────────
  function stepClass(n) {
    if (step > n)  return 'done';
    if (step === n) return 'active';
    return '';
  }

  const stepsHTML = `
    <div class="co-steps">
      <div class="co-step ${stepClass(1)}">
        <div class="co-step-num">${step > 1 ? '✓' : '1'}</div>
        <div class="co-step-label">Shipping</div>
      </div>
      <div class="co-step ${stepClass(2)}">
        <div class="co-step-num">${step > 2 ? '✓' : '2'}</div>
        <div class="co-step-label">Payment</div>
      </div>
      <div class="co-step ${stepClass(3)}">
        <div class="co-step-num">3</div>
        <div class="co-step-label">Confirm</div>
      </div>
    </div>`;

  // ── Mini order summary (shown in steps 1 & 2) ───────
  const summaryHTML = `
    <div class="order-summary">
      <div class="os-heading">Order Summary</div>
      ${state.cart.map(c =>
        `<div class="os-row">
           <span>${c.name.slice(0, 28)}${c.name.length > 28 ? '…' : ''} ×${c.qty}</span>
           <span>${fmt(c.price * c.qty)}</span>
         </div>`
      ).join('')}
      <div class="os-row">
        <span>Shipping</span>
        <span>${shipping === 0 ? 'Free' : fmt(shipping)}</span>
      </div>
      <div class="os-total">
        <span>Total</span>
        <span class="os-total-amt">${fmt(total)}</span>
      </div>
    </div>`;

  // ── Build content for current step ─────────────────
  const f = state.checkoutForm;
  let body = stepsHTML;

  if (step === 1) {
    body += `
      <h2 class="co-title">Shipping Details</h2>
      ${summaryHTML}
      <div class="form-grid">
        <div class="form-group">
          <label class="form-label">First Name</label>
          <input class="form-input" id="coFirst" placeholder="Rahul" value="${f.first || ''}" />
        </div>
        <div class="form-group">
          <label class="form-label">Last Name</label>
          <input class="form-input" id="coLast" placeholder="Sharma" value="${f.last || ''}" />
        </div>
        <div class="form-group full">
          <label class="form-label">Email Address</label>
          <input class="form-input" id="coEmail" placeholder="rahul@email.com" value="${f.email || ''}" type="email" />
        </div>
        <div class="form-group full">
          <label class="form-label">Phone Number</label>
          <input class="form-input" id="coPhone" placeholder="+91 98765 43210" value="${f.phone || ''}" />
        </div>
        <div class="form-group full">
          <label class="form-label">Delivery Address</label>
          <input class="form-input" id="coAddr" placeholder="House / Flat / Street" value="${f.addr || ''}" />
        </div>
        <div class="form-group">
          <label class="form-label">City</label>
          <input class="form-input" id="coCity" placeholder="Mumbai" value="${f.city || ''}" />
        </div>
        <div class="form-group">
          <label class="form-label">PIN Code</label>
          <input class="form-input" id="coPin" placeholder="400001" value="${f.pin || ''}" maxlength="6" />
        </div>
      </div>
      <div class="co-actions">
        <button class="co-back" id="coCancel">Cancel</button>
        <button class="co-next" id="coStep1Next">Continue to Payment →</button>
      </div>`;

  } else if (step === 2) {
    body += `
      <h2 class="co-title">Payment Details</h2>
      <div class="form-grid">
        <div class="form-group full">
          <label class="form-label">Cardholder Name</label>
          <input class="form-input" id="coCardName" placeholder="RAHUL SHARMA" value="${f.cardName || ''}" />
        </div>
        <div class="form-group full">
          <label class="form-label">Card Number</label>
          <input class="form-input" id="coCard" placeholder="1234  5678  9012  3456"
                 maxlength="19" value="${f.card || ''}" />
        </div>
        <div class="form-group">
          <label class="form-label">Expiry (MM/YY)</label>
          <input class="form-input" id="coExp" placeholder="08/27" maxlength="5" value="${f.exp || ''}" />
        </div>
        <div class="form-group">
          <label class="form-label">CVV</label>
          <input class="form-input" id="coCvv" placeholder="●●●" maxlength="3"
                 type="password" value="${f.cvv || ''}" />
        </div>
      </div>
      <div style="display:flex;gap:.5rem;margin:.4rem 0 1rem;flex-wrap:wrap;">
        <span class="pay-badge">VISA</span>
        <span class="pay-badge">Mastercard</span>
        <span class="pay-badge">RuPay</span>
        <span class="pay-badge">UPI</span>
      </div>
      <div class="co-actions">
        <button class="co-back" id="coStep2Back">← Back</button>
        <button class="co-next" id="coStep2Next">Pay ${fmt(total)} →</button>
      </div>`;

  } else if (step === 3) {
    const orderId = 'LC' + Date.now().toString().slice(-8);
    body += `
      <div class="success-screen">
        <div class="success-icon">🎉</div>
        <h2 class="success-title">Order Placed!</h2>
        <p class="success-msg">
          Thank you, ${f.first || 'there'}! Your ${state.cart.length} item${state.cart.length > 1 ? 's' : ''}
          will be delivered to <strong>${f.city || 'your address'}</strong> within 3–5 business days.
        </p>
        <p class="success-oid">Order ID: <span>#${orderId}</span></p>
        <p style="color:var(--gold);font-weight:700;font-family:var(--font-display);font-size:1.3rem;margin-bottom:1.5rem;">
          Total charged: ${fmt(total)}
        </p>
        <button class="checkout-btn" id="finishOrderBtn">Continue Shopping</button>
      </div>`;
  }

  $('checkoutContent').innerHTML = body;

  // ── Bind step-specific buttons ──────────────────────
  if (step === 1) {
    $('coCancel')    .addEventListener('click', closeCheckout);
    $('coStep1Next') .addEventListener('click', handleStep1);

  } else if (step === 2) {
    // Auto-format card number into groups of 4
    $('coCard').addEventListener('input', e => {
      let val = e.target.value.replace(/\D/g, '').slice(0, 16);
      e.target.value = val.replace(/(.{4})/g, '$1 ').trim();
    });
    $('coStep2Back').addEventListener('click', () => {
      state.checkoutStep = 1;
      renderCheckout();
    });
    $('coStep2Next').addEventListener('click', handleStep2);

  } else if (step === 3) {
    $('finishOrderBtn').addEventListener('click', finishOrder);
  }
}


/* ─────────────────────────────────────────────────────
   14. CHECKOUT — STEP 1 (Shipping validation)
   Reads form values into state.checkoutForm.
   Shows toast on missing required fields.
───────────────────────────────────────────────────── */
function handleStep1() {
  const f = state.checkoutForm;
  f.first = $('coFirst').value.trim();
  f.last  = $('coLast') .value.trim();
  f.email = $('coEmail').value.trim();
  f.phone = $('coPhone').value.trim();
  f.addr  = $('coAddr') .value.trim();
  f.city  = $('coCity') .value.trim();
  f.pin   = $('coPin')  .value.trim();

  if (!f.first || !f.email || !f.addr || !f.city) {
    showToast('Please fill in all required fields');
    return;
  }

  state.checkoutStep = 2;
  renderCheckout();
}


/* ─────────────────────────────────────────────────────
   15. CHECKOUT — STEP 2 (Payment validation)
───────────────────────────────────────────────────── */
function handleStep2() {
  const f = state.checkoutForm;
  f.cardName = $('coCardName').value.trim();
  f.card     = $('coCard')    .value.trim();
  f.exp      = $('coExp')     .value.trim();
  f.cvv      = $('coCvv')     .value.trim();

  const rawCard = f.card.replace(/\s/g, '');

  if (!f.cardName || rawCard.length !== 16 || !f.exp || f.cvv.length !== 3) {
    showToast('Please enter valid payment details');
    return;
  }

  state.checkoutStep = 3;
  renderCheckout();
}


/* ─────────────────────────────────────────────────────
   16. CHECKOUT — OPEN / CLOSE
───────────────────────────────────────────────────── */
function openCheckout() {
  closeCart();                     // Close cart panel first
  state.checkoutStep = 1;
  state.checkoutForm = {};
  renderCheckout();
  $('checkoutModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  $('checkoutModal').classList.remove('open');
  document.body.style.overflow = '';
}


/* ─────────────────────────────────────────────────────
   17. CHECKOUT — FINISH ORDER
   Clears cart and closes modal after successful order.
───────────────────────────────────────────────────── */
function finishOrder() {
  state.cart = [];
  updateCartUI();
  renderProducts();
  closeCheckout();
  showToast('🎊 Thank you for your order!');
}


/* ─────────────────────────────────────────────────────
   18. NEWSLETTER
───────────────────────────────────────────────────── */
function handleNewsletter() {
  const email = $('newsEmail').value.trim();

  if (!email || !email.includes('@') || !email.includes('.')) {
    showToast('Please enter a valid email address');
    return;
  }

  showToast('🎊 Subscribed! Welcome to LuxeCart.');
  $('newsEmail').value = '';
}


/* ─────────────────────────────────────────────────────
   19. PROMO CODE
───────────────────────────────────────────────────── */
function applyPromo() {
  const code = $('promoInput').value.trim().toUpperCase();

  if (code === 'LUXE20') {
    showToast('🎉 20% discount applied! (Demo mode)');
  } else if (code) {
    showToast('Invalid promo code. Try LUXE20');
  }

  $('promoInput').value = '';
}


/* ─────────────────────────────────────────────────────
   20. TOAST NOTIFICATIONS
   Creates a self-dismissing .toast element in
   #toastContainer and removes it after 2.5 seconds.
───────────────────────────────────────────────────── */
function showToast(message) {
  const container = $('toastContainer');

  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `
    <div class="toast-icon">✓</div>
    <span>${message}</span>`;

  container.appendChild(el);

  // Auto-dismiss: fade out then remove from DOM
  setTimeout(() => {
    el.style.transition = 'opacity 0.3s, transform 0.3s';
    el.style.opacity    = '0';
    el.style.transform  = 'translateX(30px)';
    setTimeout(() => el.remove(), 300);
  }, 2500);
}


/* ─────────────────────────────────────────────────────
   21. NAVBAR SCROLL EFFECT
   Adds .scrolled class (adds shadow) when page
   is scrolled down. Also highlights active nav link
   based on which section is in view.
───────────────────────────────────────────────────── */
function handleScroll() {
  const navbar = $('navbar');
  const backTop = $('backTop');

  // Shadow on scroll
  navbar.classList.toggle('scrolled', window.scrollY > 30);

  // Show / hide back-to-top
  backTop.classList.toggle('visible', window.scrollY > 600);

  // Active nav link highlight
  const sections = ['hero', 'shop', 'features', 'newsletter'];
  let current = 'hero';

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 120) {
      current = id;
    }
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle(
      'active',
      link.getAttribute('href') === '#' + current
    );
  });
}


/* ─────────────────────────────────────────────────────
   22. BACK-TO-TOP
───────────────────────────────────────────────────── */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


/* ─────────────────────────────────────────────────────
   23. MOBILE MENU
───────────────────────────────────────────────────── */
function toggleMobileMenu() {
  $('mobileMenu').classList.toggle('open');
}

function closeMobileMenu() {
  $('mobileMenu').classList.remove('open');
}


/* ─────────────────────────────────────────────────────
   23. EVENT LISTENERS
   All listeners are wired here in one place once
   the DOM is ready, rather than scattered in HTML.
───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  // ── Navbar ──────────────────────────────────────────
  $('cartTriggerBtn') .addEventListener('click', openCart);
  $('hamburgerBtn')   .addEventListener('click', toggleMobileMenu);

  // Mobile menu links — close menu on click
  document.querySelectorAll('.mob-link').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // ── Cart panel ──────────────────────────────────────
  $('cartCloseBtn')   .addEventListener('click', closeCart);
  $('cartOverlay')    .addEventListener('click', closeCart);

  // Cart body — delegated: qty buttons & remove buttons
  $('cartBody').addEventListener('click', e => {
    const qtyBtn = e.target.closest('[data-qtyid]');
    const rmBtn  = e.target.closest('[data-rmid]');

    if (qtyBtn) {
      changeQty(+qtyBtn.dataset.qtyid, +qtyBtn.dataset.delta);
    }
    if (rmBtn) {
      removeFromCart(+rmBtn.dataset.rmid);
    }
  });

  $('checkoutOpenBtn').addEventListener('click', openCheckout);

  // Promo code
  $('promoApplyBtn').addEventListener('click', applyPromo);

  // ── Product grid — delegated ─────────────────────────
  // Handles: card click (modal), add button, wishlist heart
  $('productsGrid').addEventListener('click', e => {
    // Wishlist heart
    const wishBtn = e.target.closest('[data-wish]');
    if (wishBtn) {
      e.stopPropagation();
      toggleWishlist(+wishBtn.dataset.wish);
      return;
    }

    // Add-to-cart button
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      e.stopPropagation();
      addToCart(+addBtn.dataset.add);
      return;
    }

    // Card click → open product modal
    const card = e.target.closest('.product-card');
    if (card) {
      const product = PRODUCTS.find(p => p.id === +card.dataset.id);
      if (product) openProductModal(product);
    }
  });

  // ── Product modal — overlay click to close ───────────
  $('productModal').addEventListener('click', e => {
    if (e.target === $('productModal')) closeProductModal();
  });

  // Product modal add button (delegated, injected dynamically)
  $('modalContent').addEventListener('click', e => {
    const addBtn = e.target.closest('[data-modalAdd]');
    if (addBtn) {
      addToCart(+addBtn.dataset.modalAdd);
      closeProductModal();
    }
  });

  // ── Checkout overlay click to close ─────────────────
  $('checkoutModal').addEventListener('click', e => {
    if (e.target === $('checkoutModal')) closeCheckout();
  });

  // ── Category strip ────────────────────────────────
  $('catStrip').addEventListener('click', e => {
    const item = e.target.closest('.cat-item');
    if (item) filterCat(item.dataset.cat, item);
  });

  // ── Sort chips ────────────────────────────────────
  $('sortChips').addEventListener('click', e => {
    const chip = e.target.closest('.filter-chip');
    if (chip) filterSort(chip.dataset.sort, chip);
  });

  // ── Search input (live filtering) ────────────────
  $('searchInput').addEventListener('input', renderProducts);

  // ── View toggle ───────────────────────────────────
  $('gridViewBtn').addEventListener('click', () => setView('grid'));
  $('listViewBtn').addEventListener('click', () => setView('list'));

  // ── Newsletter ────────────────────────────────────
  $('newsBtn').addEventListener('click', handleNewsletter);

  $('newsEmail').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleNewsletter();
  });

  // ── Back to top ───────────────────────────────────
  $('backTop').addEventListener('click', scrollToTop);

  // ── Scroll ────────────────────────────────────────
  window.addEventListener('scroll', handleScroll, { passive: true });

  // ── Init ──────────────────────────────────────────
  renderProducts();
  updateCartUI();
});
