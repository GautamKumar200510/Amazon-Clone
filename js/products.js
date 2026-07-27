/* ==========================================================================
   ShopZone - Dynamic Products & Detail Page Script (products.js)
   ========================================================================== */

const DUMMY_JSON_URL = 'https://dummyjson.com/products?limit=100';

document.addEventListener('DOMContentLoaded', () => {
  fetchProductsData().then(products => {
    window.ShopZone.products = products;
    populateCategorySelectors(products);

    if (document.getElementById('products-grid')) {
      initProductsPage(products);
    }

    if (document.getElementById('product-detail-page')) {
      initProductDetailPage(products);
    }

    if (document.getElementById('featured-deals-grid')) {
      renderHomepageDeals(products);
    }

    if (document.getElementById('category-sections-container')) {
      renderHomepageCategoryCards(products);
    }
  });
});

/* --- Fetch Products from DummyJSON --- */
async function fetchProductsData() {
  try {
    const res = await fetch(DUMMY_JSON_URL);
    const data = await res.json();
    return data.products || [];
  } catch (err) {
    console.error('Failed to fetch products from DummyJSON:', err);
    return [];
  }
}

/* --- Populate Category Dropdowns --- */
function populateCategorySelectors(products) {
  const categories = [...new Set(products.map(p => p.category))];
  window.ShopZone.categories = categories;

  const navSelect = document.querySelector('.search-category-select');
  if (navSelect && navSelect.children.length <= 1) {
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
      navSelect.appendChild(opt);
    });
  }

  const sidebarCatList = document.getElementById('category-filter-list');
  if (sidebarCatList) {
    sidebarCatList.innerHTML = categories.map(cat => `
      <label style="display: flex; align-items: center; gap: 8px; font-size: 0.88rem; margin-bottom: 6px; cursor: pointer;">
        <input type="checkbox" value="${cat}" class="category-checkbox" />
        <span>${cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
      </label>
    `).join('');
  }
}

/* --- Create Individual Product Card HTML --- */
function createProductCardHTML(p) {
  const isWishlisted = window.ShopZone.wishlist.some(w => w.id === p.id);
  const discountedPrice = (p.price * (1 - (p.discountPercentage || 0) / 100)).toFixed(2);
  const stars = '★'.repeat(Math.round(p.rating || 4)) + '☆'.repeat(5 - Math.round(p.rating || 4));

  return `
    <div class="product-card" id="card-${p.id}">
      <div class="card-image-wrapper">
        ${p.discountPercentage ? `<span class="card-offer-badge">-${Math.round(p.discountPercentage)}% OFF</span>` : ''}
        <button class="card-wishlist-btn wishlist-btn-${p.id} ${isWishlisted ? 'active' : ''}" onclick="toggleWishlistGlobal(${JSON.stringify(p).replace(/"/g, '&quot;')})" title="Add to Wishlist">
          ♥
        </button>
        <a href="product.html?id=${p.id}" style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;">
          <img src="${p.thumbnail}" alt="${p.title}" loading="lazy" />
        </a>
      </div>

      <div class="product-category">${p.category} • ${p.brand || 'ShopZone'}</div>
      <h3 class="product-title" title="${p.title}">
        <a href="product.html?id=${p.id}">${p.title}</a>
      </h3>

      <div class="rating-container">
        <span class="stars">${stars}</span>
        <span class="review-count">(${p.stock + 12})</span>
      </div>

      <div class="price-container">
        <span class="current-price"><sup>$</sup>${discountedPrice}</span>
        ${p.discountPercentage ? `<span class="original-price">$${p.price.toFixed(2)}</span>` : ''}
      </div>

      <div class="delivery-text">
        <span class="badge-prime">prime</span> FREE One-Day Delivery
      </div>
      <div class="stock-status ${p.stock <= 5 ? 'out-of-stock' : ''}">
        ${p.stock > 0 ? `In Stock (${p.stock} left)` : 'Currently Unavailable'}
      </div>

      <div class="card-actions">
        <button class="btn btn-yellow" onclick='addToCartGlobal(${JSON.stringify(p).replace(/'/g, "&#39;")})'>Add to Cart</button>
        <button class="quick-view-btn" onclick="openQuickViewModal(${p.id})">Quick View</button>
      </div>
    </div>
  `;
}

