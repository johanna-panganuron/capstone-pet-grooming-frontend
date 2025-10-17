<template>
  <footer class="footer" ref="footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-about" :style="animationStyle(0)">
          <h3>{{ contactInfo.shop_name || "Mimi's Pet Grooming" }}</h3>
          <p>{{ contactInfo.description || "Professional pet grooming services with love and care for your furry friends." }}</p>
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
            <li><a href="#services">Services</a></li>
            <li><a href="#gallery">Gallery</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>
        <div class="footer-contact" :style="animationStyle(2)">
          <h3>Contact Info</h3>
          <p v-if="contactInfo.address">
            <i class="fas fa-map-marker-alt"></i> 
            {{ contactInfo.address }}
          </p>
          <p v-else>
            <i class="fas fa-map-marker-alt"></i> 
            Sitio Mahayahay, Gabi Rd, Cordova, 6017 Cebu
          </p>
          
          <p v-if="contactInfo.phone_number">
            <i class="fas fa-phone"></i> 
            {{ contactInfo.phone_number }}
          </p>
          <p v-else>
            <i class="fas fa-phone"></i> 
            0928 433 1344
          </p>
          
          <p v-if="contactInfo.email">
            <i class="fas fa-envelope"></i> 
            {{ contactInfo.email }}
          </p>
          <p v-else>
            <i class="fas fa-envelope"></i> 
            mimispetcorner@gmail.com
          </p>
          
          <br>
          <h3>Business Hours</h3>
          <div v-if="contactInfo.business_hours">
            <p v-for="line in formatBusinessHours" :key="line"><i class="fa-solid fa-clock"></i>{{ line }}</p>
          </div>
          <div v-else>
            
            <p>Monday - Saturday: 8 AM - 6 PM</p>
            <p>Sundays: 8 AM - 5 PM</p>
          </div>
        </div>
      </div>
      <div class="footer-bottom" :style="animationStyle(3)">
        <p>&copy; 2025 {{ contactInfo.shop_name || "Mimi's Pet Grooming" }}. All Rights Reserved.</p>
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
        const response = await axios.get('http://localhost:3000/api/contact-info');
        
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
.footer {
  background-color: var(--primary);
  color: #fff;
  padding: 80px 0 20px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 40px;
  margin-bottom: 50px;
}

.footer h3 {
  font-size: 1.2rem;
  margin-bottom: 20px;
  color: #fff;
}

.footer-about p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  margin-bottom: 20px;
  line-height: 1.6;
}

.social-links {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  background: var(--yellow);
  color: var(--primary);
  border-radius: 50%;
  text-decoration: none;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: white;
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.social-link i {
  font-size: 0.9rem;
}

.footer-links ul {
  list-style: none;
  padding: 0;
}

.footer-links li {
  margin-bottom: 10px;
}

.footer-links a {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  cursor: pointer;
}

.footer-links a:hover {
  color: yellow;
  padding-left: 5px;
}

.footer-contact p {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 15px;
  display: flex;
  align-items: flex-start;
  font-size: 0.9rem;
  line-height: 1.6;
}

.footer-contact i {
  margin-right: 10px;
  color: yellow;
  min-width: 16px;
  margin-top: 4px;
  flex-shrink: 0;
}

.footer-bottom {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--light);
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .footer-about,
  .footer-links,
  .footer-contact {
    text-align: center;
  }

  .footer-contact p {
    justify-content: center;
  }

  .social-links {
    justify-content: center;
  }

  .footer-links a:hover {
    padding-left: 0;
    margin-left: 5px;
  }
}
</style>