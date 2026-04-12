<template>
  <section id="gallery" class="gallery">
    <div class="container">
      <h2 class="section-title" ref="title"><span>Gallery</span></h2>
      
      <!-- Photo Gallery Section -->
      <div class="gallery-section">
        <div class="section-header">
          <h3 class="subsection-title">Before & After Grooming</h3>
          <a href="#" @click.prevent="viewAllGallery" class="view-all-link">
            View All <span class="arrow">→</span>
          </a>
        </div>

        <!-- Carousel Container -->
        <div 
          class="carousel-wrapper" 
          v-if="images.length > 0"
          @mouseenter="pauseAutoplay"
          @mouseleave="resumeAutoplay"
        >
          <button 
            class="carousel-btn prev" 
            @click="prevSlide"
            :disabled="currentIndex === 0"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>

          <div class="carousel-container" ref="carouselContainer" :style="{ '--bg-image': currentBackgroundImage }">
            <div 
              class="carousel-track" 
              :style="carouselStyle"
              @mousedown="startDrag"
              @touchstart="startDrag"
            >
              <div 
                class="carousel-item" 
                v-for="(image, index) in images" 
                :key="index"
                :class="{ 'active': index === currentIndex }"
              >
                <img :src="image.src" :alt="image.alt" @error="handleImageError">
                <div class="image-overlay">
                  <span class="image-number">{{ index + 1 }} / {{ images.length }}</span>
                </div>
              </div>
            </div>
          </div>

          <button 
            class="carousel-btn next" 
            @click="nextSlide"
            :disabled="currentIndex === images.length - 1"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>

          <!-- Indicators -->
          <div class="carousel-indicators">
            <button
              v-for="(image, index) in images"
              :key="`indicator-${index}`"
              class="indicator"
              :class="{ 'active': index === currentIndex }"
              @click="goToSlide(index)"
              :aria-label="`Go to slide ${index + 1}`"
            ></button>
          </div>

          <!-- Thumbnail Preview -->
          <div class="thumbnail-strip" ref="thumbnailStrip">
            <div 
              class="thumbnail" 
              v-for="(image, index) in images" 
              :key="`thumb-${index}`"
              :class="{ 'active': index === currentIndex }"
              @click="goToSlide(index)"
            >
              <img :src="image.src" :alt="`Thumbnail ${index + 1}`">
            </div>
          </div>
        </div>

        <div v-else-if="apiError" class="spinner-overlay">
          <div class="spinner"></div>
          <p>Loading gallery...</p>
        </div>
        <div v-else class="no-images">
          <p>No gallery images available at the moment.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'GallerySection',
  data() {
    return {
      images: [],
      currentIndex: 0,
      apiError: false,
      isDragging: false,
      startX: 0,
      currentTranslate: 0,
      prevTranslate: 0,
      animationID: null,
      autoplayInterval: null
    };
  },
  computed: {
    carouselStyle() {
      return {
        transform: `translateX(-${this.currentIndex * 100}%)`,
        transition: this.isDragging ? 'none' : 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      };
    },
    currentBackgroundImage() {
      if (this.images.length > 0 && this.images[this.currentIndex]) {
        return `url(${this.images[this.currentIndex].src})`;
      }
      return 'none';
    }
  },
  mounted() {
    this.fetchImages();
    // this.startAutoplay();
    document.addEventListener('mousemove', this.drag);
    document.addEventListener('mouseup', this.endDrag);
    document.addEventListener('touchmove', this.drag);
    document.addEventListener('touchend', this.endDrag);
  },
  beforeUnmount() {
    this.stopAutoplay();
    document.removeEventListener('mousemove', this.drag);
    document.removeEventListener('mouseup', this.endDrag);
    document.removeEventListener('touchmove', this.drag);
    document.removeEventListener('touchend', this.endDrag);
  },
  methods: {
    viewAllGallery() {
      this.$router.push('/gallery');
    },
    async fetchImages() {
      try {
        this.apiError = false;
        const apiBase = window.location.hostname === 'localhost'
          ? 'http://localhost:3000'
          : 'http://10.179.192.60:3000';

        const response = await fetch(`${apiBase}/api/gallery/public`);
        const data = await response.json();

        if (data.success && Array.isArray(data.data)) {
          this.images = data.data.map(img => {
            const imageUrl = img.image_url.startsWith('http')
              ? img.image_url
              : `${apiBase}${img.image_url}`;
            return { src: imageUrl, alt: 'Gallery image', id: img.id };
          });
        } else {
          this.apiError = true;
          this.images = [];
        }
      } catch (error) {
        console.error('Error fetching gallery images:', error);
        this.apiError = true;
        this.images = [];
      }
    },
    handleImageError(event) {
      console.error('Image failed to load:', event.target.src);
      event.target.style.display = 'none';
    },
    nextSlide() {
      if (this.currentIndex < this.images.length - 1) {
        this.currentIndex++;
        // this.scrollThumbnailIntoView();
      }
    },
    prevSlide() {
      if (this.currentIndex > 0) {
        this.currentIndex--;
        // this.scrollThumbnailIntoView();
      }
    },
    goToSlide(index) {
      this.currentIndex = index;
      // this.scrollThumbnailIntoView();
    },
    scrollThumbnailIntoView() {
      this.$nextTick(() => {
        const strip = this.$refs.thumbnailStrip;
        if (strip) {
          const activeThumbnail = strip.children[this.currentIndex];
          if (activeThumbnail) {
            activeThumbnail.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }
        }
      });
    },
    startAutoplay() {
      this.autoplayInterval = setInterval(() => {
        if (this.currentIndex < this.images.length - 1) {
          this.nextSlide();
        } else {
          this.currentIndex = 0;
        }
      }, 5000);
    },
    stopAutoplay() {
      if (this.autoplayInterval) {
        clearInterval(this.autoplayInterval);
        this.autoplayInterval = null;
      }
    },
    pauseAutoplay() {
      this.stopAutoplay();
    },
    resumeAutoplay() {
      if (!this.autoplayInterval) {
        this.startAutoplay();
      }
    },
    startDrag(e) {
      this.isDragging = true;
      this.startX = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
    },
    drag(e) {
      if (!this.isDragging) return;
      const currentX = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
      const diff = currentX - this.startX;
      
      if (Math.abs(diff) > 50) {
        if (diff > 0 && this.currentIndex > 0) {
          this.prevSlide();
        } else if (diff < 0 && this.currentIndex < this.images.length - 1) {
          this.nextSlide();
        }
        this.isDragging = false;
      }
    },
    endDrag() {
      this.isDragging = false;
    }
  }
};
</script>

