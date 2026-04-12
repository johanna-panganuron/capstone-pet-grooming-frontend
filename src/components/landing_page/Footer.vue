<template>
  <footer class="footer" ref="footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-about" :style="animationStyle(0)">
          <h3>{{ contactInfo.shop_name || "Mimi's Pet Grooming" }}</h3>
          <p>{{ contactInfo.description || "Professional pet grooming services with love and care for your furry friends."
          }}</p>
          <div class="social-links">
            <a href="#" class="social-link"><i class="fab fa-facebook-f"></i></a>
            <a href="#" class="social-link"><i class="fab fa-instagram"></i></a>
            <a href="#" class="social-link"><i class="fab fa-tiktok"></i></a>
          </div>
        </div>
        <div class="footer-links" :style="animationStyle(1)">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#groomers">Groomers</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#gallery">Gallery</a></li>
            <li><a href="#reviews">Reviews</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>
        <div class="footer-contact" :style="animationStyle(2)">
          <h3>Contact Info</h3>
          <p v-if="contactInfo.address">
            <i class="fas fa-map-marker-alt"></i>
            {{ contactInfo.address }}
          </p>
          <!-- <p v-else>
            <i class="fas fa-map-marker-alt"></i>
            Sitio Mahayahay, Gabi Rd, Cordova, 6017 Cebu
          </p> -->

          <p v-if="contactInfo.phone_number">
            <i class="fas fa-phone"></i>
            {{ contactInfo.phone_number }}
          </p>
          <!-- <p v-else>
            <i class="fas fa-phone"></i>
            0928 433 1344
          </p> -->

          <p v-if="contactInfo.email">
            <i class="fas fa-envelope"></i>
            {{ contactInfo.email }}
          </p>
          <!-- <p v-else>
            <i class="fas fa-envelope"></i>
            mimispetcorner@gmail.com
          </p> -->

          <br>
          <h3>Business Hours</h3>
          <div v-if="contactInfo.business_hours">
            <p v-for="line in formatBusinessHours" :key="line"><i class="fa-solid fa-clock"></i>{{ line }}</p>
          </div>
          <!-- <div v-else>
            <p>Monday - Saturday: 8 AM - 6 PM</p>
            <p>Sundays: 8 AM - 5 PM</p>
          </div> -->
        </div>
      </div>
      <div class="footer-bottom" :style="animationStyle(3)">
        <p>&copy; 2025 {{ contactInfo.shop_name || "Mimi's Pet Grooming" }}. All Rights Reserved.</p>
        <br>
        <p class="footer-credit">&lt; Developed by Cordova Public College BSIT 4D Students, Batch 2022 - 2026 &gt;</p>
      </div>
    </div>
  </footer>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Footer',
  data() {
    return {
      isVisible: false,
      observer: null,
      contactInfo: {
        shop_name: '',
        description: '',
        address: '',
        phone_number: '',
        email: '',
        business_hours: ''
      }
    }
  },
  computed: {
    formatBusinessHours() {
      if (!this.contactInfo.business_hours) return [];

      // Split by common separators and filter empty lines
      return this.contactInfo.business_hours
        .split(/[,\n;]/)
        .map(line => line.trim())
        .filter(line => line.length > 0);
    }
  },
  async mounted() {
    // Fetch contact info from API
    await this.fetchContactInfo();

    // Setup intersection observer for animations
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.isVisible = true
          this.observer.disconnect()
        }
      })
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    })

    this.observer.observe(this.$refs.footer)
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect()
    }
  },
  methods: {
    async fetchContactInfo() {
      try {
        const apiBase = window.location.hostname === 'localhost'
          ? 'http://localhost:3000'
          : 'http://10.179.192.60:3000'; // your local IP or hosted domain

        const response = await axios.get(`${apiBase}/api/contact-info`);

        if (response.data.success && response.data.data) {
          this.contactInfo = response.data.data;
        }
      } catch (error) {
        // If API fails or returns 404, keep default values
        console.log('Using default contact information');
      }
    },

    animationStyle(index) {
      const baseDelay = 0.2
      return {
        opacity: this.isVisible ? 1 : 0,
        transform: this.isVisible ? 'translateY(0)' : 'translateY(20px)',
        transition: `all 0.6s ease-out ${baseDelay * index}s`
      }
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/landing_page/components/footer.css";
</style>