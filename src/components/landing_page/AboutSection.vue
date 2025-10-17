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
          <p>
            At Mimi's Pet Grooming, we believe that every pet deserves to look and feel their best! Our goal is to provide gentle, high-quality grooming services in a welcoming and stress-free environment.
          </p>
          <p>
            We know that grooming isn't just about appearances—it's also about keeping your pet healthy and comfortable. That's why our experienced groomers take the time to understand each pet's unique needs, whether they need a simple bath, a fresh trim, or extra care for sensitive skin.
          </p>
          <ul class="about-list">
            <li><b>Safe & Gentle Handling</b> – We make sure every pet feels at ease.</li>
            <li><b>Hygiene & Comfort First</b> – Clean pets are happy pets!</li>
            <li><b>Customized Grooming</b> – From stylish cuts to practical trims, we do what's best for your pet.</li>
            <li><b>Pet-Centered Care</b>: We prioritize your pet's comfort and well-being above all.</li>
          </ul>
          <p>Join the Mimi's family and let us help your pets shine inside and out!</p>
          <router-link to="/signup">
            <button class="about-btn">SIGN UP</button>
          </router-link>
        </div>
      </div>

      <!-- FAQ Section -->
      <div class="faq-section animate-on-scroll" data-animation="fade-up">
        <h3 class="faq-title">Frequently Asked Questions</h3>
        <div v-if="loading" class="loading">Loading FAQs...</div>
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
      error: null
    }
  },
  computed: {
    displayedFaqs() {
      return this.faqs.slice(0, 10);
    }
  },
  mounted() {
  this.fetchFaqs();
},
updated() {
  this.$nextTick(() => {
    this.observeAnimations();
  });
},
methods: {
  async fetchFaqs() {
    this.loading = true;
    this.error = null;
    try {
      const response = await axios.get('http://localhost:3000/api/faqs/public');
      if (response.data.success) {
        this.faqs = response.data.data;
      }
    } catch (err) {
      console.error('Error fetching FAQs:', err);
      this.error = 'Failed to load FAQs. Please try again later.';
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
.about-section {
  padding: 50px 0 30px 0;
  scroll-margin-top: 80px;
}

.about-title {
  text-align: center;
  font-size: 1.7rem;
  font-weight: 700;
  color: var(--primary);
  margin-top: 0;
  margin-bottom: 30px;
  letter-spacing: 0.5px;
}
.container {
  margin: 0 auto;
  padding: 0 20px;
}

.about-title .icon {
  font-size: 1.2em;
  margin: 0 8px;
}
.about-content {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 32px;
}
.about-image {
  max-width: 550px;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.10);
  background: #fff;
}
.about-text {
  flex: 2 1 400px;
  font-size: 1.08rem;
  color: #444;
}
.about-list {
  margin: 18px 0 10px 0;
  padding-left: 18px;
  color: var(--primary);
}
.about-list li {
  margin-bottom: 6px;
  font-weight: 500;
}
.about-btn {
  margin-top: 18px;
  background: var(--primary);
  color: white;
  font-weight: 500;
  border: none;
  border-radius: 50px;
  padding: 12px 32px;
  font-size: 1.08rem;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(90,45,130,0.08);
  transition: background 0.2s;
}
.about-btn:hover {
  background: var(--primary-hover);
}

/* Scroll Animations */
.animate-on-scroll {
  opacity: 0;
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.animate-on-scroll.animated.fade-up {
  opacity: 1;
  transform: translateY(0);
}

.animate-on-scroll.fade-up {
  transform: translateY(30px);
}

/* FAQ Section */
.faq-section {
  padding: 40px 0;
}
.faq-title {
  text-align: center;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 30px;
}
.loading, .error {
  text-align: center;
  padding: 20px;
  font-size: 1.1rem;
  color: #666;
}
.error {
  color: #e74c3c;
}
.faq-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
  align-items: start;
}
.faq-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  align-self: start;
}
.faq-question {
  width: 100%;
  text-align: left;
  background: #fff;
  border: none;
  outline: none;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--primary);
  padding: 16px 18px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background 0.2s;
}
.faq-question:hover {
  background: #f6f3fa;
}
.arrow {
  transition: transform 0.3s;
  font-size: 0.8em;
  margin-left: 10px;
  flex-shrink: 0;
}
.arrow.open {
  transform: rotate(180deg);
}
.faq-answer {
  padding: 16px 18px;
  color: #444;
  font-size: 1rem;
  background: #faf8f6;
  line-height: 1.6;
}

/* More FAQs Button */
.more-faqs-container {
  text-align: center;
  margin-top: 30px;
}
.more-faqs-btn {
  background: var(--primary);
  color: white;
  font-weight: 500;
  border: none;
  border-radius: 50px;
  padding: 12px 32px;
  font-size: 1.08rem;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(90,45,130,0.08);
  transition: background 0.2s;
}
.more-faqs-btn:hover {
  background: var(--primary-hover);
}

@media (max-width: 900px) {
  .about-content {
    flex-direction: column;
    align-items: center;
  }
  .about-image {
    max-width: 100%;
    margin-bottom: 18px;
  }
  .faq-grid {
    grid-template-columns: 1fr;
  }
}
</style>