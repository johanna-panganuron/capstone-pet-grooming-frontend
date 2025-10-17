<!-- src\views\landing_page\GalleryView.vue -->
<template>
  <div class="gallery-view">
    <NavBar />

    <main class="main-content">
      <div class="container">
        <div class="page-header">
          <h1>Photo Gallery</h1>
          <p>Browse through our collection of adorable pets and grooming transformations</p>
        </div>

        <div class="gallery-grid" v-if="images.length > 0">
          <div class="gallery-item" v-for="(image, index) in images" :key="index" @click="openLightbox(index)">
            <img :src="image.src" :alt="image.alt" @error="handleImageError">
          </div>
        </div>

        <div v-else class="no-images">
          <p>No gallery images available at the moment.</p>
        </div>

        <!-- Lightbox -->
        <div v-if="lightboxOpen" class="lightbox" @click="closeLightbox">
          <button class="lightbox-close">&times;</button>
          <button class="lightbox-prev" @click.stop="prevImage">‹</button>
          <button class="lightbox-next" @click.stop="nextImage">›</button>
          <img :src="images[currentImageIndex].src" :alt="images[currentImageIndex].alt" @click.stop>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>
  
<script>
import NavBar from '@/components/landing_page/NavBar.vue';
import Footer from '@/components/landing_page/Footer.vue';

export default {
  name: 'GalleryView',
  components: {
    NavBar,
    Footer
  },
  data() {
    return {
      images: [],
      lightboxOpen: false,
      currentImageIndex: 0
    };
  },
  mounted() {
    this.fetchImages();
  },
  methods: {
    async fetchImages() {
      try {
        const response = await fetch('http://localhost:3000/api/gallery/public');
        const data = await response.json();

        if (data.success && data.data && Array.isArray(data.data)) {
          this.images = data.data.map(img => {
            const imageUrl = img.image_url.startsWith('http')
              ? img.image_url
              : `http://localhost:3000${img.image_url}`;

            return {
              src: imageUrl,
              alt: 'Gallery image',
              id: img.id
            };
          });
        } else {
          this.images = [];
        }
      } catch (error) {
        console.error('Error fetching gallery images:', error);
        this.images = [];
      }
    },
    handleImageError(event) {
      event.target.style.display = 'none';
    },
    openLightbox(index) {
      this.currentImageIndex = index;
      this.lightboxOpen = true;
      document.body.style.overflow = 'hidden';
    },
    closeLightbox() {
      this.lightboxOpen = false;
      document.body.style.overflow = '';
    },
    nextImage() {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.images.length;
    },
    prevImage() {
      this.currentImageIndex = (this.currentImageIndex - 1 + this.images.length) % this.images.length;
    }
  }
};
</script>
  
<style scoped>
.gallery-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 50px;
}

.main-content {
  flex: 1;
  padding: 100px 0 60px;
}

.page-header {
  text-align: center;
  margin-bottom: 50px;
}

.page-header h1 {
  font-size: 2.5rem;
  color: var(--primary);
  margin-top: 1rem;
  margin-bottom: 10px;
}

.page-header p {
  color: #666;
  font-size: 1.1rem;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.gallery-item {
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
}

.gallery-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.gallery-item:hover img {
  transform: scale(1.1);
}

.no-images {
  text-align: center;
  color: #666;
  padding: 60px 20px;
  font-size: 1.1rem;
}

/* Lightbox */
.lightbox {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.lightbox img {
  max-width: 90%;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 8px;
}

.lightbox-close {
  position: absolute;
  top: 20px;
  right: 30px;
  background: none;
  border: none;
  color: white;
  font-size: 3rem;
  cursor: pointer;
  z-index: 10000;
  transition: transform 0.2s ease;
}

.lightbox-close:hover {
  transform: scale(1.1);
}

.lightbox-prev,
.lightbox-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid white;
  color: white;
  font-size: 3rem;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.lightbox-prev {
  left: 30px;
}

.lightbox-next {
  right: 30px;
}

.lightbox-prev:hover,
.lightbox-next:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-50%) scale(1.1);
}

/* Responsive Design */
@media (max-width: 1200px) {
  .gallery-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 80px 0 40px;
  }

  .page-header h1 {
    font-size: 2rem;
  }

  .page-header p {
    font-size: 1rem;
  }

  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .lightbox-prev,
  .lightbox-next {
    width: 50px;
    height: 50px;
    font-size: 2rem;
  }

  .lightbox-prev {
    left: 15px;
  }

  .lightbox-next {
    right: 15px;
  }

  .lightbox-close {
    font-size: 2.5rem;
    top: 15px;
    right: 15px;
  }
}

@media (max-width: 480px) {
  .gallery-grid {
    grid-template-columns: 1fr;
  }

  .gallery-item {
    aspect-ratio: 4/3;
  }
}</style>