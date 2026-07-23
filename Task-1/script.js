// ===== IMAGE DATA =====
const images = [
    { src: 'images/image2.jpg', alt: 'Mountain landscape', category: 'nature' },
    { src: 'images/image3.jpg', alt: 'Modern building facade', category: 'architecture' },
    { src: 'images/image4.jpg', alt: 'City skyline at dusk', category: 'city' },
    { src: 'images/image5.jpg', alt: 'Colorful abstract pattern', category: 'abstract' },
    { src: 'images/image6.jpg', alt: 'Forest path', category: 'nature' },
    { src: 'images/image7.jpg', alt: 'Historic cathedral', category: 'architecture' },
    { src: 'images/image8.jpg', alt: 'Street market scene', category: 'city' },
    { src: 'images/image9.jpg', alt: 'Geometric shapes', category: 'abstract' },
    { src: 'images/image10.jpg', alt: 'Sunset over lake', category: 'nature' },
    { src: 'images/image11.jpg', alt: 'Bridge at night', category: 'architecture' },
    { src: 'images/image13.jpg', alt: 'Downtown traffic', category: 'city' },
];

// ===== DOM REFERENCES =====
const gallery = document.getElementById('gallery');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCounter = document.getElementById('lightboxCounter');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');
const filterButtons = document.querySelectorAll('.filter-btn');

let currentIndex = 0;
let currentFilter = 'all';

// ===== BUILD GALLERY =====
function buildGallery(filter = 'all') {
    gallery.innerHTML = '';

    const filtered = filter === 'all'
        ? images
        : images.filter(img => img.category === filter);

    filtered.forEach((imgData) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.dataset.index = images.indexOf(imgData);

        const img = document.createElement('img');
        img.src = imgData.src;
        img.alt = imgData.alt;
        img.loading = 'lazy';

        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        overlay.innerHTML = '<span aria-hidden="true">+</span>';

        const badge = document.createElement('div');
        badge.className = 'category-badge';
        badge.textContent = imgData.category;

        item.appendChild(img);
        item.appendChild(overlay);
        item.appendChild(badge);

        item.addEventListener('click', () => {
            const originalIndex = parseInt(item.dataset.index);
            openLightbox(originalIndex);
        });

        gallery.appendChild(item);
    });

    // Trigger filter animation
    requestAnimationFrame(() => {
        gallery.classList.add('filtering');
    });
}

// Remove animation class after all items have animated in
gallery.addEventListener('animationend', () => {
    gallery.classList.remove('filtering');
}, { once: false });

// ===== FILTER =====
function setFilter(category) {
    currentFilter = category;

    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === category);
    });

    buildGallery(category);
}

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// ===== LIGHTBOX =====
function openLightbox(index) {
    currentIndex = index;
    updateLightbox();
    lightbox.style.display = 'block';
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleLightboxKeydown);
    focusLightbox();
}

function closeLightbox() {
    lightbox.style.display = 'none';
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleLightboxKeydown);
    // Return focus to the gallery item that was clicked
    const item = gallery.querySelector(`[data-index="${currentIndex}"]`);
    if (item) item.focus();
}

function prevImage() {
    const filtered = getFilteredIndices();
    const currentFilteredIndex = filtered.indexOf(currentIndex);
    const prevFilteredIndex = (currentFilteredIndex - 1 + filtered.length) % filtered.length;
    currentIndex = filtered[prevFilteredIndex];
    updateLightbox();
}

function nextImage() {
    const filtered = getFilteredIndices();
    const currentFilteredIndex = filtered.indexOf(currentIndex);
    const nextFilteredIndex = (currentFilteredIndex + 1) % filtered.length;
    currentIndex = filtered[nextFilteredIndex];
    updateLightbox();
}

function getFilteredIndices() {
    return images
        .map((img, idx) => ({ img, idx }))
        .filter(({ img }) => currentFilter === 'all' || img.category === currentFilter)
        .map(({ idx }) => idx);
}

function updateLightbox() {
    const imgData = images[currentIndex];
    lightboxImage.src = imgData.src;
    lightboxImage.alt = imgData.alt;
    lightboxCaption.textContent = `${imgData.alt} — ${imgData.category}`;

    // Update counter
    const filtered = getFilteredIndices();
    const positionInFiltered = filtered.indexOf(currentIndex) + 1;
    lightboxCounter.textContent = `${positionInFiltered} of ${filtered.length}`;
}

// ===== LIGHTBOX KEYBOARD =====
function handleLightboxKeydown(e) {
    switch (e.key) {
        case 'Escape':
            closeLightbox();
            break;
        case 'ArrowLeft':
            prevImage();
            break;
        case 'ArrowRight':
            nextImage();
            break;
        case 'Tab':
            trapFocus(e);
            break;
    }
}

// ===== FOCUS TRAP =====
function focusLightbox() {
    lightboxClose.focus();
}

function trapFocus(e) {
    const focusable = lightbox.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
}

// ===== TOUCH / SWIPE SUPPORT =====
let touchStartX = 0;
let touchEndX = 0;
const SWIPE_THRESHOLD = 50;

lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > SWIPE_THRESHOLD) {
        if (diff > 0) {
            nextImage();
        } else {
            prevImage();
        }
    }
}

// ===== LIGHTBOX EVENT LISTENERS =====
lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', prevImage);
lightboxNext.addEventListener('click', nextImage);

// Close when clicking outside the image content area
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

// ===== PREVENT LIGHTBOX CLOSE WHEN CLICKING INSIDE CONTENT =====
document.querySelector('.lightbox-content').addEventListener('click', (e) => {
    e.stopPropagation();
});

// ===== INIT =====
buildGallery();