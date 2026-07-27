# ShopZone - Amazon Clone

A feature-rich, fully responsive e-commerce platform inspired by Amazon, built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript**. Products are dynamically fetched from the **DummyJSON API**.

---

## 🌟 Key Features

- 🛍️ **Dynamic Product Catalog**: 40+ products fetched dynamically from `https://dummyjson.com/products`.
- 🔍 **Live Search & Autocomplete**: Instant search suggestions with term highlighting and category filtering.
- 🛒 **Persistent Shopping Cart**: Incremental quantity controls, coupon discount codes (`SHOP10`, `SUPER20`), tax calculation, free shipping threshold, and LocalStorage persistence.
- 💳 **Seamless Checkout**: Address form, multi-payment selection, order summary, and order confirmation modal with generated reference numbers.
- 📱 **Fully Responsive**: Desktop grid layout, tablet views, and mobile drawer menu.
- 🌙 **Dark Mode Toggle**: Built-in dark/light theme switcher with persistent user preference.
- 📦 **Order History**: Track past orders, view invoices, and re-order items.
- ⚡ **Product Quick View**: Modal overlay for rapid product inspection without full page reloads.
- 🎨 **Amazon-Style UI**: Signature navy & orange color palette, badge styles, and rating stars.

---

## 📁 Project Structure

```
Amazon-Clone/
├── index.html           # Homepage with hero slider, deals & quad cards
├── products.html        # Catalog page with multi-filter sidebar & sorting
├── product.html         # Detailed product page with gallery & reviews
├── cart.html            # Shopping cart with totals & coupon system
├── checkout.html        # Checkout page with shipping address & payment
├── login.html           # Sign-In page with form validation
├── signup.html          # Registration page with password toggles
├── orders.html          # Order history & delivery tracking
├── about.html           # About ShopZone mission & company stats
├── contact.html         # Customer Service help desk & FAQs
│
├── css/
│   ├── style.css        # Base reset, variables, utility classes & modal
│   ├── navbar.css       # Header, search bar, location picker & drawer
│   ├── product.css      # Product cards, grids, detail gallery & reviews
│   ├── footer.css       # Multi-column footer & newsletter bar
│   └── responsive.css   # Tablet & mobile media query breakpoints
│
└── js/
    ├── app.js           # Global state, cart badge sync, toast notifications & theme
    ├── auth.js          # Authentication handlers & password toggles
    ├── cart.js          # Cart items management & checkout calculations
    ├── products.js      # DummyJSON API integration & detail page builder
    ├── search.js        # Debounced live search autocomplete
    └── slider.js        # Hero banner carousel controller
```

---

## 🚀 How to Run

1. Open `index.html` in any modern web browser or run via Vite dev server.
2. Search products, add items to cart, apply coupon code `SHOP10`, and proceed through checkout!
