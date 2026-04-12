<template>
    <section id="groomers" class="groomers">
      <div class="container">
        <h2 class="section-title animate-on-scroll" data-animation="fade-up">
          <span>Meet Our Professional Groomers</span>
        </h2>
  
        <!-- Loading State -->
        <div v-if="loading" class="spinner-overlay">
          <div class="spinner"></div>
          <p>Loading groomers...</p>
        </div>
  
        <!-- Groomers Grid -->
        <div v-else-if="groomers.length > 0" class="groomers-grid">
          <div
            v-for="(groomer, index) in groomers"
            :key="groomer.id"
            class="groomer-card animate-on-scroll"
            :data-animation="index % 2 === 0 ? 'slide-left' : 'slide-right'"
            :data-delay="index * 100"
          >
            <div class="card-header">
              <div class="header-pattern"></div>
              <div class="avatar-container">
  <div class="avatar-ring"></div>
  <img :src="getProfileUrl(groomer.profile_photo_url)" :alt="groomer.name" class="avatar">
  <span class="status-icon">
    <i class="fas fa-award"></i>
  </span>
</div>
            </div>
            
            <div class="card-body">
              <h3>{{ groomer.name }}</h3>
              <p class="job-title" v-if="groomer.job_title">{{ groomer.job_title }}</p>
              <p class="role" v-else>Professional Groomer</p>
              
              <div class="divider"></div>
              
              <!-- Stats -->
              <div class="stats">
                <div class="stat">
                  <span class="stat-value">{{ groomer.total_pets_groomed || 0 }}</span>
                  <span class="stat-label">Pets Groomed</span>
                </div>
                <div class="stat" v-if="groomer.years_experience">
                  <span class="stat-value">{{ groomer.years_experience }}+</span>
                  <span class="stat-label">Years Exp.</span>
                </div>
              </div>
  
              <!-- Bio -->
              <p class="bio" v-if="groomer.bio">{{ groomer.bio }}</p>
  
             <!-- Skills -->
<div class="info-item" v-if="groomer.special_skills">
  <strong>Skills:</strong> 
  <br>

  <span v-html="groomer.special_skills.replace(/\n/g, '<br>')"></span>
</div>

<!-- Certifications -->
<div class="info-item" v-if="groomer.certifications">
  <strong>Certifications:</strong> 
  <br>
  <span v-html="groomer.certifications.replace(/\n/g, '<br>')"></span>
