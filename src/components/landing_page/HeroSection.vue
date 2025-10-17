<template>
  <section id="home" class="hero">
    <div class="bg-parallax"></div>
    <div class="container">
      <div class="hero-content" ref="heroContent">
        <h1>{{ shopName }}</h1>
        <p>{{ shopDescription }}</p>
        <router-link to="/#services" class="btn">Our Services</router-link>
      </div>
    </div>
  </section>
</template>

<script>
import axios from 'axios';

export default {
  name: 'HomeSection',
  data() {
    return {
      shopName: "Mimi's Pet Grooming", // Default fallback
      shopDescription: "We provide the best care for your furry friends with our expert grooming services.", // Default fallback
      loading: false
    };
  },
  async mounted() {
    await this.fetchContactInfo();
    this.animateOnScroll();
    window.addEventListener('scroll', this.handleParallax);
    window.addEventListener('scroll', this.animateOnScroll);
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleParallax);
    window.removeEventListener('scroll', this.animateOnScroll);
  },
  methods: {
    async fetchContactInfo() {
      try {
        this.loading = true;
        const response = await axios.get('http://localhost:3000/api/contact-info');
        
        if (response.data.success && response.data.data) {
          const contactInfo = response.data.data;
          
          // Update shop name and description if available
          if (contactInfo.shop_name) {
            this.shopName = contactInfo.shop_name;
          }
          if (contactInfo.description) {
            this.shopDescription = contactInfo.description;
          }
          
          console.log('✅ Contact info loaded:', {
            shop_name: contactInfo.shop_name,
            description: contactInfo.description
          });
        } else {
          console.log('ℹ️ No contact info found, using default values');
        }
      } catch (error) {
        console.error('❌ Error fetching contact information:', error);
        // Keep default values if API fails
      } finally {
        this.loading = false;
      }
    },
    animateOnScroll() {
      const element = this.$refs.heroContent;
      if (element) {
        const elementPosition = element.getBoundingClientRect().top;
        const screenPosition = window.innerHeight / 1.3;

        if (elementPosition < screenPosition) {
          element.classList.add('animate');
        }
      }
    },
    handleParallax() {
      const parallax = document.querySelector('.bg-parallax');
      if (parallax) {
        const scrollPosition = window.pageYOffset;
        parallax.style.transform = `translateY(${scrollPosition * 0.5}px)`;
      }
    }
  }
}
</script>

<style scoped>
.hero {
  position: relative;
  height: 100vh;
  display: flex;
  align-items: center;
  text-align: center;
  color: #fff;
  padding-top: 80px;
  overflow: hidden;
}

.bg-parallax {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('/bg4.webp');
  background-size: cover;
  background-position: center;
  will-change: transform;
  z-index: -1;
}

.container {
  position: relative;
  width: 100%;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s ease-out;
}

.hero-content.animate {
  opacity: 1;
  transform: translateY(0);
}

.hero h1 {
  font-size: 2.9rem;
  margin-bottom: 20px;
  font-weight: 700;
}

.hero p {
  font-size: 1.1rem;
  margin-bottom: 30px;
}

.btn {
  color: var(--primary);
  background-color: #fff;
  font-weight: 550;
  transition: all 0.3s ease;
}

.btn:hover {
  color: #fff;
  background-color: var(--primary);
}

.hero-content.animate h1 {
  animation: fadeInUp 0.8s ease-out;
}

.hero-content.animate p {
  animation: fadeInUp 0.8s ease-out 0.2s forwards;
}

.hero-content.animate .btn {
  animation: fadeInUp 0.8s ease-out 0.4s forwards;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>