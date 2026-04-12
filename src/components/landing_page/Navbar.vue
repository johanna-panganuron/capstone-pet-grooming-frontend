<template>
  <nav class="navbar">
    <div class="container">
      <div class="logo">
        <img :src="logoUrl" alt="Mimi's Pet Grooming" class="logo-image">
      </div>

      <!-- Rest of template stays the same -->
      <button class="hamburger" @click="toggleMenu" :class="{ active: isMenuOpen }">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <ul class="nav-links" :class="{ active: isMenuOpen }">
        <li v-if="$route.path === '/'">
          <a href="#home" @click.prevent="scrollTo('#home')" :class="{ active: activeLink === 'home' }">Home</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateToHome" active-class="active">Home</router-link>
        </li>

        <li v-if="$route.path === '/'">
          <a href="#about" @click.prevent="scrollTo('#about')" :class="{ active: activeLink === 'about' }">About</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('about')" active-class="active">About</router-link>
        </li>

        <li v-if="$route.path === '/'">
          <a href="#groomers" @click.prevent="scrollTo('#groomers')" :class="{ active: activeLink === 'groomers' }">Groomers</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('groomers')" active-class="active">Groomers</router-link>
        </li>

        <li v-if="$route.path === '/'">
          <a href="#services" @click.prevent="scrollTo('#services')"
            :class="{ active: activeLink === 'services' }">Services</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('services')" active-class="active">Services</router-link>
        </li>

        <li v-if="$route.path === '/'">
          <a href="#gallery" @click.prevent="scrollTo('#gallery')"
            :class="{ active: activeLink === 'gallery' }">Gallery</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('gallery')" active-class="active">Gallery</router-link>
        </li>
        <li v-if="$route.path === '/'">
          <a href="#reviews" @click.prevent="scrollTo('#reviews')"
            :class="{ active: activeLink === 'reviews' }">Reviews</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('reviews')" active-class="active">Reviews</router-link>
        </li>
        <li v-if="$route.path === '/'">
          <a href="#contact" @click.prevent="scrollTo('#contact')"
            :class="{ active: activeLink === 'contact' }">Contact</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('contact')" active-class="active">Contact</router-link>
        </li>

        <li>
          <a href="#" @click.prevent="clearHashAndNavigate('/login')" class="login-btn">LOGIN</a>
        </li>
      </ul>
    </div>
  </nav>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      isMenuOpen: false,
      activeLink: 'home',
      sections: [],
      scrollInProgress: false,
      throttledScrollHandler: null,
      handleOutsideClick: null,
      logoUrl: '/logo.png' // Default logo
    }
  },
  watch: {
    $route(to, from) {
      if (to.path === '/') {
        this.$nextTick(() => {
          if (to.hash) {
            setTimeout(() => {
              this.scrollTo(to.hash);
              this.activeLink = to.hash.replace('#', '');
            }, 200);
          } else {
            this.activeLink = 'home';
          }

          this.setActiveLinkFromHash();
          window.addEventListener('hashchange', this.setActiveLinkFromHash);
          setTimeout(() => {
            this.initScrollSpy();
            if (this.throttledScrollHandler) {
              window.addEventListener('scroll', this.throttledScrollHandler);
            }
          }, 100);
        });
      }
      else if (from.path === '/') {
        window.removeEventListener('hashchange', this.setActiveLinkFromHash);
        if (this.throttledScrollHandler) {
          window.removeEventListener('scroll', this.throttledScrollHandler);
        }

        if (window.location.hash) {
          history.replaceState(null, null, window.location.pathname);
        }
      }
    }
  },
  methods: {
    async fetchContactInfo() {
      try {
        const response = await axios.get('http://localhost:3000/api/contact-info');
        if (response.data.success && response.data.data && response.data.data.logo_url) {
          this.logoUrl = this.getLogoUrl(response.data.data.logo_url);
        }
      } catch (error) {
        console.error('Error fetching contact info:', error);
      }
    },

    getLogoUrl(logoPath) {
      if (!logoPath) return '/logo.png';
      // Remove leading slash if present to avoid double slashes
      const cleanPath = logoPath.startsWith('/') ? logoPath.slice(1) : logoPath;
      return logoPath.startsWith('http') ? logoPath : `http://localhost:3000/${cleanPath}`;
    },

    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen;
    },

    clearHashAndNavigate(route) {
      this.closeMenu();
      if (window.location.hash) {
        history.replaceState(null, null, window.location.pathname);
      }
      this.$router.push(route);
    },

    closeMenu() {
      this.isMenuOpen = false;
    },

    navigateToHome() {
      this.closeMenu();
      if (this.$route.path !== '/') {
        this.$router.push('/');
      }
    },

    navigateAndScroll(section) {
      this.closeMenu();
      this.activeLink = section;

      if (this.$route.path !== '/') {
        this.$router.push('/').then(() => {
          this.$nextTick(() => {
            setTimeout(() => {
              this.scrollTo(`#${section}`);
            }, 200);
          });
        });
      } else {
        this.scrollTo(`#${section}`);
      }
    },

    scrollTo(target) {
      if (this.$route.path !== '/') {
        return;
      }

      this.closeMenu();
      this.activeLink = target.replace('#', '');
      this.smoothScroll(target);
    },

    smoothScroll(target) {
      const element = document.querySelector(target);
      if (!element) {
        console.warn(`Element ${target} not found`);
        return;
      }

      const navbar = document.querySelector('.navbar');
      if (!navbar) {
        console.warn('Navbar element not found');
        return;
      }

      this.scrollInProgress = true;

      const navbarHeight = navbar.offsetHeight;
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });

      if (history.pushState) {
        history.pushState(null, null, target);
      } else {
        window.location.hash = target;
      }

      setTimeout(() => {
        this.scrollInProgress = false;
      }, 1000);
    },

    setActiveLinkFromHash() {
      if (this.$route.path === '/' && window.location.hash) {
        this.activeLink = window.location.hash.replace('#', '');
      }
    },

    initScrollSpy() {
      if (this.$route.path !== '/') return;

      this.sections = ['home', 'about', 'groomers', 'services', 'gallery', 'reviews', 'contact']
        .map(id => document.getElementById(id))
        .filter(section => section !== null);

      this.handleScroll();
    },

    handleScroll() {
      if (this.$route.path !== '/' || this.scrollInProgress) return;

      this.scrollInProgress = true;

      requestAnimationFrame(() => {
        const scrollPosition = window.pageYOffset + 100;

        let currentSection = 'home';

        for (const section of this.sections) {
          if (!section) continue;

          const sectionTop = section.offsetTop;
          const sectionHeight = section.offsetHeight;

          if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSection = section.id;
            break;
          }
        }

        this.activeLink = currentSection;
        this.scrollInProgress = false;
      });
    },

    createThrottledScrollHandler() {
      let ticking = false;

      return () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            this.handleScroll();
            ticking = false;
          });
          ticking = true;
        }
      };
    }
  },

  async mounted() {
    // Fetch logo
    await this.fetchContactInfo();

    this.throttledScrollHandler = this.createThrottledScrollHandler();

    this.handleOutsideClick = (e) => {
      if (!this.$el.contains(e.target)) {
        this.isMenuOpen = false;
      }
    };

    if (this.$route.path === '/') {
      this.$nextTick(() => {
        if (this.$route.hash) {
          setTimeout(() => {
            this.scrollTo(this.$route.hash);
            this.activeLink = this.$route.hash.replace('#', '');
          }, 300);
        }

        this.setActiveLinkFromHash();
        window.addEventListener('hashchange', this.setActiveLinkFromHash);

        setTimeout(() => {
          this.initScrollSpy();
          window.addEventListener('scroll', this.throttledScrollHandler);
        }, 100);
      });
    }

    document.addEventListener('click', this.handleOutsideClick);
  },

  beforeDestroy() {
    window.removeEventListener('hashchange', this.setActiveLinkFromHash);
    if (this.throttledScrollHandler) {
      window.removeEventListener('scroll', this.throttledScrollHandler);
    }
    if (this.handleOutsideClick) {
      document.removeEventListener('click', this.handleOutsideClick);
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/landing_page/components/navbar.css";
</style>