/* --- Products Listing Page Filters & Sorting --- */
function initProductsPage(products) {
  const container = document.getElementById('products-grid');
  const countEl = document.getElementById('product-results-count');
  const sortSelect = document.getElementById('sort-by-select');
  const priceRange = document.getElementById('price-range-input');
  const priceValDisplay = document.getElementById('price-range-value');

  let activeProducts = [...products];

  // URL query parameter filter check
  const urlParams = new URLSearchParams(window.location.search);
  const catQuery = urlParams.get('category');
  const searchQuery = urlParams.get('q');

  if (catQuery) {
    activeProducts = activeProducts.filter(p => p.category.toLowerCase() === catQuery.toLowerCase());
  }
  if (searchQuery) {
    activeProducts = activeProducts.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  function applyAllFilters() {
    let filtered = [...products];

    // Search or Category URL query
    if (searchQuery) {
      filtered = filtered.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Category Checkboxes
    const checkedCats = Array.from(document.querySelectorAll('.category-checkbox:checked')).map(cb => cb.value);
    if (checkedCats.length > 0) {
      filtered = filtered.filter(p => checkedCats.includes(p.category));
    }

    // Max Price Range
    if (priceRange) {
      const maxPrice = parseFloat(priceRange.value);
      filtered = filtered.filter(p => p.price <= maxPrice);
    }

    // Min Rating Radio
    const minRating = document.querySelector('input[name="rating-filter"]:checked');
    if (minRating) {
      const ratingVal = parseFloat(minRating.value);
      filtered = filtered.filter(p => p.rating >= ratingVal);
    }

    // Sort
    const sortVal = sortSelect ? sortSelect.value : 'featured';
    if (sortVal === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortVal === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortVal === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    renderGrid(filtered);
  }

  function renderGrid(items) {
    if (countEl) countEl.textContent = `Showing ${items.length} of ${products.length} products`;
    if (items.length === 0) {
      container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; font-size: 1.1rem; color: var(--text-muted);">No products match your criteria. Try loosening your filters!</div>`;
    } else {
      container.innerHTML = items.map(createProductCardHTML).join('');
    }
  }

  // Event Listeners for Filters
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('category-checkbox') || e.target.name === 'rating-filter') {
      applyAllFilters();
    }
  });

  if (sortSelect) sortSelect.addEventListener('change', applyAllFilters);

  if (priceRange) {
    priceRange.addEventListener('input', (e) => {
      if (priceValDisplay) priceValDisplay.textContent = `$${e.target.value}`;
      applyAllFilters();
    });
  }

  renderGrid(activeProducts);
}

