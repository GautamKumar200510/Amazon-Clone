/* ==========================================================================
   ShopZone - Shopping Cart & Checkout Page Script (cart.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('cart-items-list')) {
    renderCartPage();
  }
  if (document.getElementById('checkout-form')) {
    initCheckoutPage();
  }
});

/* --- Render Cart Items Page --- */
function renderCartPage() {
  const container = document.getElementById('cart-items-list');
  const cart = window.ShopZone.cart;

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart-view" style="text-align: center; padding: 40px 20px; background: var(--bg-card); border-radius: var(--border-radius-md);">
        <h2 style="font-size: 1.6rem; margin-bottom: 12px;">Your ShopZone Cart is empty</h2>
        <p style="color: var(--text-muted); margin-bottom: 24px;">Your Shopping Cart lives to serve. Give it purpose — fill it with electronics, books, clothing, and more!</p>
        <a href="products.html" class="btn btn-yellow" style="padding: 10px 24px; font-weight: 700;">Continue Shopping</a>
      </div>
    `;
    updateSummaryTotals(0, 0, 0, 0);
    return;
  }

  let html = '';
  cart.forEach(item => {
    const discountedPrice = item.price * (1 - (item.discountPercentage || 0) / 100);
    const itemTotal = discountedPrice * item.quantity;

    html += `
      <div class="cart-item-card" id="cart-item-${item.id}" style="display: flex; gap: 20px; padding: 20px; border-bottom: 1px solid var(--border-light); background: var(--bg-card); border-radius: var(--border-radius-sm); margin-bottom: 12px;">
        <div class="cart-item-img" style="width: 120px; height: 120px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: #fafafa; border-radius: 4px;">
          <img src="${item.thumbnail}" alt="${item.title}" style="max-height: 100px; max-width: 100%; object-fit: contain;" />
        </div>
        <div class="cart-item-details" style="flex: 1;">
          <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 6px;"><a href="product.html?id=${item.id}" style="color: var(--text-dark);">${item.title}</a></h3>
          <div style="font-size: 0.8rem; color: #2e7d32; font-weight: 700; margin-bottom: 6px;">In Stock</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 12px;">Brand: ${item.brand || 'ShopZone'}</div>
          
          <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
            <div class="cart-qty-control" style="display: flex; align-items: center; gap: 8px; border: 1px solid var(--border-light); border-radius: 20px; padding: 2px 10px; background: #f0f2f2;">
              <span style="font-size: 0.85rem; font-weight: 600;">Qty:</span>
              <button onclick="changeCartQty(${item.id}, -1)" style="background: none; font-size: 1.1rem; font-weight: 700; padding: 0 4px; cursor: pointer;">-</button>
              <span style="font-weight: 700; min-width: 20px; text-align: center;">${item.quantity}</span>
              <button onclick="changeCartQty(${item.id}, 1)" style="background: none; font-size: 1.1rem; font-weight: 700; padding: 0 4px; cursor: pointer;">+</button>
            </div>
            
            <button onclick="removeFromCartPage(${item.id})" style="background: none; color: var(--text-link); font-size: 0.85rem; cursor: pointer;">Delete</button>
            <button onclick="saveForLater(${item.id})" style="background: none; color: var(--text-link); font-size: 0.85rem; cursor: pointer;">Save for later</button>
          </div>
        </div>

        <div class="cart-item-price-col" style="text-align: right; min-width: 100px;">
          <div style="font-size: 1.2rem; font-weight: 700; color: var(--text-dark);">$${itemTotal.toFixed(2)}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); text-decoration: line-through;">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  calculateCartSummary();
}

/* --- Quantity Adjuster --- */
function changeCartQty(id, delta) {
  const item = window.ShopZone.cart.find(i => i.id === id);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCartPage(id);
      return;
    }
    updateCartBadge();
    renderCartPage();
  }
}

/* --- Remove Item --- */
function removeFromCartPage(id) {
  const index = window.ShopZone.cart.findIndex(i => i.id === id);
  if (index > -1) {
    const removedTitle = window.ShopZone.cart[index].title;
    window.ShopZone.cart.splice(index, 1);
    updateCartBadge();
    renderCartPage();
    showToast(`Removed "${removedTitle}" from cart`, 'info');
  }
}

function saveForLater(id) {
  removeFromCartPage(id);
  showToast('Item saved for later!', 'success');
}

/* --- Summary Calculation --- */
let appliedDiscountRate = 0;

