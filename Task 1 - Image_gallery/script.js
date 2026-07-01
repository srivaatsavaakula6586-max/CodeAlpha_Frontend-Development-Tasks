/**
 * Image Gallery - Main Script
 * Handles gallery rendering, category filtering, and lightbox navigation
 */

// Gallery image data with categories
const images = [
  { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', title: 'Mountain Vista', category: 'nature' },
  { src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80', title: 'Circuit Board', category: 'technology' },
  { src: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=800&q=80', title: 'Arctic Wolf', category: 'animals' },
  { src: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80', title: 'City Explorer', category: 'travel' },
  { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80', title: 'Forest Path', category: 'nature' },
  { src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80', title: 'Team Coding', category: 'technology' },
  { src: 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800&q=80', title: 'Giant Panda', category: 'animals' },
  { src: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80', title: 'Road Trip', category: 'travel' },
  { src: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', title: 'Aerial Lake', category: 'nature' },
  { src: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80', title: 'Robot Assistant', category: 'technology' },
  { src: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=800&q=80', title: 'Lion Portrait', category: 'animals' },
  { src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80', title: 'Tropical Beach', category: 'travel' },
];

// DOM elements
const gallery = document.getElementById('gallery');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCounter = document.getElementById('lightboxCounter');
const closeBtn = document.getElementById('closeBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

let currentFilter = 'all';
let visibleImages = [...images];
let currentIndex = 0;

/**
 * Render gallery items with lazy loading
 */
function renderGallery(filter = 'all') {
  currentFilter = filter;
  gallery.innerHTML = '';

  const filtered = filter === 'all'
    ? images
    : images.filter(img => img.category === filter);

  visibleImages = filtered;

  filtered.forEach((image, index) => {
    const item = document.createElement('div');
    item.className = 'gallery__item';
    item.dataset.index = index;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', `View ${image.title}`);

    item.innerHTML = `
      <img src="" data-src="${image.src}" alt="${image.title}" loading="lazy" class="lazy">
      <div class="gallery__overlay">
        <span class="gallery__title">${image.title}</span>
        <span class="gallery__category">${image.category}</span>
      </div>
    `;

    item.addEventListener('click', () => openLightbox(index));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });

    gallery.appendChild(item);
  });

  initLazyLoading();
}

/**
 * Lazy load images using Intersection Observer
 */
function initLazyLoading() {
  const lazyImages = document.querySelectorAll('img.lazy');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.remove('lazy');
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '100px' });

  lazyImages.forEach(img => observer.observe(img));
}

/**
 * Open lightbox at given index
 */
function openLightbox(index) {
  currentIndex = index;
  updateLightboxImage();
  lightbox.classList.add('active');
  lightbox.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

/**
 * Close lightbox modal
 */
function closeLightbox() {
  lightbox.classList.remove('active');
  lightbox.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

/**
 * Update lightbox image, caption, and counter
 */
function updateLightboxImage() {
  const image = visibleImages[currentIndex];
  lightboxImage.src = image.src;
  lightboxImage.alt = image.title;
  lightboxCaption.textContent = image.title;
  lightboxCounter.textContent = `${currentIndex + 1} / ${visibleImages.length}`;
}

/**
 * Navigate to previous image (wraps around)
 */
function showPrevious() {
  currentIndex = (currentIndex - 1 + visibleImages.length) % visibleImages.length;
  updateLightboxImage();
}

/**
 * Navigate to next image (wraps around)
 */
function showNext() {
  currentIndex = (currentIndex + 1) % visibleImages.length;
  updateLightboxImage();
}

// Event listeners
closeBtn.addEventListener('click', closeLightbox);
prevBtn.addEventListener('click', showPrevious);
nextBtn.addEventListener('click', showNext);

// Close lightbox when clicking outside the image
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('active')) return;

  switch (e.key) {
    case 'Escape':
      closeLightbox();
      break;
    case 'ArrowLeft':
      showPrevious();
      break;
    case 'ArrowRight':
      showNext();
      break;
  }
});

// Category filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderGallery(btn.dataset.filter);
  });
});

// Initialize gallery on page load
renderGallery();
