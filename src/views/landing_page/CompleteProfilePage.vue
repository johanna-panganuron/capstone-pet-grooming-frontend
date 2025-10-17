<template>
  <div>
    <Navbar />
    <div class="login-outer">
      <div class="login-card" ref="loginCard">
        <div class="login-left" :style="animationStyle(0)">
          <img src="/complete-profile.png" alt="Complete Profile" class="login-logo" />
        </div>

        <div class="login-right" :style="animationStyle(1)">
          <div class="login-form-box">
            <h2 class="login-title">COMPLETE YOUR PROFILE</h2>
            <p class="welcome-desc" style="text-align: center; margin-bottom: 1rem;">
              Please enter your contact number to continue.
            </p>

            <p v-if="errorMessage" class="login-error-message">
              <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
            </p>

            <form @submit.prevent="handleSubmit">
              <div class="form-group floating-label-group">
                <input 
                  type="text" 
                  v-model="form.contact_number" 
                  maxlength="11" 
                  @input="formatContactNumber" 
                  required
                  autocomplete="off" 
                  placeholder=" " 
                  id="contact-number"
                />
                <label for="contact-number">Contact Number</label>
              </div>

              <button type="submit" class="login-btn" :disabled="isLoading">
                <span v-if="!isLoading">SAVE AND CONTINUE</span>
                <span v-else><i class="fas fa-spinner fa-spin"></i> Saving...</span>
              </button>
            </form>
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
import axios from 'axios';

export default {
  name: 'CompleteProfilePage',
  components: { Navbar, Footer },
  data() {
    return {
      user: null, // This should be populated by checkUser
      form: {
        contact_number: ''
      },
      isLoading: false,
      errorMessage: '',
      isVisible: false,
      observer: null,
    };
  },
  mounted() {
    this.setupObserver();
    this.checkUser();
  },
  beforeUnmount() {
    if (this.observer) this.observer.disconnect();
  },
  methods: {
    setupObserver() { /* ... unchanged ... */ },
    animationStyle(index) { /* ... unchanged ... */ },
    formatContactNumber() { /* ... unchanged ... */ },

    // ⭐ MODIFIED: Check user and redirect dynamically ⭐
    async checkUser() {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/auth/me`, { withCredentials: true }); // Use VITE_API_BASE_URL
        this.user = res.data.user;

        if (!this.user) {
          this.$router.push('/login');
        } else if (this.user.contact_number && this.user.contact_number.trim() !== '') {
          // If contact number exists, redirect based on role
          this.redirectToDashboard(this.user.role); // ⭐ Call the new redirect helper ⭐
        }
        // If contact_number is empty, the user stays on this page to complete it.
      } catch (error) {
        console.error('Error fetching user data for profile completion:', error);
        // Clear auth data and redirect to login if session is invalid
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
        delete axios.defaults.headers.common['Authorization'];
        this.$router.push('/login');
      }
    },

    // ⭐ NEW HELPER METHOD: For consistent role-based redirection ⭐
    redirectToDashboard(role) {
      const redirects = {
        'pet_owner': '/pet-owner/home',
        'staff': '/staff/home',
        'owner': '/owner/home'
      };
      const path = redirects[role] || '/'; // Default to home if role not mapped
      console.log('Redirecting from CompleteProfilePage to:', path, 'for role:', role);
      this.$router.push(path);
    },

    // ⭐ MODIFIED: Handle submission and redirect dynamically ⭐
    async handleSubmit() {
      this.isLoading = true;
      this.errorMessage = '';

      const contact = this.form.contact_number;

      const isValid = /^09\d{9}$/.test(contact);
      if (!isValid) {
        this.errorMessage = 'The number must start with 09 and be exactly 11 digits.';
        this.isLoading = false;
        return;
      }

      try {
        // Ensure user object is loaded before making the request
        if (!this.user || !this.user.id) {
          console.error('User data not available for contact number update.');
          this.errorMessage = 'User data missing. Please try logging in again.';
          this.isLoading = false;
          return;
        }

        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/users/${this.user.id}/contact-number`, // Use VITE_API_BASE_URL
          { contact_number: contact },
          { withCredentials: true }
        );

        // Update user data in localStorage after successful update
        const updatedUser = { ...this.user, contact_number: contact };
        localStorage.setItem('user', JSON.stringify(updatedUser)); // Update stored user
        this.user = updatedUser; // Update component's user data

        // After successful save, redirect based on the updated user's role
        this.redirectToDashboard(this.user.role); // ⭐ Call the new redirect helper ⭐

      } catch (error) {
        console.error('Error saving contact number:', error);
        this.errorMessage = error.response?.data?.message || 'Failed to save contact number. Please try again.';
      } finally {
        this.isLoading = false;
      }
    }
  }
}
</script>

