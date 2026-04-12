<template>
  <section id="about" class="about-section">
    <div class="container">
      <h2 class="section-title animate-on-scroll" data-animation="fade-up"><span> About Us</span></h2>
<br>
      <div class="about-content animate-on-scroll" data-animation="fade-up">
        <img 
          class="about-image" 
          src="/display1.jpg" 
          alt="Pets" 
        />
        <img 
          class="about-image" 
          src="/display2.jpg" 
          alt="Pets" 
        />
        <div class="about-text">
  <div v-if="loadingAbout" class="spinner-overlay">
    <div class="spinner"></div>
    <p>Loading...</p>
  </div>
  <p v-else-if="aboutDescription" v-html="aboutDescription.replace(/\n/g, '<br>')"></p>
  
  
  <div class="button-container">
    <router-link to="/about-us">
      <button class="about-btn">Learn More</button>
    </router-link>
    
    <router-link to="/signup">
      <button class="signup-btn">SIGN UP</button>
    </router-link>
  </div>
</div>
      </div>

      <!-- FAQ Section -->
      <div class="faq-section animate-on-scroll" data-animation="fade-up">
        <h3 class="faq-title">Frequently Asked Questions</h3>
        <div v-if="loading" class="spinner-overlay">
          <div class="spinner"></div>
          <p>Loading FAQs...</p>
        </div>
        <div v-else-if="apiError" class="spinner-overlay">
          <div class="spinner"></div>
          <p>Loading FAQs...</p>
        </div>
        <div v-else-if="error" class="error">{{ error }}</div>
        <div v-else>
          <div class="faq-grid">
            <div 
              v-for="faq in displayedFaqs" 
              :key="faq.id" 
              class="faq-item animate-on-scroll"
              data-animation="fade-up"
            >
              <button 
                class="faq-question" 
                @click="toggleFaq(faq.id)"
              >
                {{ faq.question }}
                <span class="arrow" :class="{ open: openFaqId === faq.id }">▼</span>
              </button>
              <div v-show="openFaqId === faq.id" class="faq-answer">
                {{ faq.answer }}
              </div>
            </div>
          </div>
          <div class="more-faqs-container" v-if="faqs.length > 10">
            <router-link to="/faqs">
              <button class="more-faqs-btn">More FAQs</button>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import axios from 'axios';

export default {
  name: 'AboutSection',
  data() {
    return {
      faqs: [],
      openFaqId: null,
      loading: false,
      error: null,
      apiError: false,
      aboutDescription: '',
      loadingAbout: false
    }
  },
  computed: {
    displayedFaqs() {
      return this.faqs.slice(0, 10);
    }
  },
  mounted() {
    this.fetchFaqs();
    this.fetchAboutDescription();
  },
  updated() {
    this.$nextTick(() => {
      this.observeAnimations();
    });
  },
  methods: {
    async fetchAboutDescription() {
      this.loadingAbout = true;
      try {
        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/about-us`;
        const response = await axios.get(apiUrl);
        if (response.data.success && response.data.data) {
          this.aboutDescription = response.data.data.description || '';
        }
      } catch (err) {
        console.error('Error fetching about description:', err);
      } finally {
        this.loadingAbout = false;
      }
    },
    async fetchFaqs() {
      this.loading = true;
      this.error = null;
      this.apiError = false;
      try {
        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/faqs/public`;
        const response = await axios.get(apiUrl);
        if (response.data.success) {
          this.faqs = response.data.data;
        } else {
          this.apiError = true;
        }
      } catch (err) {
        console.error('Error fetching FAQs:', err);
        this.apiError = true;
      } finally {
        this.loading = false;
      }
    },
    toggleFaq(id) {
      console.log('Toggling FAQ ID:', id);
      console.log('Current openFaqId:', this.openFaqId);
      this.openFaqId = this.openFaqId === id ? null : id;
      console.log('New openFaqId:', this.openFaqId);
    },
    observeAnimations() {
      const elements = this.$el.querySelectorAll('.animate-on-scroll');
      if (elements.length === 0) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const animation = entry.target.dataset.animation;
              entry.target.classList.add('animated', animation);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );

      elements.forEach((el) => {
        observer.observe(el);
      });
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/landing_page/components/about-section.css";
</style>