/* ==========================================================================
   ShopZone - Search & Autocomplete Script (search.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initLiveSearch();
});

function initLiveSearch() {
  const searchInput = document.querySelector('.search-input');
  const searchForm = document.querySelector('.nav-search');
  const suggestionsBox = document.querySelector('.search-suggestions');
  const catSelect = document.querySelector('.search-category-select');

  if (!searchInput || !suggestionsBox) return;

  let debounceTimer;

  searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    const query = e.target.value.trim().toLowerCase();

    if (query.length < 2) {
      suggestionsBox.classList.remove('active');
      suggestionsBox.innerHTML = '';
      return;
    }

    debounceTimer = setTimeout(() => {
      const selectedCategory = catSelect ? catSelect.value : 'all';
      const allProducts = window.ShopZone.products || [];

      let matches = allProducts.filter(p => {
        const matchesQuery = p.title.toLowerCase().includes(query) || 
                             p.category.toLowerCase().includes(query) || 
                             p.description.toLowerCase().includes(query);
        const matchesCategory = selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory.toLowerCase();
        return matchesQuery && matchesCategory;
      }).slice(0, 6); // Top 6 suggestions

      if (matches.length > 0) {
        suggestionsBox.innerHTML = matches.map(m => `
          <div class="suggestion-item" onclick="window.location.href='product.html?id=${m.id}'">
            <img class="suggestion-thumb" src="${m.thumbnail}" alt="${m.title}" />
            <div class="suggestion-info">
              <div class="suggestion-title">${highlightQuery(m.title, query)}</div>
              <div class="suggestion-price">$${(m.price * (1 - (m.discountPercentage || 0) / 100)).toFixed(2)}</div>
            </div>
          </div>
        `).join('');
        suggestionsBox.classList.add('active');
      } else {
        suggestionsBox.innerHTML = `<div style="padding: 12px; font-size: 0.85rem; color: var(--text-muted); text-align: center;">No matching products found</div>`;
        suggestionsBox.classList.add('active');
      }
    }, 250);
  });

  // Highlight search term in results
  function highlightQuery(text, query) {
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return text.substring(0, idx) + `<strong style="color: var(--color-accent-orange);">${text.substring(idx, idx + query.length)}</strong>` + text.substring(idx + query.length);
  }

  // Handle Form Submission
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      const cat = catSelect ? catSelect.value : 'all';
      if (q || cat !== 'all') {
        window.location.href = `products.html?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`;
      }
    });
  }

  // Close suggestions box on outside click
  document.addEventListener('click', (e) => {
    if (!searchForm.contains(e.target)) {
      suggestionsBox.classList.remove('active');
    }
  });
}