<style scoped>
.gallery {
  padding: 30px 0;
  scroll-margin-top: 80px;
  background:white;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.subsection-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
  color: var(--primary);
}

.view-all-link {
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
}

.view-all-link:hover {
  color: var(--primary-hover);
  gap: 10px;
}

.view-all-link .arrow {
  font-size: 1.2rem;
  transition: transform 0.3s ease;
}

.view-all-link:hover .arrow {
  transform: translateX(4px);
}

.carousel-wrapper {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
}

.carousel-container {
  overflow: hidden;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  position: relative;
  background: #f0f0f0;
}

.carousel-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: var(--bg-image);
  background-size: cover;
  background-position: center;
  filter: blur(40px) brightness(0.7);
  transform: scale(1.1);
  z-index: 0;
}

.carousel-track {
  display: flex;
  width: 100%;
  cursor: grab;
  user-select: none;
  position: relative;
  z-index: 1;
}

.carousel-track:active {
  cursor: grabbing;
}

.carousel-item {
  min-width: 100%;
  height: 600px;
  position: relative;
  overflow: hidden;
}

.carousel-item img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  position: relative;
  z-index: 1;
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%);
  padding: 30px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.carousel-item:hover .image-overlay {
  opacity: 1;
}

.image-number {
  color: white;
  font-size: 1rem;
  font-weight: 500;
}

.carousel-btn {
  position: absolute;
  top: 42%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 10;
  padding: 0;
  width: auto;
  height: auto;
}

.carousel-btn:hover:not(:disabled) {
  transform: translateY(-50%) scale(1.2);
}

.carousel-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.carousel-btn.prev {
  left: 20px;
}

.carousel-btn.next {
  right: 20px;
}

.carousel-btn svg {
  color: white;
  filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.8));
  stroke-width: 2.5;
  width: 48px;
  height: 48px;
}

.carousel-indicators {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 25px;
  padding: 0 20px;
}

.indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ddd;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.indicator.active {
  background: var(--primary);
  width: 40px;
  border-radius: 5px;
}
.indicator:hover {
  transform: scale(1.2);
}


.thumbnail-strip {
  display: flex;
  gap: 12px;
  margin-top: 25px;
  overflow-x: auto;
  padding: 10px 5px;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: var(--primary) #f1f1f1;
}

.thumbnail-strip::-webkit-scrollbar {
  height: 6px;
}

.thumbnail-strip::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.thumbnail-strip::-webkit-scrollbar-thumb {
  background: var(--primary);
  border-radius: 3px;
}

.thumbnail {
  min-width: 100px;
  height: 70px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all 0.3s ease;
  opacity: 0.6;
}

.thumbnail:hover {
  opacity: 0.9;
  transform: translateY(-3px);
}

.thumbnail.active {
  border-color: var(--primary);
  opacity: 1;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.spinner-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 20px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.spinner-overlay p {
  color: #666;
  font-size: 1rem;
}

.no-images {
  text-align: center;
  color: #666;
  padding: 60px 20px;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .gallery {
    padding: 40px 0;
  }

  .section-title {
    font-size: 2rem;
    margin-bottom: 30px;
  }

  .subsection-title {
    font-size: 1.3rem;
  }

  .carousel-item {
    height: 400px;
  }

  .carousel-btn {
    width: 40px;
    height: 40px;
  }

  .carousel-btn.prev {
    left: 10px;
  }

  .carousel-btn.next {
    right: 10px;
  }

  .thumbnail {
    min-width: 80px;
    height: 60px;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
}

@media (max-width: 480px) {
  .carousel-item {
    height: 300px;
  }

  .section-title {
    font-size: 1.5rem;
  }

  .subsection-title {
    font-size: 1.1rem;
  }

  .carousel-btn {
    width: 35px;
    height: 35px;
  }

  .carousel-btn svg {
    width: 18px;
    height: 18px;
  }
}
</style>