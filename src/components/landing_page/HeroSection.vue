<template>
  <section id="home" class="hero">
    <div class="bg-parallax"></div>
    <div class="container">
      <div class="hero-content" ref="heroContent">
        <h1>{{ shopName }}</h1>
        <p>{{ shopDescription }}</p>
        <router-link to="/grooming-services" class="btn">Our Services</router-link>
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
                
        } 
      } catch (error) {
        console.error('Error fetching contact information:', error);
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
@import "@/assets/css/landing_page/components/hero-section.css";
</style>