</div>
  
              <!-- Contact -->
              <!-- <div class="contact">
                <a :href="`mailto:${groomer.email}`" v-if="groomer.email">
                  <i class="fas fa-envelope"></i> {{ groomer.email }}
                </a>
                <a :href="`tel:${groomer.contact_number}`" v-if="groomer.contact_number">
                  <i class="fas fa-phone"></i> {{ groomer.contact_number }}
                </a>
              </div> -->
            </div>
          </div>
        </div>
  
        <!-- Empty State -->
        <div v-else class="empty-state animate-on-scroll" data-animation="fade-up">
          <div class="empty-state-content">
            <img src="/search-empty.png" alt="No groomers" class="empty-icon" />
            <h3 class="title">No Groomers Available</h3>
            <p class="subtitle">Please check back later.</p>
          </div>
        </div>
      </div>
    </section>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    name: 'GroomersSection',
    data() {
      return {
        groomers: [],
        loading: true
      }
    },
    async created() {
      await this.fetchGroomers();
    },
    mounted() {
      this.setupScrollAnimations();
    },
    updated() {
      this.$nextTick(() => {
        this.setupScrollAnimations();
      });
    },
    methods: {
      async fetchGroomers() {
        try {
          this.loading = true;
          const apiBase = window.location.hostname === 'localhost'
            ? 'http://localhost:3000'
            : 'http://10.179.192.60:3000';
  
          const res = await axios.get(`${apiBase}/api/groomers/active`);
          this.groomers = res.data.data || [];
          console.log('Fetched groomers:', this.groomers);
        } catch (error) {
          console.error('Error fetching groomers:', error);
          this.groomers = [];
        } finally {
          this.loading = false;
        }
      },
      getProfileUrl(photoPath) {
        if (!photoPath) return '/default-profile.png';
  
        const apiBase = window.location.hostname === 'localhost'
          ? 'http://localhost:3000'
          : 'http://10.179.192.60:3000';
  
        return photoPath.startsWith('http')
          ? photoPath
          : `${apiBase}${photoPath}`;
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
  .groomers {
    padding: 30px 0;
    scroll-margin-top: 80px;
    background: #fff;
  }
  
  .section-title {
    margin-top: 0;
    margin-bottom: 2rem;
    text-align: center;
  }
  
  .section-title span {
    color: var(--primary);
  }
  
  .groomers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
  align-items: start;
}

.groomer-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

  
  .groomer-card:hover {
    box-shadow: 0 8px 24px rgba(107, 70, 193, 0.15);
    transform: translateY(-4px);
  }
  
  .card-header {
  background: url('/background-chatbot.webp') center/cover;
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.card-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  /* background: rgba(0, 0, 0, 0.1); */
  background: rgba(255, 255, 255, 0.7);
  z-index: 0;
}
  
  /* .header-pattern {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image: 
      repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.05) 10px, rgba(255,255,255,0.05) 20px);
    opacity: 0.5;
  } */
  
  .avatar-container {
    position: relative;
    width: 130px;
    height: 130px;
    margin: 0 auto;
    z-index: 1;
  }
  
  .avatar-ring {
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    /* background: linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.5) 100%); */
    animation: rotate 8s linear infinite;
  }
  
  @keyframes rotate {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  
  .avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    /* border: 3px solid white; */
    position: relative;
    z-index: 2;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
  
  .status-icon {
  position: absolute;
  bottom: 5px;
  right: 5px;
  width: 28px;
  height: 28px;
  background: #ffd700;
  border: 2px solid white;
  border-radius: 50%;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.status-icon i {
  color: white;
  font-size: 1rem;
}
 
.card-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.card-body h3 {
  margin: 0 0 0.25rem 0;
  color: var(--primary);
  font-size: 1.3rem;
  font-weight: 700;
  text-align: center;
}

.job-title,
.role {
  text-align: center;
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.divider {
  height: 1px;
  background: #e5e7eb;
  margin: 1rem 0;
}

.stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat {
  flex: 1;
  text-align: center;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
}

.stat-label {
  display: block;
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.bio {
  font-size: 0.9rem;
  color: #4b5563;
  line-height: 1.5;
  /* margin: 1rem 0; */
  flex-grow: 1;
}

.info-item {
  font-size: 0.85rem;
  color: #4b5563;
  line-height: 1.5;
  margin: 0.75rem 0 0 0;
}

.info-item strong {
  color: var(--primary);
  font-weight: 600;
}

.contact {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}
  .contact a {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem;
    background: #f9fafb;
    border-radius: 6px;
    text-decoration: none;
    color: #4b5563;
    font-size: 0.85rem;
    transition: all 0.2s ease;
  }
  
  .contact a:hover {
    background: #f3f4f6;
    color: var(--primary);
  }
  
  .contact i {
    color: var(--primary);
    width: 16px;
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
  
  .empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
    padding: 3rem 2rem;
  }
  
  .empty-state-content {
    text-align: center;
    max-width: 400px;
  }
  
  .empty-icon {
    width: 140px;
    height: 140px;
    margin: 0 auto 2rem;
    filter: grayscale(20%);
  }
  
  .empty-state-content .title {
    font-size: 1.5rem;
    color: var(--primary);
    margin-bottom: 0.8rem;
    font-weight: 600;
  }
  
  .empty-state-content .subtitle {
    color: #666;
    line-height: 1.5;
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
    .groomers {
      padding: 60px 0;
    }
  
    .section-title {
      font-size: 2rem;
      margin-bottom: 2rem;
    }
  
    .groomers-grid {
      grid-template-columns: 1fr;
      gap: 1.5rem;
      padding: 0 1rem;
    }
  
    .animate-on-scroll[data-animation="slide-left"],
    .animate-on-scroll[data-animation="slide-right"] {
      transform: translateY(30px);
    }
  }
  
  @media (prefers-reduced-motion: reduce) {
    .animate-on-scroll {
      transition: none;
      opacity: 1;
      transform: none;
    }
  
    .groomer-card:hover {
      transform: none;
    }
  
    .avatar-ring {
      animation: none;
    }
  }
  </style>