<style scoped>
/* All the CSS from ResetPassword.vue copied exactly */
.login-outer {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #faf9f7;
}

.login-card {
  display: flex;
  width: 1100px;
  max-width: 98vw;
  min-height: 500px;
  background: #fff;
  box-shadow: 0 4px 32px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.login-left {
  background: var(--light);
  color: #fff;
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem 2rem 2rem;
  min-width: 320px;
  max-width: 1100px;
}

.login-logo {
  width: 320px;
}

.welcome-title {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  margin-top: 0;
  text-align: center;
}

.welcome-desc {
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 2rem;
  color: #7f8c8d;
}

.social-links-bottom {
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  font-size: 0.9rem;
  justify-content: center;
}

.social-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: yellow;
  border-radius: 50%;
  text-decoration: none;
  transition: all 0.3s ease;
}

.social-icon:hover {
  background: white;
  transform: translateY(-5px);
}

.login-right {
  background: #fff;
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 320px;
  max-width: 700px;
  height: 100%;
  padding: 2rem;
  box-sizing: border-box;
}

.login-form-box {
  width: 100%;
  max-width: 420px;
  padding: 0 1rem;
  display: flex;
  flex-direction: column;
  margin: 0 auto;
}

.login-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--primary);
  margin-top: 90px;
  margin-bottom: 1.2rem;
  text-align: center;
}

.login-error-message {
  color: red;
  font-size: 0.85rem;
  text-align: center;
  margin-bottom: 1rem;
}

.floating-label-group {
  position: relative;
  margin-bottom: 1rem;
}

.floating-label-group input {
  width: 100%;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 12px;
  background: white;
  box-sizing: border-box;
}

.floating-label-group label {
  position: absolute;
  left: 15px;
  top: 15px;
  color: #999;
  font-size: smaller;
  pointer-events: none;
  transition: all 0.3s ease;
}

.floating-label-group input:focus {
  border-color: var(--primary);
  outline: none;
}

.floating-label-group input:focus+label,
.floating-label-group input:not(:placeholder-shown)+label {
  top: -10px;
  left: 10px;
  font-size: 12px;
  color: var(--primary);
  background: white;
  padding: 0 5px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background-color: var(--primary);
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 1.5rem;
  transition: background 0.3s;
}

.login-btn:hover {
  background-color: #7a4484;
}

.login-btn:disabled {
  background-color: var(--primary);
  cursor: not-allowed;
}

/* RESPONSIVE */
@media (max-width: 900px) {
  .login-outer {
    height: auto;
    min-height: 100vh;
    padding: 20px 0;
  }

  .login-card {
    flex-direction: column;
    min-height: auto;
  }

  .login-left,
  .login-right {
    max-width: 100vw;
    min-width: unset;
    border-radius: 0;
    box-shadow: none;
    height: auto;
    padding: 2rem 1.5rem;
    flex: 1 1 auto;
  }

  .login-left {
    padding: 2rem 1rem;
    justify-content: flex-start;
    min-height: 300px;
    overflow: visible;
  }

  .login-right {
    padding-top: 1.5rem;
    padding-bottom: 2rem;
  }

  .login-form-box {
    max-width: 100%;
    padding: 0;
    margin-top: 0;
  }

  .login-title {
    margin-top: 0;
    margin-bottom: 1.5rem;
    font-size: 1.5rem;
  }

  .login-logo {
    width: 200px;
    margin-top: 2rem;
  }

  .welcome-title {
    font-size: 1rem;
    margin-bottom: 0.8rem;
  }

  .welcome-desc {
    font-size: 0.8rem;
    margin-bottom: 1.5rem;
  }

  .floating-label-group input {
    padding: 14px 16px;
    font-size: 0.9rem;
  }

  .floating-label-group label {
    font-size: 0.8rem;
    top: 14px;
    left: 16px;
  }

  .floating-label-group input:focus+label,
  .floating-label-group input:not(:placeholder-shown)+label {
    top: -10px;
    font-size: 0.75rem;
    left: 12px;
  }

  .login-btn {
    padding: 14px;
    font-size: 1rem;
    margin-bottom: 1.5rem;
  }

  .signup-text {
    font-size: 0.8rem;
  }

  .social-links-bottom {
    margin-top: 1.5rem;
  }
}

@media (max-width: 480px) {
  .login-left,
  .login-right {
    padding: 1.5rem 1rem;
  }

  .login-title {
    font-size: 1.3rem;
    margin-bottom: 1.2rem;
  }

  .floating-label-group input {
    padding: 12px 14px;
  }

  .login-btn {
    padding: 12px;
    font-size: 0.9rem;
  }
}
</style>