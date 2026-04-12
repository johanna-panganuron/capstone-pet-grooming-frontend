<!-- src\views\landing_page\GalleryView.vue -->
<template>
  <div class="gallery-view">
    <NavBar />

    <main class="main-content">
      <div class="container">
        <div class="page-header fade-in">
          <h1>Photo Gallery</h1>
          <p>Browse through our collection of adorable pets and grooming transformations</p>
        </div>

        <div class="gallery-grid fade-in" v-if="images.length > 0">
          <div class="gallery-item" v-for="(image, index) in images" :key="index" @click="openLightbox(index)" :style="{ 'animation-delay': `${index * 0.05}s` }">
            <img :src="image.src" :alt="image.alt" @error="handleImageError">
          </div>
        </div>

        <div v-else-if="apiError" class="spinner-overlay fade-in">
          <div class="spinner"></div>
          <p>Loading gallery...</p>
        </div>

        <div v-else class="no-images fade-in">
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
      currentImageIndex: 0,
      apiError: false
    };
  },
  mounted() {
    this.fetchImages();
  },
  methods: {
    async fetchImages() {
      try {
        this.apiError = false;
        // const response = await fetch('http://localhost:3000/api/gallery/public');
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/gallery/public`);

        const data = await response.json();

        if (data.success && data.data && Array.isArray(data.data)) {
          this.images = data.data.map(img => {
            // const imageUrl = img.image_url.startsWith('http')
            //   ? img.image_url
            //   : `http://localhost:3000${img.image_url}`;
            const imageUrl = img.image_url.startsWith('http')
  ? img.image_url
  : `${import.meta.env.VITE_STATIC_URL}${img.image_url}`;


            return {
              src: imageUrl,
              alt: 'Gallery image',
              id: img.id
            };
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
@import "@/assets/css/landing_page/views/gallery.css";
</style>