/* ── Consuelis App ── */

const BASE = 'https://images.unsplash.com/photo-';
const P = '?w=600&h=600&fit=crop&auto=format&q=80';

const PRODUCTS = [
  { id:1,  name:'Velvet Lip Rouge',         brand:'Consuelis',  price:28,  orig:38,  emoji:'💄', img:BASE+'1596462502278-27bfdc403348'+P, cat:'lips',     shades:['#C4847A','#8B1A1A','#D4698A','#E8A080'], rating:4.8, reviews:312, badge:'Best Seller' },
  { id:2,  name:'Glow Serum Foundation',    brand:'Consuelis',  price:45,  orig:55,  emoji:'✨', img:BASE+'1571781926291-c477ebfd024b'+P, cat:'face',     shades:['#F5DCBA','#E0B890','#C89060','#A06030'], rating:4.9, reviews:521, badge:'New' },
  { id:3,  name:'Midnight Kohl Liner',      brand:'Consuelis',  price:18,  orig:null, emoji:'🖊️', img:BASE+'1564415315949-7a0c4c73aab4'+P, cat:'eyes',     shades:['#1A1A1A','#2C4A6A','#4A2A6A','#1A4A1A'], rating:4.7, reviews:189, badge:null },
  { id:4,  name:'Nude Illusion Palette',    brand:'Consuelis',  price:62,  orig:78,  emoji:'🎨', img:BASE+'1512496015851-a90fb38ba796'+P, cat:'eyes',     shades:['#E8D0B8','#C4A880','#9A7850','#6A4830'], rating:4.9, reviews:644, badge:'Best Seller' },
  { id:5,  name:'Rose Glow Blush',          brand:'Consuelis',  price:32,  orig:null, emoji:'🌸', img:BASE+'1522335789203-aabd1fc54bc9'+P, cat:'face',     shades:['#F0A0A0','#E07878','#C05858','#A83858'], rating:4.6, reviews:228, badge:null },
  { id:6,  name:'Luminous Setting Spray',   brand:'Consuelis',  price:24,  orig:29,  emoji:'💫', img:BASE+'1583209814683-c023dd293cc6'+P, cat:'face',     shades:null,                                       rating:4.8, reviews:395, badge:'Sale' },
  { id:7,  name:'Glass Skin Serum',         brand:'Consuelis',  price:68,  orig:85,  emoji:'💎', img:BASE+'1576426863848-c21f53c60b19'+P, cat:'skincare',  shades:null,                                       rating:5.0, reviews:187, badge:'New' },
  { id:8,  name:'Petal Soft Lip Balm',      brand:'Consuelis',  price:16,  orig:null, emoji:'🌹', img:BASE+'1598452963314-b09f397a5c48'+P, cat:'lips',     shades:['#FFB0A0','#FF9080','#D0606A','#A84058'], rating:4.5, reviews:156, badge:null },
  { id:9,  name:'Lash Drama Mascara',       brand:'Consuelis',  price:22,  orig:28,  emoji:'👁️', img:BASE+'1487412947147-5cebf100ffc2'+P, cat:'eyes',     shades:['#1A1A1A','#2C4A6A'],                      rating:4.7, reviews:443, badge:'Sale' },
  { id:10, name:'Satin Finish Primer',      brand:'Consuelis',  price:38,  orig:null, emoji:'🪞', img:BASE+'1599305445671-ac291c95aaa9'+P, cat:'face',     shades:null,                                       rating:4.8, reviews:267, badge:null },
  { id:11, name:'Fleur Contour Kit',        brand:'Consuelis',  price:54,  orig:68,  emoji:'🌺', img:BASE+'1615397349754-cfa2066a298e'+P, cat:'face',     shades:['#E8C0A0','#C89870','#A87040'],             rating:4.9, reviews:312, badge:'Best Seller' },
  { id:12, name:'Crystal Eye Glitter',      brand:'Consuelis',  price:29,  orig:null, emoji:'💠', img:BASE+'1617897903246-719242758050'+P, cat:'eyes',     shades:['#C8D8F0','#F0D8C8','#D0F0C8','#F0C8D8'], rating:4.6, reviews:198, badge:'New' },
];

/* ── CART STATE ── */
let cart = JSON.parse(localStorage.getItem('consuelis_cart') || '[]');

function saveCart() {
  localStorage.setItem('consuelis_cart', JSON.stringify(cart));
  updateCartUI();
}

function addToCart(productId, shade = null, qty = 1) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const key = `${productId}-${shade}`;
  const existing = cart.find(i => i.key === key);
  if (existing) {
    existing.qty += qty;
    if (!existing.img && product.img) existing.img = product.img;
  } else {
    cart.push({ key, productId, shade, qty, name: product.name, price: product.price, emoji: product.emoji, img: product.img });
  }
  saveCart();
  openCartDrawer();
  showToast(`${product.name} agregado al carrito 🛍️`);
}

function removeFromCart(key) {
  cart = cart.filter(i => i.key !== key);
  saveCart();
}

function updateQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
}

function getCartCount() { return cart.reduce((sum, i) => sum + i.qty, 0); }
function getCartSubtotal() { return cart.reduce((sum, i) => sum + i.price * i.qty, 0); }

