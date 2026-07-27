/* ==========================================================================
   ShopZone - Hero Image Carousel Slider Script (slider.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
});

function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const prevBtn = document.querySelector('.hero-slider-prev');
  const nextBtn = document.querySelector('.hero-slider-next');
  const dotsContainer = document.querySelector('.hero-slider-dots');

  if (slides.length === 0) return;

  let currentSlide = 0;
  let autoSlideTimer;

  // Render dots
  if (dotsContainer) {
    dotsContainer.innerHTML = Array.from(slides).map((_, idx) => `
      <span class="hero-dot ${idx === 0 ? 'active' : ''}" data-index="${idx}"></span>
    `).join('');

    const dots = dotsContainer.querySelectorAll('.hero-dot');
    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'));
        goToSlide(idx);
        resetAutoSlide();
      });
    });
  }

  function goToSlide(index) {
    slides.forEach((slide, i) => {
      slide.style.opacity = i === index ? '1' : '0';
      slide.style.zIndex = i === index ? '2' : '1';
    });

    const dots = document.querySelectorAll('.hero-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });

    currentSlide = index;
  }

  function nextSlide() {
    const nextIdx = (currentSlide + 1) % slides.length;
    goToSlide(nextIdx);
  }

  function prevSlide() {
    const prevIdx = (currentSlide - 1 + slides.length) % slides.length;
    goToSlide(prevIdx);
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetAutoSlide();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetAutoSlide();
    });
  }

  function startAutoSlide() {
    autoSlideTimer = setInterval(nextSlide, 4500);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideTimer);
    startAutoSlide();
  }

  goToSlide(0);
  startAutoSlide();
}