/* --- Product Detail Page Initializer --- */
function initProductDetailPage(products) {
  const container = document.getElementById('product-detail-page');
  const urlParams = new URLSearchParams(window.location.search);
  const id = parseInt(urlParams.get('id')) || products[0]?.id || 1;

  const product = products.find(p => p.id === id) || products[0];

  if (!product || !container) return;

  const discountedPrice = (product.price * (1 - (product.discountPercentage || 0) / 100)).toFixed(2);
  const stars = '★'.repeat(Math.round(product.rating || 4)) + '☆'.repeat(5 - Math.round(product.rating || 4));

  container.innerHTML = `
    <!-- Breadcrumbs -->
    <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 16px;">
      <a href="index.html">Home</a> &gt; <a href="products.html?category=${product.category}">${product.category}</a> &gt; <span>${product.title}</span>
    </div>

    <!-- Detail Box Grid -->
    <div class="product-detail-container">
      <!-- Gallery Left -->
      <div class="detail-gallery">
        <div class="thumbnail-list">
          ${(product.images || [product.thumbnail]).map((img, idx) => `
            <img src="${img}" class="thumb-item ${idx === 0 ? 'active' : ''}" onclick="switchDetailImage('${img}', this)" alt="Thumbnail ${idx}" />
          `).join('')}
        </div>
        <div class="main-image-container">
          <img id="main-detail-img" src="${product.thumbnail}" alt="${product.title}" />
        </div>
      </div>

      <!-- Info Center -->
      <div class="detail-info">
        <h1 class="detail-title">${product.title}</h1>
        <div class="detail-brand">Brand: <strong>${product.brand || 'ShopZone Store'}</strong></div>
        
        <div class="rating-container">
          <span class="stars">${stars}</span>
          <span style="font-weight: 700; font-size: 0.9rem;">${product.rating} out of 5</span>
          <span class="review-count">| ${product.stock * 3 + 18} global ratings</span>
        </div>

        <hr class="detail-divider" />

        <div class="detail-price-box">
          ${product.discountPercentage ? `<span class="badge-offer-lg">Deal: -${Math.round(product.discountPercentage)}% OFF</span>` : ''}
          <div style="display: flex; align-items: baseline; gap: 10px; margin-top: 6px;">
            <span style="font-size: 1.8rem; font-weight: 800; color: var(--color-discount);">$${discountedPrice}</span>
            <span style="font-size: 0.95rem; color: var(--text-muted); text-decoration: line-through;">$${product.price.toFixed(2)}</span>
          </div>
          <div style="font-size: 0.8rem; color: var(--text-muted);">Inclusive of all taxes</div>
          <div style="font-size: 0.85rem; color: var(--text-link); font-weight: 600; margin-top: 4px;">💳 No Cost EMI starts at $${(discountedPrice / 6).toFixed(2)}/month</div>
        </div>

        <hr class="detail-divider" />

        <div class="detail-description">
          <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 8px;">About this item</h3>
          <p>${product.description}</p>
          <ul class="features-list" style="margin-top: 10px;">
            <li>High quality build and premium finish by ${product.brand || 'ShopZone'}.</li>
            <li>Category Leader in ${product.category}.</li>
            <li>Backed by 1-Year ShopZone Express Warranty.</li>
            <li>Available for Instant Replacement & 30-Day Return.</li>
          </ul>
        </div>
      </div>

      <!-- Right Purchase Card -->
      <div class="purchase-card">
        <div class="purchase-price">$${discountedPrice}</div>
        <div style="font-size: 0.85rem; color: var(--color-prime); font-weight: 800;"><span>prime</span> FREE One-Day Delivery</div>
        <div style="font-size: 0.85rem; color: #2e7d32; font-weight: 700;">In Stock</div>
        <div style="font-size: 0.8rem; color: var(--text-muted);">Ships from and sold by ShopZone.com</div>

        <div class="qty-selector">
          <label style="font-size: 0.85rem; font-weight: 600;">Quantity:</label>
          <select id="detail-qty-select">
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </div>

        <button class="btn btn-yellow" onclick="addCurrentProductToCart(${product.id})" style="width: 100%; font-weight: 700; padding: 10px;">Add to Cart</button>
        <button class="btn btn-orange" onclick="buyNowCurrentProduct(${product.id})" style="width: 100%; font-weight: 700; padding: 10px;">Buy Now</button>
        <button class="btn btn-secondary" onclick="toggleWishlistGlobal(${JSON.stringify(product).replace(/"/g, '&quot;')})" style="width: 100%;">♥ Add to Wishlist</button>
      </div>
    </div>

    <!-- Specifications Table -->
    <div style="background: var(--bg-card); padding: 24px; border-radius: var(--border-radius-md); margin-top: 24px; box-shadow: var(--shadow-sm);">
      <h2 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 16px;">Product Specifications</h2>
      <table class="specs-table">
        <tr><th>Brand</th><td>${product.brand || 'ShopZone Standard'}</td></tr>
        <tr><th>Model / SKU</th><td>SZ-${product.id}00${product.id}</td></tr>
        <tr><th>Category</th><td>${product.category}</td></tr>
        <tr><th>Rating</th><td>${product.rating} / 5.0</td></tr>
        <tr><th>Stock Availability</th><td>${product.stock} units</td></tr>
        <tr><th>Warranty</th><td>1 Year Limited Manufacturer Warranty</td></tr>
      </table>
    </div>

    <!-- Frequently Bought Together Bundle -->
    <div style="background: var(--bg-card); padding: 24px; border-radius: var(--border-radius-md); margin-top: 24px; box-shadow: var(--shadow-sm);">
      <h2 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 16px;">Frequently Bought Together</h2>
      <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <img src="${product.thumbnail}" style="width: 80px; height: 80px; object-fit: contain; border: 1px solid var(--border-light); padding: 4px;" />
          <span style="font-size: 1.2rem; font-weight: 700;">+</span>
          <img src="${products[(product.id + 1) % products.length]?.thumbnail || product.thumbnail}" style="width: 80px; height: 80px; object-fit: contain; border: 1px solid var(--border-light); padding: 4px;" />
        </div>
        <div>
          <div style="font-size: 0.9rem; font-weight: 600;">Total Bundle Price: <span style="color: var(--color-discount); font-weight: 800;">$${(parseFloat(discountedPrice) + 29.99).toFixed(2)}</span></div>
          <button class="btn btn-yellow" onclick="addToCartGlobal(${JSON.stringify(product).replace(/'/g, "&#39;")})" style="margin-top: 8px; font-size: 0.85rem;">Add Both to Cart</button>
        </div>
      </div>
    </div>

    <!-- Customer Reviews Section -->
    <div class="reviews-section">
      <h2 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 16px;">Customer Reviews</h2>
      <div class="review-item">
        <div class="review-author"><div class="review-author-avatar">JD</div> John Doe <span style="color: #2e7d32; font-size: 0.75rem;">✔ Verified Purchase</span></div>
        <div class="stars" style="margin: 4px 0;">★★★★★</div>
        <p style="font-size: 0.9rem;">Outstanding quality! Exactly as described. Arrived in 1 day via Prime shipping.</p>
      </div>
      <div class="review-item">
        <div class="review-author"><div class="review-author-avatar">SM</div> Sarah Miller <span style="color: #2e7d32; font-size: 0.75rem;">✔ Verified Purchase</span></div>
        <div class="stars" style="margin: 4px 0;">★★★★☆</div>
        <p style="font-size: 0.9rem;">Very satisfied with this purchase. Good value for money and solid packaging.</p>
      </div>
    </div>

    <!-- Related Products -->
    <div style="margin-top: 32px;">
      <h2 style="font-size: 1.3rem; font-weight: 700; margin-bottom: 16px;">Related Products You Might Like</h2>
      <div class="product-grid">
        ${products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4).map(createProductCardHTML).join('')}
      </div>
    </div>
  `;
}

