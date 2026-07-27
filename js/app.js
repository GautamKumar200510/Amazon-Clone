/* ==========================================================================
   ShopZone - Global Application Script (app.js)
   ========================================================================== */

// --- Global State Namespace ---
window.ShopZone = window.ShopZone || {
  cart: JSON.parse(localStorage.getItem('shopzone_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('shopzone_wishlist') || '[]'),
  user: JSON.parse(localStorage.getItem('shopzone_user') || 'null'),
  location: localStorage.getItem('shopzone_location') || 'Select Address',
  products: [],
  categories: []
};

document.addEventListener('DOMContentLoaded', () => {
  initNavbarState();
  initDarkMode();
  initBackToTop();
  initMobileDrawer();
  initLocationSelector();
  updateCartBadge();
  initGlobalToastContainer();
});

/* --- Cart & Wishlist Sync --- */
function updateCartBadge() {
  const countElements = document.querySelectorAll('.cart-count');
  const totalItems = window.ShopZone.cart.reduce((sum, item) => sum + item.quantity, 0);
  countElements.forEach(el => {
    el.textContent = totalItems;
  });
  localStorage.setItem('shopzone_cart', JSON.stringify(window.ShopZone.cart));
}

function addToCartGlobal(product, qty = 1) {
  const existingIndex = window.ShopZone.cart.findIndex(item => item.id === product.id);
  if (existingIndex > -1) {
    window.ShopZone.cart[existingIndex].quantity += qty;
  } else {
    window.ShopZone.cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      thumbnail: product.thumbnail || product.images[0],
      brand: product.brand || 'ShopZone Brand',
      quantity: qty,
      stock: product.stock || 50
    });
  }
  updateCartBadge();
  showToast(`Added "${product.title}" to cart!`, 'success');
}

function toggleWishlistGlobal(product) {
  const index = window.ShopZone.wishlist.findIndex(item => item.id === product.id);
  if (index > -1) {
    window.ShopZone.wishlist.splice(index, 1);
    showToast(`Removed "${product.title}" from Wishlist`, 'info');
  } else {
    window.ShopZone.wishlist.push(product);
    showToast(`Added "${product.title}" to Wishlist!`, 'success');
  }
  localStorage.setItem('shopzone_wishlist', JSON.stringify(window.ShopZone.wishlist));
  
  // Re-render any wishlist buttons on page if present
  const wishlistBtns = document.querySelectorAll(`.wishlist-btn-${product.id}`);
  wishlistBtns.forEach(btn => {
    btn.classList.toggle('active', index === -1);
  });
}

/* --- Toast Notification System --- */
function initGlobalToastContainer() {
  if (!document.getElementById('toast-container')) {
    const container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
}

function showToast(message, type = 'info') {
  initGlobalToastContainer();
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span class="toast-text">${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* --- Navbar User Login & Location Renderer --- */
function initNavbarState() {
  const user = window.ShopZone.user;
  const accountSub = document.querySelector('.nav-account-sub');
  const accountMain = document.querySelector('.nav-account-main');
  
  if (accountSub && accountMain) {
    if (user) {
      accountSub.textContent = `Hello, ${user.name || user.email.split('@')[0]}`;
      accountMain.textContent = 'Account & Orders';
    } else {
      accountSub.textContent = 'Hello, Sign in';
      accountMain.textContent = 'Account & Lists';
    }
  }

  const locText = document.querySelector('.loc-main');
  if (locText) {
    locText.textContent = window.ShopZone.location;
  }
}

/* --- Location Selector Dialog --- */
function initLocationSelector() {
  const locBtn = document.querySelector('.nav-location');
  if (locBtn) {
    locBtn.addEventListener('click', () => {
      const newLoc = prompt('Enter your Delivery Pincode or City:', window.ShopZone.location);
      if (newLoc && newLoc.trim() !== '') {
        window.ShopZone.location = newLoc.trim();
        localStorage.setItem('shopzone_location', window.ShopZone.location);
        const locMain = document.querySelector('.loc-main');
        if (locMain) locMain.textContent = window.ShopZone.location;
        showToast(`Delivery location updated to ${window.ShopZone.location}`, 'success');
      }
    });
  }
}

/* --- Dark Mode Toggle --- */
function initDarkMode() {
  const toggleBtn = document.querySelector('.dark-mode-toggle');
  const savedTheme = localStorage.getItem('shopzone_theme');

  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    if (toggleBtn) toggleBtn.innerHTML = '☀️ Light Mode';
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem('shopzone_theme', isDark ? 'dark' : 'light');
      toggleBtn.innerHTML = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
      showToast(`Switched to ${isDark ? 'Dark' : 'Light'} Mode`, 'info');
    });
  }
}

/* --- Back To Top --- */
function initBackToTop() {
  const btn = document.getElementById('back-to-top') || document.querySelector('.footer-back-to-top');
  if (btn) {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* --- Mobile Side Drawer --- */
function initMobileDrawer() {
  const allBtn = document.querySelector('.subnav-all-btn');
  const drawer = document.querySelector('.side-drawer');
  const overlay = document.querySelector('.side-drawer-overlay');
  const closeBtn = document.querySelector('.side-drawer-close');

  if (allBtn && drawer && overlay) {
    allBtn.addEventListener('click', () => {
      drawer.classList.add('active');
      overlay.classList.add('active');
    });

    const closeDrawer = () => {
      drawer.classList.remove('active');
      overlay.classList.remove('active');
    };

    if (overlay) overlay.addEventListener('click', closeDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  }
}

// Expose globals for window inline listeners
window.addToCartGlobal = addToCartGlobal;
window.toggleWishlistGlobal = toggleWishlistGlobal;
window.showToast = showToast;
