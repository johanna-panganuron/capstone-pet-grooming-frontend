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

    //  MODIFIED: Check user and redirect dynamically 
    async checkUser() {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/auth/me`, { withCredentials: true }); // Use VITE_API_BASE_URL
        this.user = res.data.user;

        if (!this.user) {
          this.$router.push('/login');
        } else if (this.user.contact_number && this.user.contact_number.trim() !== '') {
          // If contact number exists, redirect based on role
          this.redirectToDashboard(this.user.role); //  Call the new redirect helper 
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

    //  NEW HELPER METHOD: For consistent role-based redirection 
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

    //  MODIFIED: Handle submission and redirect dynamically 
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
        this.redirectToDashboard(this.user.role); //  Call the new redirect helper 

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
@import "@/assets/css/landing_page/views/complete-profile-number.css";
</style>