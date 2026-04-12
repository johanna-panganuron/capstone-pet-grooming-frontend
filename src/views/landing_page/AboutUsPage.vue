<template>
    <div class="about-us-page">
      <!-- Navbar -->
      <Navbar />
  
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="container">
          <h1 class="animate-on-scroll" data-animation="fade-up">About Us</h1>
          <p class="hero-subtitle animate-on-scroll" data-animation="fade-up" data-delay="100">
            Learn more about Mimi's Pet Grooming
          </p>
        </div>
      </section>
  
      <!-- Loading State -->
      <div v-if="loading" class="spinner-overlay">
        <div class="spinner"></div>
        <p>Loading...</p>
      </div>
  
      <!-- Content Section -->
      <div v-else class="content-section">
        <div class="container">
          <!-- Description -->
          <section v-if="aboutData.description" class="content-block animate-on-scroll" data-animation="fade-up">
            <div class="icon-header">
              <i class="fas fa-info-circle"></i>
              <h2>About Our Service</h2>
            </div>
            <div class="content-text" v-html="aboutData.description.replace(/\n/g, '<br>')"></div>
          </section>
  
          <!-- Our Story -->
          <section v-if="aboutData.our_story" class="content-block animate-on-scroll" data-animation="fade-up">
            <div class="icon-header">
              <i class="fas fa-book"></i>
              <h2>Our Story</h2>
            </div>
            <div class="content-text" v-html="aboutData.our_story.replace(/\n/g, '<br>')"></div>
          </section>
  
          <!-- Mission & Vision Row -->
          <div class="mission-vision-row">
            <!-- Mission -->
            <section v-if="aboutData.mission" class="content-block half-width animate-on-scroll" data-animation="slide-left">
              <div class="icon-header">
                <i class="fas fa-bullseye"></i>
                <h2>Our Mission</h2>
              </div>
              <div class="content-text" v-html="aboutData.mission.replace(/\n/g, '<br>')"></div>
            </section>
  
            <!-- Vision -->
            <section v-if="aboutData.vision" class="content-block half-width animate-on-scroll" data-animation="slide-right">
              <div class="icon-header">
                <i class="fas fa-eye"></i>
                <h2>Our Vision</h2>
              </div>
              <div class="content-text" v-html="aboutData.vision.replace(/\n/g, '<br>')"></div>
            </section>
          </div>
  
          <!-- Values -->
          <section v-if="aboutData.values" class="content-block animate-on-scroll" data-animation="fade-up">
            <div class="icon-header">
              <i class="fas fa-heart"></i>
              <h2>Our Values</h2>
            </div>
            <div class="content-text" v-html="aboutData.values.replace(/\n/g, '<br>')"></div>
          </section>
  
         <!-- Call to Action -->
<section class="cta-section animate-on-scroll" data-animation="fade-up">
  <h3>Ready to Give Your Pet the Best Care?</h3>
  <div class="cta-buttons">
    <router-link to="/grooming-services">
      <button class="primary-btn">View Our Services</button>
    </router-link>
    <router-link to="/signup">
      <button class="secondary-btn">Sign Up Now</button>
    </router-link>
  </div>
  
  <!-- Policy Links -->
  <div class="policy-links">
    <router-link to="/privacy-policy" class="policy-link">
      <i class="fas fa-shield-alt"></i>
      Privacy Policy
    </router-link>
    <span class="separator">|</span>
    <router-link to="/terms-of-service" class="policy-link">
      <i class="fas fa-file-contract"></i>
      Terms of Service
    </router-link>
  </div>