function switchDetailImage(src, el) {
  document.getElementById('main-detail-img').src = src;
  document.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
  if (el) el.classList.add('active');
}

function addCurrentProductToCart(id) {
  const qtySelect = document.getElementById('detail-qty-select');
  const qty = qtySelect ? parseInt(qtySelect.value) : 1;
  const product = window.ShopZone.products.find(p => p.id === id);
  if (product) {
    addToCartGlobal(product, qty);
  }
}

function buyNowCurrentProduct(id) {
  addCurrentProductToCart(id);
  window.location.href = 'checkout.html';
}

/* --- Homepage Renderers --- */
function renderHomepageDeals(products) {
  const container = document.getElementById('featured-deals-grid');
  if (container) {
    const deals = products.filter(p => p.discountPercentage > 12).slice(0, 8);
    container.innerHTML = deals.map(createProductCardHTML).join('');
  }
}

function renderHomepageCategoryCards(products) {
  const container = document.getElementById('category-sections-container');
  if (container) {
    const cats = [...new Set(products.map(p => p.category))].slice(0, 4);
    container.innerHTML = cats.map(cat => {
      const catProducts = products.filter(p => p.category === cat).slice(0, 4);
      return `
        <div style="background: var(--bg-card); padding: 20px; border-radius: var(--border-radius-md); box-shadow: var(--shadow-sm);">
          <h2 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 12px; text-transform: capitalize;">${cat}</h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;">
            ${catProducts.map(cp => `
              <a href="product.html?id=${cp.id}" style="display: block; text-align: center;">
                <img src="${cp.thumbnail}" style="height: 90px; width: 100%; object-fit: contain; background: #fafafa; border-radius: 4px; padding: 4px;" alt="${cp.title}" />
                <span style="font-size: 0.75rem; color: var(--text-dark); display: block; margin-top: 4px; line-height: 1.2; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${cp.title}</span>
              </a>
            `).join('')}
          </div>
          <a href="products.html?category=${cat}" style="font-size: 0.85rem; font-weight: 700; color: var(--text-link);">See more in ${cat}</a>
        </div>
      `;
    }).join('');
  }
}

/* --- Quick View Modal Handler --- */
function openQuickViewModal(id) {
  const p = window.ShopZone.products.find(item => item.id === id);
  if (!p) return;

  const overlay = document.getElementById('quick-view-modal');
  const card = document.getElementById('quick-view-modal-content');

  if (overlay && card) {
    const discountedPrice = (p.price * (1 - (p.discountPercentage || 0) / 100)).toFixed(2);
    card.innerHTML = `
      <button class="modal-close" onclick="closeQuickViewModal()">✕</button>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div style="height: 250px; display: flex; align-items: center; justify-content: center; background: #fafafa;">
          <img src="${p.thumbnail}" style="max-height: 220px; max-width: 100%; object-fit: contain;" />
        </div>
        <div>
          <h2 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 8px;">${p.title}</h2>
          <div style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 10px;">Brand: ${p.brand || 'ShopZone'}</div>
          <div style="font-size: 1.4rem; font-weight: 800; color: var(--color-discount); margin-bottom: 10px;">$${discountedPrice}</div>
          <p style="font-size: 0.85rem; color: var(--text-dark); margin-bottom: 16px;">${p.description}</p>
          <button class="btn btn-yellow" onclick='addToCartGlobal(${JSON.stringify(p).replace(/'/g, "&#39;")}); closeQuickViewModal();' style="width: 100%;">Add to Cart</button>
          <a href="product.html?id=${p.id}" style="display: block; text-align: center; margin-top: 12px; font-size: 0.85rem; color: var(--text-link);">View Full Product Details →</a>
        </div>
      </div>
    `;
    overlay.classList.add('active');
  }
}

function closeQuickViewModal() {
  const overlay = document.getElementById('quick-view-modal');
  if (overlay) overlay.classList.remove('active');
}

window.switchDetailImage = switchDetailImage;
window.addCurrentProductToCart = addCurrentProductToCart;
window.buyNowCurrentProduct = buyNowCurrentProduct;
window.openQuickViewModal = openQuickViewModal;
window.closeQuickViewModal = closeQuickViewModal;
