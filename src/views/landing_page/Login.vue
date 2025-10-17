<template>
  <div>
    <Navbar />
    <div class="login-outer">
      <div class="login-card" ref="loginCard">
        <div class="login-left" :style="animationStyle(0)">
          <img src="/logo.png" alt="Mimi's Pet Grooming Logo" class="login-logo" />
          <h1 class="welcome-title">Welcome Back to Mimi's Pet Grooming!</h1>
          <p class="welcome-desc">
            Log in to manage your pet's grooming appointments, track visit history, and stay updated with exclusive
            offers! ✨
          </p>
          <div class="social-links-bottom">
            <span>Follow us on</span>
            <a href="#" class="social-icon"><i class="fab fa-facebook-f"></i></a>
            <a href="#" class="social-icon"><i class="fab fa-instagram"></i></a>
            <a href="#" class="social-icon"><i class="fab fa-tiktok"></i></a>
          </div>
        </div>

        <div class="login-right" :style="animationStyle(1)">
          <div class="login-form-box">
            <h2 class="login-title">LOG IN</h2>

            <!-- ⚠ Error Message -->
            <p v-if="errorMessage" class="login-error-message">
              <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
            </p>

            <form @submit.prevent="handleLogin($event)">
              <div class="form-group floating-label-group">
                <input type="email" v-model="form.email" id="email" required autocomplete="off" placeholder=" "
                  :class="{ 'input-error': emailError }" />
                <label for="email">Email</label>
              </div>

              <div class="form-group floating-label-group">
                <input ref="passwordInput" type="password" v-model="form.password" id="password" required
                  autocomplete="off" placeholder=" " :class="{ 'input-error': passwordError }" />
                <label for="password">Password</label>
                <i class="toggle-password fas" :class="passwordVisible ? 'fa-eye-slash' : 'fa-eye'"
                  @click="togglePasswordVisibility" />
              </div>

              <div class="form-options-row">
                <label class="remember-me">
                  <input type="checkbox" v-model="form.remember" />
                  Remember me
                </label>
                <router-link to="/forgot-password" class="forgot-link">
                  Forgot Password ?
                </router-link>
              </div>

              <button type="submit" class="login-btn" :disabled="isLoading || forceLoading">
                <span v-if="!(isLoading || forceLoading)">LOG IN</span>
                <span v-else>
                  <i class="fas fa-spinner fa-spin"></i> Logging in...
                </span>
              </button>
            </form>

            <p class="signup-text">
              Don't have an account ?
              <router-link to="/signup" class="signup-link">Sign Up</router-link> here.
            </p>

            <div class="google-signin-wrapper">
              <p class="or-text">OR</p>
              <button class="google-signin-btn" @click="handleGoogleLogin">
                <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo"
                  class="google-icon" />
                Continue with Google
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script>
import axios from 'axios';
import Navbar from '@/components/landing_page/Navbar.vue';
import Footer from '@/components/landing_page/Footer.vue';

