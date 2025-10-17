<!-- src\views\landing_page\HomePage.vue -->
<template>
  <div>
    <Navbar />
    <HeroSection id="home" />
    <AboutSection id="about" />
    <ServicesSection id="services" />
    <GallerySection id="gallery" />
    <ContactSection id="contact" />
    <Footer />
    
    <!-- Scroll to Top Button -->
    <transition name="fade">
      <button
        v-if="showScrollTop"
        @click="scrollToTop"
        class="scroll-top-btn"
        aria-label="Scroll to top"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      </button>
    </transition>
  </div>
</template>
  
<script>
import Navbar from '@/components/landing_page/Navbar.vue'
import HeroSection from '@/components/landing_page/HeroSection.vue'
import AboutSection from '@/components/landing_page/AboutSection.vue'
import ServicesSection from '@/components/landing_page/ServicesSection.vue'
import GallerySection from '@/components/landing_page/GallerySection.vue'
import ContactSection from '@/components/landing_page/ContactSection.vue'
import Footer from '@/components/landing_page/Footer.vue'

export default {
  name: 'HomePage',
  components: {
    Navbar,
    HeroSection,
    AboutSection,
    ServicesSection,
    GallerySection,
    ContactSection,
    Footer
  },
  data() {
    return {
      showScrollTop: false
    }
  },
  mounted() {
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    handleScroll() {
      this.showScrollTop = window.scrollY > 300
    },
    scrollToTop() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }
  }
}
</script>

<style scoped>
.scroll-top-btn {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 50px;
  height: 50px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: var(--rounded-full);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(98, 54, 105, 0.3);
  transition: all 0.3s ease;
  z-index: 1000;
}

.scroll-top-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(98, 54, 105, 0.4);
}

.scroll-top-btn:active {
  transform: translateY(-1px);
}

/* Fade transition */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>