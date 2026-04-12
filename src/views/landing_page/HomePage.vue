<!-- src\views\landing_page\HomePage.vue -->
<template>
  <div>
    <Navbar />
    <HeroSection id="home" />
    <AboutSection id="about" />
    <GroomersSection id="groomers" />
    <ServicesSection id="services" />
    <GallerySection id="gallery" />
    <ReviewsSection id="reviews" />
    <ContactSection id="contact" />
    <Footer />
    
    <!-- Chatbot Component -->
    <Chatbot />
    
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
import GroomersSection from '@/components/landing_page/GroomersSection.vue' 
import GallerySection from '@/components/landing_page/GallerySection.vue'
import ReviewsSection from '@/components/landing_page/ReviewsSection.vue'
import ContactSection from '@/components/landing_page/ContactSection.vue'
import Footer from '@/components/landing_page/Footer.vue'
import Chatbot from '@/components/Chatbot.vue'

export default {
  name: 'HomePage',
  components: {
    Navbar,
    HeroSection,
    AboutSection,
    ServicesSection,
    GroomersSection, 
    GallerySection,
    ReviewsSection,
    ContactSection,
    Footer,
    Chatbot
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
  bottom: 20px;
  right: 30px;
  width: 58px;
  height: 58px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: var(--rounded-full);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0px 12px rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  z-index: 500;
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

/* Responsive alignment */
@media (max-width: 768px) {
  .scroll-top-btn {
    bottom: 15px;
    right: 20px;
    width: 50px;
    height: 50px;
  }
}

@media (max-width: 480px) {
  .scroll-top-btn {
    bottom: 10px;
    right: 15px;
    width: 45px;
    height: 45px;
  }
}
</style>