function calculateCartSummary() {
  const cart = window.ShopZone.cart;
  const subtotal = cart.reduce((sum, item) => {
    const discountedPrice = item.price * (1 - (item.discountPercentage || 0) / 100);
    return sum + (discountedPrice * item.quantity);
  }, 0);

  const discountAmount = subtotal * appliedDiscountRate;
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 9.99;
  const tax = (subtotal - discountAmount) * 0.08; // 8% sales tax
  const grandTotal = subtotal - discountAmount + shipping + tax;

  updateSummaryTotals(subtotal, discountAmount, shipping, tax, grandTotal);
}

function updateSummaryTotals(subtotal, discount, shipping, tax, grandTotal = 0) {
  const count = window.ShopZone.cart.reduce((s, i) => s + i.quantity, 0);

  const subtotalEl = document.getElementById('summary-subtotal');
  const discountEl = document.getElementById('summary-discount');
  const shippingEl = document.getElementById('summary-shipping');
  const taxEl = document.getElementById('summary-tax');
  const totalEl = document.getElementById('summary-total');
  const countEl = document.getElementById('summary-item-count');

  if (countEl) countEl.textContent = count;
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (discountEl) discountEl.textContent = discount > 0 ? `-$${discount.toFixed(2)}` : '$0.00';
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${grandTotal.toFixed(2)}`;
}

/* --- Coupon Code --- */
function applyCoupon() {
  const input = document.getElementById('coupon-input');
  if (!input) return;
  const code = input.value.trim().toUpperCase();

  if (code === 'SHOP10' || code === 'AMAZON10' || code === 'SAVE10') {
    appliedDiscountRate = 0.10; // 10% OFF
    showToast('Coupon "10% OFF" applied successfully!', 'success');
  } else if (code === 'SUPER20') {
    appliedDiscountRate = 0.20; // 20% OFF
    showToast('Super Coupon "20% OFF" applied!', 'success');
  } else {
    showToast('Invalid Coupon Code. Try "SHOP10" or "SUPER20"', 'error');
    appliedDiscountRate = 0;
  }
  calculateCartSummary();
}

/* --- Checkout Page Initializer --- */
function initCheckoutPage() {
  const summaryBox = document.getElementById('checkout-order-summary');
  const cart = window.ShopZone.cart;

  if (cart.length === 0 && !window.location.href.includes('order-success')) {
    alert('Your cart is empty! Redirecting to shop.');
    window.location.href = 'products.html';
    return;
  }

  if (summaryBox) {
    let itemsHtml = '';
    let subtotal = 0;

    cart.forEach(item => {
      const price = item.price * (1 - (item.discountPercentage || 0) / 100);
      subtotal += price * item.quantity;
      itemsHtml += `
        <div style="display: flex; justify-content: space-between; font-size: 0.88rem; margin-bottom: 8px;">
          <span>${item.title} (x${item.quantity})</span>
          <span style="font-weight: 700;">$${(price * item.quantity).toFixed(2)}</span>
        </div>
      `;
    });

    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    summaryBox.innerHTML = `
      <div style="margin-bottom: 16px;">${itemsHtml}</div>
      <hr style="border: none; border-top: 1px solid var(--border-light); margin: 12px 0;" />
      <div style="display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.9rem;"><span>Items Subtotal:</span><span>$${subtotal.toFixed(2)}</span></div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.9rem;"><span>Shipping:</span><span style="color: #2e7d32; font-weight: 700;">FREE</span></div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 0.9rem;"><span>Estimated Tax:</span><span>$${tax.toFixed(2)}</span></div>
      <hr style="border: none; border-top: 1px solid var(--border-light); margin: 12px 0;" />
      <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 800; color: var(--color-discount);"><span>Order Total:</span><span>$${total.toFixed(2)}</span></div>
    `;
  }

  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const orderId = 'SZ-' + Math.floor(100000 + Math.random() * 900000);
      const newOrder = {
        orderId,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        items: [...window.ShopZone.cart],
        total: summaryBox ? summaryBox.querySelector('div:last-child span:last-child').textContent : '$0.00'
      };

      // Save order to history
      const existingOrders = JSON.parse(localStorage.getItem('shopzone_orders') || '[]');
      existingOrders.unshift(newOrder);
      localStorage.setItem('shopzone_orders', JSON.stringify(existingOrders));

      // Clear Cart
      window.ShopZone.cart = [];
      updateCartBadge();

      // Display Success Modal
      const modal = document.getElementById('order-success-modal');
      const orderIdSpan = document.getElementById('success-order-id');
      if (orderIdSpan) orderIdSpan.textContent = orderId;
      if (modal) modal.classList.add('active');
      else {
        alert(`Order Placed Successfully! Order ID: ${orderId}`);
        window.location.href = 'orders.html';
      }
    });
  }
}

window.changeCartQty = changeCartQty;
window.removeFromCartPage = removeFromCartPage;
window.saveForLater = saveForLater;
window.applyCoupon = applyCoupon;