</section>
        </div>
      </div>
  
      <!-- Footer -->
      <Footer />
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import Navbar from '@/components/landing_page/Navbar.vue';
  import Footer from '@/components/landing_page/Footer.vue';
  
  export default {
    name: 'AboutUsPage',
    components: {
      Navbar,
      Footer
    },
    data() {
      return {
        aboutData: {
          description: '',
          our_story: '',
          mission: '',
          vision: '',
          values: ''
        },
        loading: true
      }
    },
    mounted() {
      this.fetchAboutUs();
      this.setupScrollAnimations();
    },
    updated() {
      this.$nextTick(() => {
        this.setupScrollAnimations();
      });
    },
    methods: {
      async fetchAboutUs() {
        this.loading = true;
        try {
          const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/about-us`;
          console.log('Fetching about us from:', apiUrl);
          
          const response = await axios.get(apiUrl);
          console.log('About us response:', response.data);
          
          if (response.data.success && response.data.data) {
            this.aboutData = {
              description: response.data.data.description || '',
              our_story: response.data.data.our_story || '',
              mission: response.data.data.mission || '',
              vision: response.data.data.vision || '',
              values: response.data.data.values || ''
            };
          }
        } catch (error) {
          console.error('Error fetching about us:', error);
        } finally {
          this.loading = false;
        }
      },
      setupScrollAnimations() {
        const observerOptions = {
          threshold: 0.1,
          rootMargin: '0px 0px -50px 0px'
        };
  
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const element = entry.target;
              const delay = element.dataset.delay || 0;
  
              setTimeout(() => {
                element.classList.add('animate-visible');
              }, delay);
  
              observer.unobserve(element);
            }
          });
        }, observerOptions);
  
        const animateElements = this.$el.querySelectorAll('.animate-on-scroll');
        animateElements.forEach(el => {
          el.classList.remove('animate-visible');
          observer.observe(el);
        });
      }
    }
  }
  </script>
  
  <style scoped>
  .about-us-page {
    min-height: 100vh;
    background: var(--secondary);
  }
  

  .hero-section {
    color: var(--primary);
    padding: 80px 0 40px;
    text-align: center;
    margin-top: 30px;
  }
  
  .hero-section h1 {
    font-size: 2.2rem;
    /* margin: 2rem 0 1rem 0; */
    font-weight: 700;
  }
  
  .hero-subtitle {
    font-size: 1.1rem;
    opacity: 0.9;
  }
  
  .content-section {
  padding: 0 0 60px 0;
}
  
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
  }
  
  .content-block {
  /* background: white; */
  border-radius: 16px;
  padding: 1.5rem;
  /* margin-bottom: 1rem; */
  /* box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08); */
}
  
  .icon-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.5rem;
    color: var(--primary);
  }
  
  .icon-header i {
    font-size: 2rem;
  }
  
  .icon-header h2 {
    margin: 0;
    font-size: 1.8rem;
    font-weight: 700;
  }
  
  .content-text {
    font-size: 1rem;
    line-height: 1.8;
    color: #4a5568;
  }
  
  .mission-vision-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 2rem;
    margin-bottom: 2rem;
  }
  
  .content-block.half-width {
    margin-bottom: 0;
  }
  
  .cta-section {
    text-align: center;
    padding: 3rem 2rem;
    background: linear-gradient(135deg, rgba(107, 70, 193, 0.1) 0%, rgba(155, 89, 182, 0.1) 100%);
    border-radius: 16px;
    margin-top: 2rem;
  }
  
  .cta-section h3 {
    font-size: 1.5rem;
    color: var(--primary);
    margin-bottom: 2rem;
  }
  
  .cta-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .primary-btn,
  .secondary-btn {
    padding: 1rem 2rem;
    font-size: 1rem;
    font-weight: 600;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s ease;
    border: none;
  }
  
  .primary-btn {
    background: var(--primary);
    color: white;
  }
  
  .primary-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-2px);
  }
  
  .secondary-btn {
    background: white;
    color: var(--primary);
    border: 1px solid var(--primary);
  }
  
  .secondary-btn:hover {
    background: var(--primary);
    color: white;
  }
  .policy-links {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 2rem;
  flex-wrap: wrap;
}

.policy-link {
  color: var(--primary);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.policy-link:hover {
  color: var(--primary-hover);
  transform: translateY(-2px);
}

.policy-link i {
  font-size: 1rem;
}

.separator {
  color: var(--primary);
  opacity: 0.5;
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
  
  /* Scroll Animations */
  .animate-on-scroll {
    opacity: 0;
    transition: all 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
  }
  
  .animate-on-scroll[data-animation="fade-up"] {
    transform: translateY(50px);
  }
  
  .animate-on-scroll[data-animation="slide-left"] {
    transform: translateX(-50px);
  }
  
  .animate-on-scroll[data-animation="slide-right"] {
    transform: translateX(50px);
  }
  
  .animate-on-scroll.animate-visible {
    opacity: 1;
    transform: translateY(0) translateX(0);
  }
  
  /* Responsive Design */
  @media (max-width: 768px) {
  .hero-section {
    padding: 120px 0 40px;
  }

  .hero-section h1 {
    font-size: 1.8rem;
  }

  .hero-subtitle {
    font-size: 0.95rem;
  }

  .content-section {
    padding: 0 0 40px 0;
  }

  .content-block {
    padding: 1.2rem;
    margin-bottom: 1.5rem;
  }

  .icon-header {
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .icon-header i {
    font-size: 1.5rem;
  }

  .icon-header h2 {
    font-size: 1.3rem;
  }

  .content-text {
    font-size: 0.95rem;
    line-height: 1.7;
  }

  .mission-vision-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .content-block.half-width {
    margin-bottom: 1.5rem;
  }

  .cta-section {
    padding: 2rem 1.5rem;
    margin-top: 1.5rem;
  }

  .cta-section h3 {
    font-size: 1.3rem;
    margin-bottom: 1.5rem;
  }

  .cta-buttons {
    flex-direction: column;
    gap: 0.75rem;
  }

  .primary-btn,
  .secondary-btn {
    width: 100%;
    padding: 0.9rem 1.5rem;
    font-size: 0.95rem;
  }

  .policy-links {
    flex-direction: column;
    gap: 0.5rem;
    margin-top: 1.5rem;
  }
  
  .separator {
    display: none;
  }

  .policy-link {
    font-size: 0.9rem;
  }
}
  
  @media (prefers-reduced-motion: reduce) {
    .animate-on-scroll {
      transition: none;
      opacity: 1;
      transform: none;
    }
  }
  @media (max-width: 480px) {

    .hero-section {
    padding: 90px 0 30px;
  }    .hero-section h1 {
    font-size: 1.5rem;
  }

  .icon-header h2 {
    font-size: 1.2rem;
  }

  .content-text {
    font-size: 0.9rem;
  }

  .cta-section h3 {
    font-size: 1.1rem;
  }
}
  </style>