export default {
  name: 'LoginPage',
  components: {
    Navbar,
    Footer
  },
  beforeRouteEnter(to, from, next) {
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        const redirects = {
          'pet_owner': '/pet-owner/home',
          'staff': '/staff/home',
          'owner': '/owner/home'
        };
        next(redirects[user.role] || '/');
      } catch (error) {
        next();
      }
    } else {
      next();
    }
  },
  data() {
    return {
      form: {
        email: '',
        password: '',
        remember: false
      },
      isLoading: false,
      errorMessage: '',
      emailError: false,
      passwordError: false,
      passwordVisible: false,
      isVisible: false,
      observer: null,
      forceLoading: false
    }
  },
  mounted() {
  // Don't clear auth data on mount
  this.setupObserver();
  this.checkUrlForToken();
},
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    setupObserver() {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.isVisible = true;
            this.observer.disconnect();
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      });
      this.observer.observe(this.$refs.loginCard);
    },
    animationStyle(delayIndex) {
      const baseDelay = 0.2;
      return {
        opacity: this.isVisible ? 1 : 0,
        transform: this.isVisible ? 'translateY(0)' : 'translateY(30px)',
        transition: `all 0.6s ease-out ${baseDelay * delayIndex}s`
      }
    },
    togglePasswordVisibility() {
      const input = this.$refs.passwordInput;
      input.type = input.type === "password" ? "text" : "password";
      this.passwordVisible = !this.passwordVisible;
    },
    checkUrlForToken() {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');
      const user = urlParams.get('user');

      if (token && user) {
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', user);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Clean the URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    },
    async checkLoggedIn() {
  const token = localStorage.getItem('authToken');
  if (!token) return;

  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

  try {
    const response = await axios.get('http://localhost:3000/auth/me');
    if (response.data.user) {
      const user = response.data.user;
      localStorage.setItem('user', JSON.stringify(user));

      const redirects = {
        'pet_owner': '/pet-owner/home',
        'staff': '/staff/home',
        'owner': '/owner/home'
      };
      this.$router.push(redirects[user.role] || '/');
    }
  } catch (error) {
    console.warn('Token invalid or expired, clearing auth.');
    this.clearAuthData();
  }
}
    ,
    handleGoogleLogin() {
      if (window.google) {
        this.initializeGoogleAuth();
      } else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => this.initializeGoogleAuth();
        document.head.appendChild(script);
      }
    },

    // Update the initializeGoogleAuth method in Login.vue
    initializeGoogleAuth() {
      try {
        const client = google.accounts.oauth2.initTokenClient({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          scope: 'profile email',
          callback: async (response) => {
            if (response.error) {
              console.error('Google auth error:', response.error);
              this.errorMessage = 'Google login failed';
              return;
            }

            try {
              const res = await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/auth/google`,
                { access_token: response.access_token },
                { withCredentials: true }  // Add this
              );

              if (res.data.token && res.data.user) {
                this.handleAuthSuccess(res.data.token, res.data.user);
              } else {
                this.errorMessage = 'Authentication failed';
              }
            } catch (error) {
              console.error('Backend auth error:', error);
              this.errorMessage = error.response?.data?.message || 'Failed to authenticate with server';
            }
          }
        });

        client.requestAccessToken();
      } catch (error) {
        console.error('Google auth initialization error:', error);
        this.errorMessage = 'Failed to initialize Google authentication';
      }
    },
    async handleLogin(event) {
      // Double protection against default behavior
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }

      // Guard against duplicate submissions
      if (this.isLoading || this.forceLoading) {
        return false;
      }

      this.isLoading = true;
      this.forceLoading = true;
      this.errorMessage = '';
      this.emailError = false;
      this.passwordError = false;

      try {
        const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, this.form, {
          validateStatus: function (status) {
            return status < 500; // Reject only if status is 500 or higher
          }
        });

        if (response.data && response.data.token) {
          this.handleAuthSuccess(response.data.token, response.data.user);
        } else {
          throw new Error('Invalid response from server');
        }
      } catch (error) {
        console.error('Login error details:', {
          error: error,
          response: error.response,
          message: error.message
        });

        this.handleLoginError(error);

        // Focus on the first error field
        if (this.emailError) {
          this.$nextTick(() => {
            document.getElementById('email')?.focus();
          });
        } else if (this.passwordError) {
          this.$nextTick(() => {
            document.getElementById('password')?.focus();
          });
        }
      } finally {
        this.isLoading = false;
        this.forceLoading = false;
      }

      return false; // Additional protection
    }
    ,
    handleAuthSuccess(token, user) {
  console.log('Raw user data from backend:', user);
  
  if (!user.role) {
    console.warn('No role received from backend!');
    user.role = 'pet_owner';
  }

  localStorage.setItem('authToken', token);
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('userRole', user.role);
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

  // Navigate and clear history
  const path = this.getRedirectPath(user.role);
  this.$router.replace(path).then(() => {
    // Clear forward/back history
    window.history.pushState(null, '', path);
    
    // Prevent back button
    window.onpopstate = function() {
      window.history.pushState(null, '', path);
    };
  });
},

getRedirectPath(role) {
  const routes = {
    'pet_owner': '/pet-owner/home',
    'staff': '/staff/home',
    'owner': '/owner/home'
  };
  return routes[role] || '/';
},
    handleLoginError(error) {
      const msg = error.response?.data?.message?.toLowerCase() || '';

      if (msg.includes('email') && msg.includes('not found')) {
        this.errorMessage = 'Invalid Email';
        this.emailError = true;
      } else if (msg.includes('incorrect password')) {
        this.errorMessage = 'Incorrect Password. Please try again.';
        this.passwordError = true;
      } else {
        this.errorMessage = 'Invalid email and password';
        this.emailError = true;
        this.passwordError = true;
      }
    },
    clearAuthData() {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      localStorage.removeItem('userRole'); // <- Add this
      delete axios.defaults.headers.common['Authorization'];
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/landing_page/login.css";
</style>