/* ── CART UI ── */
function updateCartUI() {
  const count = getCartCount();
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.classList.toggle('visible', count > 0);
  });
  renderCartDrawer();
  renderCartPage();
}

function renderCartDrawer() {
  const itemsEl = document.getElementById('cart-drawer-items');
  const subtotalEl = document.getElementById('cart-subtotal-val');
  const totalEl = document.getElementById('cart-total-val');
  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <span class="icon">🛍️</span>
        <p>Tu carrito está vacío</p>
        <a href="shop.html" class="btn btn-primary btn-sm">Explorar productos</a>
      </div>`;
    if (subtotalEl) subtotalEl.textContent = '$0.00';
    if (totalEl) totalEl.textContent = '$0.00';
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.img ? `<img src="${item.img}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius)">` : item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        ${item.shade ? `<div class="cart-item-variant">Color: <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${item.shade};vertical-align:middle"></span></div>` : ''}
        <div class="cart-item-controls">
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty('${item.key}', -1)">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="updateQty('${item.key}', 1)">+</button>
          </div>
          <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
        </div>
        <button class="cart-remove" onclick="removeFromCart('${item.key}')">✕ Eliminar</button>
      </div>
    </div>`).join('');

  const sub = getCartSubtotal();
  const shipping = sub >= 50 ? 0 : 5.99;
  const total = sub + shipping;
  if (subtotalEl) subtotalEl.textContent = `$${sub.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

function renderCartPage() {
  const pageEl = document.getElementById('cart-page-items');
  const pageTotal = document.getElementById('cart-page-total');
  if (!pageEl) return;

  if (cart.length === 0) {
    pageEl.innerHTML = `<div class="cart-empty" style="padding:80px 0">
      <span class="icon">🛍️</span><p>Tu carrito está vacío</p>
      <br><a href="shop.html" class="btn btn-primary">Ver productos</a></div>`;
    return;
  }

  pageEl.innerHTML = cart.map(item => `
    <div class="cart-page-item">
      <div class="cart-page-img">${item.img ? `<img src="${item.img}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius)">` : item.emoji}</div>
      <div>
        <div style="font-weight:600;color:var(--dark);margin-bottom:4px">${item.name}</div>
        ${item.shade ? `<div style="font-size:.78rem;color:var(--text-muted);margin-bottom:10px">Tono seleccionado</div>` : ''}
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateQty('${item.key}', -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty('${item.key}', 1)">+</button>
        </div>
      </div>
      <div style="text-align:right">
        <div style="font-size:1.1rem;font-weight:700;color:var(--dark)">$${(item.price * item.qty).toFixed(2)}</div>
        <button class="cart-remove" onclick="removeFromCart('${item.key}')" style="margin-top:8px">✕ Eliminar</button>
      </div>
    </div>`).join('');

  if (pageTotal) {
    const sub = getCartSubtotal();
    const shipping = sub >= 50 ? 0 : 5.99;
    pageTotal.innerHTML = `
      <div class="summary-row"><span>Subtotal</span><span>$${sub.toFixed(2)}</span></div>
      <div class="summary-row"><span>Envío</span><span>${shipping === 0 ? '<span style="color:var(--primary)">Gratis</span>' : '$' + shipping.toFixed(2)}</span></div>
      <div class="summary-total"><span>Total</span><span>$${(sub + shipping).toFixed(2)}</span></div>`;
  }
}

/* ── DRAWER OPEN/CLOSE ── */
function openCartDrawer() {
  document.getElementById('cart-drawer')?.classList.add('open');
  document.getElementById('cart-overlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCartDrawer() {
  document.getElementById('cart-drawer')?.classList.remove('open');
  document.getElementById('cart-overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── TOAST ── */
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  toast.style.cssText = `position:fixed;bottom:24px;left:50%;transform:translateX(-50%);
    background:var(--dark);color:white;padding:12px 24px;border-radius:var(--radius-full);
    font-size:.85rem;font-weight:500;z-index:9999;box-shadow:var(--shadow-lg);
    animation:slideUp .3s ease;`;
  document.head.insertAdjacentHTML('beforeend', `<style>@keyframes slideUp{from{transform:translateX(-50%) translateY(20px);opacity:0}to{transform:translateX(-50%) translateY(0);opacity:1}}</style>`);
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

/* ── NAVBAR SCROLL ── */
window.addEventListener('scroll', () => {
  document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 20);
});

/* ── PRODUCT RENDERER (shop.html) ── */
function renderProducts(filter = 'all') {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  const filtered = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === filter);
  grid.innerHTML = filtered.map(p => `
    <div class="product-card">
      <div class="product-img">
        ${p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy">` : `<span class="emoji">${p.emoji}</span>`}
        <div class="product-img-overlay">
          <button class="product-overlay-btn" onclick="addToCart(${p.id})">+ Carrito</button>
          <a href="product.html?id=${p.id}" class="product-overlay-btn">Ver</a>
        </div>
        <div class="product-tags">
          ${p.badge ? `<span class="badge ${p.badge === 'Sale' ? 'badge-gold' : 'badge-rose'}">${p.badge}</span>` : ''}
        </div>
      </div>
      <div class="product-body">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name"><a href="product.html?id=${p.id}">${p.name}</a></div>
        <div class="product-rating">
          <span class="stars">${'★'.repeat(Math.floor(p.rating))}${p.rating % 1 >= .5 ? '½' : ''}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-price">
          <div>
            <span class="price-current">$${p.price}</span>
            ${p.orig ? `<span class="price-original">$${p.orig}</span>` : ''}
          </div>
          <button class="add-to-cart-btn" onclick="addToCart(${p.id})">+ Agregar</button>
        </div>
      </div>
    </div>`).join('');
}

/* ── PRODUCT DETAIL (product.html) ── */
function renderProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id') || '1');
  const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
  const el = document.getElementById('product-detail');
  if (!el) return;

  let selectedShade = product.shades?.[0] || null;
  let qty = 1;

  const imgTag = product.img
    ? `<img src="${product.img}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius-lg)">`
    : `<span style="font-size:8rem">${product.emoji}</span>`;

  el.innerHTML = `
    <div class="product-gallery">
      <div class="gallery-main" style="display:flex;align-items:center;justify-content:center;overflow:hidden">${imgTag}</div>
      <div class="gallery-thumbs">
        ${[1,2,3,4].map(i => `<div class="gallery-thumb ${i===1?'active':''}" style="overflow:hidden">${product.img ? `<img src="${product.img}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;filter:${i>1?'brightness(.75)':'none'};transition:filter .2s">` : product.emoji}</div>`).join('')}
      </div>
    </div>
    <div class="product-detail-info">
      <div class="product-detail-brand">${product.brand}</div>
      <h1 class="product-detail-name">${product.name}</h1>
      <div class="product-detail-rating">
        <span class="stars">${'★'.repeat(Math.floor(product.rating))}</span>
        <span style="font-size:.85rem;color:var(--text-muted)">${product.rating} · ${product.reviews} reseñas</span>
        <span class="badge badge-rose" style="margin-left:8px">Verificado</span>
      </div>
      <div class="product-detail-price">
        $${product.price}
        ${product.orig ? `<del>$${product.orig}</del>` : ''}
        ${product.orig ? `<span class="badge badge-gold" style="font-size:.8rem;margin-left:10px">-${Math.round((1-product.price/product.orig)*100)}% OFF</span>` : ''}
      </div>
      <p style="margin-bottom:24px;font-size:.92rem">Una formulación de alta pigmentación que dura hasta 16 horas. Enriquecido con vitamina E y aceite de argán para un acabado luminoso y confortable todo el día.</p>
      ${product.shades ? `
      <div class="shade-selector">
        <div class="shade-label">Tono: <strong id="shade-name">${product.shades[0]}</strong></div>
        <div class="shade-options">
          ${product.shades.map((s,i) => `
            <button class="shade-btn ${i===0?'active':''}" style="background:${s}" onclick="this.parentNode.querySelectorAll('.shade-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active');document.getElementById('shade-name').textContent='${s}'"></button>
          `).join('')}
        </div>
      </div>` : ''}
      <div class="qty-row">
        <div class="qty-controls qty-big">
          <button class="qty-btn" id="qty-minus" onclick="let n=parseInt(document.getElementById('qty-val').textContent);if(n>1)document.getElementById('qty-val').textContent=n-1">−</button>
          <span class="qty-num" id="qty-val">1</span>
          <button class="qty-btn" onclick="let n=parseInt(document.getElementById('qty-val').textContent);document.getElementById('qty-val').textContent=n+1">+</button>
        </div>
        <span style="font-size:.82rem;color:var(--primary)">✓ En stock</span>
      </div>
      <div class="product-actions">
        <button class="btn btn-primary btn-lg" onclick="addToCart(${product.id}, null, parseInt(document.getElementById('qty-val').textContent))">Agregar al carrito</button>
        <button class="btn btn-dark btn-lg" onclick="addToCart(${product.id}, null, parseInt(document.getElementById('qty-val').textContent));window.location='cart.html'">Comprar ahora</button>
      </div>
      <div class="product-detail-meta">
        <div class="meta-row"><span class="meta-icon">🚚</span> Envío gratis en compras mayores a $50</div>
        <div class="meta-row"><span class="meta-icon">↩️</span> Devoluciones gratuitas por 30 días</div>
        <div class="meta-row"><span class="meta-icon">🌿</span> Ingredientes naturales, cruelty-free</div>
        <div class="meta-row"><span class="meta-icon">🔒</span> Pago 100% seguro</div>
      </div>
    </div>`;
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  renderProductDetail();
  renderProducts();

  document.getElementById('cart-overlay')?.addEventListener('click', closeCartDrawer);

  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderProducts(chip.dataset.cat);
    });
  });

  const newsletter = document.querySelector('.newsletter-form');
  newsletter?.addEventListener('submit', e => {
    e.preventDefault();
    showToast('¡Suscripción exitosa! Revisa tu email 💌');
    e.target.reset();
  });
});
