<template>
  <div>
    <Navbar />
    <div class="login-outer">
      <div class="login-card" ref="loginCard">
        <!-- Left Side -->
        <div class="login-left" :style="animationStyle(0)">
          <img src="/reset-password.png" alt="Reset Password" class="login-logo" />
        </div>

        <!-- Right Side (form) -->
        <div class="login-right" :style="animationStyle(1)">
          <div class="login-form-box">
            <h2 class="login-title">SET NEW PASSWORD</h2>
            <p class="welcome-desc" style="text-align: center; margin-bottom: 1rem;">
              Enter your new password below.
            </p>

            <p v-if="successMessage" class="success-message">
              <i class="fa-solid fa-circle-check"></i> {{ successMessage }}
            </p>

            <p v-if="errorMessage" class="login-error-message">
              <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
            </p>

            <form @submit.prevent="handleResetPassword">
              <div class="form-group floating-label-group password-input-wrapper">
                <input :type="showPassword ? 'text' : 'password'" v-model="password" id="new-password" required
                  placeholder=" " @keydown="preventSpaces" @input="removeSpaces('password')" />
                <label for="new-password">New Password</label>
                <button type="button" class="toggle-password-btn" @click="togglePassword('password')" tabindex="-1">
                  <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
              </div>

              <div class="form-group floating-label-group password-input-wrapper">
                <input :type="showConfirmPassword ? 'text' : 'password'" v-model="confirmPassword" id="confirm-password"
                  required placeholder=" " @keydown="preventSpaces" @input="removeSpaces('confirmPassword')" />
                <label for="confirm-password">Confirm Password</label>
                <button type="button" class="toggle-password-btn" @click="togglePassword('confirmPassword')"
                  tabindex="-1">
                  <i :class="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
              </div>

              <button type="submit" class="login-btn" :disabled="isLoading">
                <span v-if="!isLoading">RESET PASSWORD</span>
                <span v-else><i class="fas fa-spinner fa-spin"></i> Saving...</span>
              </button>
            </form>

            <p class="signup-text">
              Remembered? <router-link to="/login" class="signup-link">Log in</router-link> here.
            </p>
          </div>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>
  
<script>
import Navbar from '@/components/landing_page/Navbar.vue';
import Footer from '@/components/landing_page/Footer.vue';
import Swal from 'sweetalert2';

export default {
  name: 'ResetPassword',
  components: { Navbar, Footer },
  data() {
    return {
      token: '',
      password: '',
      confirmPassword: '',
      isLoading: false,
      successMessage: '',
      errorMessage: '',
      isVisible: false,
      observer: null,
      showPassword: false,
      showConfirmPassword: false,

    };
  },
  created() {
    const urlParams = new URLSearchParams(window.location.search);
    this.token = urlParams.get('token') || '';
  },
  mounted() {
    this.setupObserver();
  },
  beforeUnmount() {
    if (this.observer) this.observer.disconnect();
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
      }, { threshold: 0.1 });
      this.observer.observe(this.$refs.loginCard);
    },
    togglePassword(field) {
      if (field === 'password') {
        this.showPassword = !this.showPassword;
      } else if (field === 'confirmPassword') {
        this.showConfirmPassword = !this.showConfirmPassword;
      }
    }
    ,
    animationStyle(index) {
      const delay = 0.2;
      return {
        opacity: this.isVisible ? 1 : 0,
        transform: this.isVisible ? 'translateY(0)' : 'translateY(30px)',
        transition: `all 0.6s ease-out ${delay * index}s`
      };
    },
    preventSpaces(event) {
      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
      }
    },

    removeSpaces(field) {
      if (field === 'password') {
        this.password = this.password.replace(/\s/g, '');
      } else if (field === 'confirmPassword') {
        this.confirmPassword = this.confirmPassword.replace(/\s/g, '');
      }
    },
    async handleResetPassword() {
      this.successMessage = '';
      this.errorMessage = '';

      if (!this.token) {
        this.errorMessage = 'Invalid or missing reset token.';
        return;
      }

      if (this.password !== this.confirmPassword) {
        this.errorMessage = 'Passwords do not match.';
        return;
      }

      if (this.password.length < 6) {
        this.errorMessage = 'Password must be at least 6 characters.';
        return;
      }

      this.isLoading = true;

      try {
        const response = await fetch('http://localhost:3000/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: this.token,
            newPassword: this.password
          })
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || 'Failed to reset password');
        }

        await Swal.fire({
          title: 'Success!',
          text: 'Your password has been reset! You can now log in.',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: 'var(--primary)'

        });
        this.$router.push('/login');

      } catch (err) {
        this.errorMessage = err.message;
      } finally {
        this.isLoading = false;
      }
    }
  }
}
</script>
  
<style scoped>
@import "@/assets/css/landing_page/views/reset-password.css";
</style>