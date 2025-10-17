<template>
  <nav class="navbar">
    <div class="container">
      <div class="logo">
        <img src="/logo.png" alt="Mimi's Pet Grooming" class="logo-image">
      </div>
      
      <!-- Hamburger Menu Button -->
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
          <a href="#services" @click.prevent="scrollTo('#services')" :class="{ active: activeLink === 'services' }">Services</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('services')" active-class="active">Services</router-link>
        </li>

        <li v-if="$route.path === '/'">
          <a href="#gallery" @click.prevent="scrollTo('#gallery')" :class="{ active: activeLink === 'gallery' }">Gallery</a>
        </li>
        <li v-else>
          <router-link to="/" @click="navigateAndScroll('gallery')" active-class="active">Gallery</router-link>
        </li>

        <li v-if="$route.path === '/'">
          <a href="#contact" @click.prevent="scrollTo('#contact')" :class="{ active: activeLink === 'contact' }">Contact</a>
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
export default {
  data() {
    return {
      isMenuOpen: false,
      activeLink: 'home',
      sections: [],
      scrollInProgress: false,
      throttledScrollHandler: null,
      handleOutsideClick: null
    }
  },
  watch: {
  $route(to, from) {
    // When navigating TO home page
    if (to.path === '/') {
      this.$nextTick(() => {
        // If there's a hash in the URL, scroll to it
        if (to.hash) {
          setTimeout(() => {
            this.scrollTo(to.hash);
            this.activeLink = to.hash.replace('#', '');
          }, 200);
        } else {
          // No hash, set to home
          this.activeLink = 'home';
        }
        
        // Re-initialize scroll spy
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
    // When navigating AWAY from home page
    else if (from.path === '/') {
      window.removeEventListener('hashchange', this.setActiveLinkFromHash);
      if (this.throttledScrollHandler) {
        window.removeEventListener('scroll', this.throttledScrollHandler);
      }
      
      // Clear any hash from URL when leaving home
      if (window.location.hash) {
        history.replaceState(null, null, window.location.pathname);
      }
    }
  }
},
  methods: {
    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen;
    },
    // Add this to your methods in the Navbar component
clearHashAndNavigate(route) {
  this.closeMenu();
  // Clear the hash from the current URL
  if (window.location.hash) {
    history.replaceState(null, null, window.location.pathname);
  }
  // Navigate to the route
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
      // Only work on home page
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
      
      const navbarHeight = navbar.offsetHeight;
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - navbarHeight - 20;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      
      // Update URL hash without jumping
      if (history.pushState) {
        history.pushState(null, null, target);
      } else {
        window.location.hash = target;
      }
    },

    setActiveLinkFromHash() {
      if (this.$route.path === '/' && window.location.hash) {
        this.activeLink = window.location.hash.replace('#', '');
      }
    },

    initScrollSpy() {
      if (this.$route.path !== '/') return;

      // Get all sections with IDs that correspond to navigation links
      this.sections = ['home', 'about', 'services', 'gallery', 'contact']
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

  mounted() {
  // Create throttled scroll handler
  this.throttledScrollHandler = this.createThrottledScrollHandler();

  // Store reference for cleanup
  this.handleOutsideClick = (e) => {
    if (!this.$el.contains(e.target)) {
      this.isMenuOpen = false;
    }
  };

  // Only initialize on home page
  if (this.$route.path === '/') {
    this.$nextTick(() => {
      // Handle hash on initial load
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
    // Clean up all possible event listeners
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
.navbar {
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 10px 0;
  position: fixed;
  width: 100%;
  top: 0;
  z-index: 1000;
}

.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.logo {
  height: 100%;
  display: flex;
  align-items: center;
}

.logo-image {
  height: 60px;
  width: auto;
  transition: transform 0.3s ease;
}

.hamburger {
  display: none;
  flex-direction: column;
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  width: 30px;
  height: 30px;
  justify-content: space-between;
}

.hamburger span {
  display: block;
  height: 3px;
  width: 100%;
  background-color: var(--primary);
  border-radius: 2px;
  transition: all 0.3s ease;
}

.hamburger.active span:nth-child(1) {
  transform: rotate(45deg) translate(6px, 6px);
}

.hamburger.active span:nth-child(2) {
  opacity: 0;
}

.hamburger.active span:nth-child(3) {
  transform: rotate(-45deg) translate(6px, -6px);
}

.nav-links {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  flex-grow: 1;
  justify-content: flex-end;
  align-items: center;
}

.nav-links li {
  margin-left: 20px;
}

.nav-links a {
  text-decoration: none;
  color: var(--primary-accent);
  font-weight: 450;
  transition: all 0.3s ease;
  font-size: 1rem;
  line-height: 1.5;
  position: relative;
  padding: 5px 0;
}

.nav-links a:not(.login-btn):hover {
  color: var(--primary, #8b5a96);
}

.nav-links a:not(.login-btn).active {
  color: var(--primary);
  font-weight: 550;
}

.nav-links a:not(.login-btn).active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--primary, #8b5a96);
  transform: scaleX(1);
}

.nav-links a:not(.login-btn):not(.active)::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--primary, #8b5a96);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.nav-links a:not(.login-btn):hover::after {
  transform: scaleX(1);
}

.nav-links a.login-btn {
  background: var(--primary);
  color: #fff !important;
  padding: 8px 20px;
  border-radius: 5px;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-weight: 500;
  font-size: 1rem;
  line-height: 1.5;
  vertical-align: middle;
}

.nav-links a.login-btn:hover {
  background: var(--primary-hover);
  text-decoration: none;
}

/* Responsive adjustments */
@media (max-width: 992px) {
  .nav-links li {
    margin-left: 15px;
  }

  .logo-image {
    height: 45px;
  }
}

@media (max-width: 768px) {
  .hamburger {
    display: flex;
  }

  .nav-links {
    position: fixed;
    top: 80px;
    right: -100%;
    width: 100%;
    height: calc(100vh - 80px);
    background-color: #fff;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    padding-top: 50px;
    transition: right 0.3s ease;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }

  .nav-links.active {
    right: 0;
  }

  .nav-links li {
    margin: 15px 0;
    margin-left: 0;
  }

  .nav-links a {
    font-size: 1.2rem;
    padding: 10px 20px;
    display: block;
    text-align: center;
  }

  .nav-links a.login-btn {
    padding: 12px 30px;
    font-size: 1.1rem;
    margin-top: 10px;
  }

  .nav-links a:not(.login-btn).active::after,
  .nav-links a:not(.login-btn)::after {
    width: calc(100% - 40px);
    left: 20px;
  }

  .container {
    padding: 0 15px;
  }

  .logo-image {
    height: 40px;
  }
}

@media (max-width: 480px) {
  .logo-image {
    height: 35px;
  }

  .nav-links {
    top: 70px;
    height: calc(100vh - 70px);
  }

  .nav-links a {
    font-size: 1.1rem;
  }
}
</style>