<template>
    <div class="privacy-policy-page">
      <!-- Navbar -->
      <Navbar />
  
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="container">
          <h1 class="animate-on-scroll" data-animation="fade-up">Privacy Policy</h1>
          <p class="hero-subtitle animate-on-scroll" data-animation="fade-up" data-delay="100">
            How we protect and handle your information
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
          <!-- Privacy Policy Content -->
          <section v-if="privacyPolicy" class="content-block animate-on-scroll" data-animation="fade-up">
            <div class="icon-header">
              <i class="fas fa-shield-alt"></i>
              <h2>Privacy Policy</h2>
            </div>
            <div class="content-text" v-html="privacyPolicy.replace(/\n/g, '<br>')"></div>
          </section>
  
          <!-- No Content Message -->
          <section v-else class="content-block animate-on-scroll" data-animation="fade-up">
            <div class="icon-header">
              <i class="fas fa-shield-alt"></i>
              <h2>Privacy Policy</h2>
            </div>
            <div class="content-text">
              <p>Privacy policy information is currently being updated. Please check back later.</p>
            </div>
          </section>
  
          <!-- Back to Home CTA -->
          <section class="cta-section animate-on-scroll" data-animation="fade-up">
            <h3>Questions About Our Privacy Policy?</h3>
            <div class="cta-buttons">
              <router-link to="/#contact">
                <button class="primary-btn">Contact Us</button>
              </router-link>
              <router-link to="/">
                <button class="secondary-btn">Back to Home</button>
              </router-link>
            </div>
              
  <!-- Policy Links -->
  <div class="policy-links">
    <router-link to="/terms-of-service" class="policy-link">
        <i class="fas fa-file-contract"></i>
      Terms of Service
    </router-link>
    <span class="separator">|</span>
    <router-link to="/about-us" class="policy-link">
     
        <i class="fas fa-info-circle"></i>
      About Us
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
    name: 'PrivacyPolicyPage',
    components: {
      Navbar,
      Footer
    },
    data() {
      return {
        privacyPolicy: '',
        loading: true
      }
    },
    mounted() {
      this.fetchPrivacyPolicy();
      this.setupScrollAnimations();
    },
    updated() {
      this.$nextTick(() => {
        this.setupScrollAnimations();
      });
    },
    methods: {
      async fetchPrivacyPolicy() {
        this.loading = true;
        try {
          const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/contact-info/policies`;
          console.log('Fetching privacy policy from:', apiUrl);
          
          const response = await axios.get(apiUrl);
          console.log('Privacy policy response:', response.data);
          
          if (response.data.success && response.data.data) {
            this.privacyPolicy = response.data.data.privacy_policy || '';
          }
        } catch (error) {
          console.error('Error fetching privacy policy:', error);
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
  .privacy-policy-page {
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
    border-radius: 16px;
    padding: 1.5rem;
    margin-bottom: 1rem;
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
  
  .cta-section {
    text-align: center;
    padding: 3rem 2rem;
    background: linear-gradient(135deg, rgba(107, 70, 193, 0.1) 0%, rgba(155, 89, 182, 0.1) 100%);
    border-radius: 16px;
    margin-top: 2rem;
  }
  
  .cta-section h3 {
    font-size: 1.3rem;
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

@media (max-width: 768px) {
  .policy-links {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .separator {
    display: none;
  }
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
  
  .animate-on-scroll.animate-visible {
    opacity: 1;
    transform: translateY(0);
  }
  
  /* Responsive Design */
  @media (max-width: 768px) {
    .hero-section {
      padding: 100px 0 60px;
    }
  
    .hero-section h1 {
      font-size: 2rem;
    }
  
    .hero-subtitle {
      font-size: 1rem;
    }
  
    .content-section {
      padding: 40px 0;
    }
  
    .content-block {
      padding: 1.5rem;
    }
  
    .icon-header h2 {
      font-size: 1.5rem;
    }
  
    .cta-section h3 {
      font-size: 1.5rem;
    }
  
    .cta-buttons {
      flex-direction: column;
      align-items: stretch;
    }
  
    .primary-btn,
    .secondary-btn {
      width: 100%;
    }
  }
  
  @media (prefers-reduced-motion: reduce) {
    .animate-on-scroll {
      transition: none;
      opacity: 1;
      transform: none;
    }
  }
  </style>