<template>
  <div>
    <Navbar />
    <div class="login-outer">
      <div class="login-card" ref="loginCard">
        <div class="login-left" :style="animationStyle(0)">
          <img src="/logo.png" alt="Mimi's Pet Grooming Logo" class="login-logo" />
          <h1 class="welcome-title">
            <i class="fa-solid fa-hand-wave"></i> Join Mimi's Pet Grooming!
          </h1>
          <p class="welcome-desc">
            Create an account to manage your pet's grooming appointments, track visit history,
            and stay updated with exclusive offers! ✨
          </p>
          <div class="social-links-bottom">
            <span>Follow us on</span>
            <a href="#" class="social-icon"><i class="fab fa-facebook-f"></i></a>
            <a href="#" class="social-icon"><i class="fab fa-instagram"></i></a>
            <a href="#" class="social-icon"><i class="fab fa-tiktok"></i></a>
          </div>
        </div>

        <div class="login-right" :style="animationStyle(1)">
          <button v-if="showEmailForm && (currentStep === 1)" class="back-btn" @click="showEmailForm = false">
            <i class="fa-solid fa-angle-left"></i> Back
          </button>
          <button v-if="showEmailForm && (currentStep === 2)" class="back-btn" @click="currentStep = 1">
            <i class="fa-solid fa-angle-left"></i> Back
          </button>

          <!-- ⬇️⬇️ WRAPPED in TRANSITION ⬇️⬇️ -->
          <transition name="step-fade" mode="out-in">

            <div class="login-form-box" :key="showEmailForm ? currentStep : 0">

              <div v-if="showEmailForm" class="step-indicator">
                <div :class="['step-circle', currentStep >= 1 ? 'active' : '']">1</div>
                <div :class="['step-line', currentStep >= 2 ? 'active' : '']"></div>

                <div :class="['step-circle', currentStep >= 2 ? 'active' : '']">2</div>
              </div>

              <!-- STEP 0: Choose signup method -->
              <template v-if="!showEmailForm">
                <h2 class="lets-get-started">🐱 Let's Get Started 🐶</h2>
                <div class="signup-button-group">
                  <button class="login-btn" @click="showEmailSignup">
                    Sign up with Email
                  </button>

                  <div class="or-text">
                    <span>OR</span>
                  </div>
                  <button class="google-signin-btn" @click="handleGoogleSignup" :disabled="googleLoading">
                    <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo"
                      class="google-icon" />
                    <span v-if="!googleLoading">Continue with Google</span>
                    <span v-else><i class="fas fa-spinner fa-spin"></i> Signing up...</span>
                  </button>
                  <br>
                  <p class="signup-text">
                    Already have an account?
                    <router-link to="/login" class="signup-link">Login</router-link> here.
                  </p>

                </div>
              </template>

              <!-- STEP 1: Create account -->
              <template v-else-if="currentStep === 1">
                <h2 class="login-title">Create an Account</h2>
                <p v-if="errorMessage" class="login-error-message">
                  <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
                </p>
                <form @submit.prevent="handleStep">
                  <!-- Full Name Field -->
                  <div class="form-group floating-label-group">
                    <input type="text" v-model="form.fullName" id="fullName" required autocomplete="off" placeholder=" "
                      :class="{ 'input-error': fullNameErrorMessage }" />
                    <label for="fullName">Name</label>
                    <p v-if="fullNameErrorMessage" class="field-error-message">
                      <i class="fa-solid fa-circle-exclamation"></i> {{ fullNameErrorMessage }}
                    </p>
                  </div>

                  <!-- Phone Number Field -->
                  <div class="form-group floating-label-group">
                    <input type="tel" v-model="form.contactNo" id="contactNo" required autocomplete="off" placeholder=" "
                      :class="{ 'input-error': contactNoErrorMessage }" @input="sanitizeContactNo" />
                    <label for="contactNo">Phone Number</label>
                    <p v-if="contactNoErrorMessage" class="field-error-message">
                      <i class="fa-solid fa-circle-exclamation"></i> {{ contactNoErrorMessage }}
                    </p>
                  </div>

                  <!-- Email Field -->
                  <div class="form-group floating-label-group">
                    <input type="email" v-model="form.email" id="email" required autocomplete="off" placeholder=" "
                      :class="{ 'input-error': emailErrorMessage }" />
                    <label for="email">Email</label>
                    <p v-if="emailErrorMessage" class="field-error-message">
                      <i class="fa-solid fa-circle-exclamation"></i> {{ emailErrorMessage }}
                    </p>
                  </div>

                  <!-- Password Field -->
                  <div class="form-group floating-label-group">
                    <div class="input-with-icon">
                      <input ref="passwordInput" :type="passwordVisible ? 'text' : 'password'" v-model="form.password"
                        id="password" required autocomplete="off" placeholder=" "
                        :class="{ 'input-error': passwordErrorMessage }" />
                      <label for="password">Password</label>
                      <i class="toggle-password fas" :class="passwordVisible ? 'fa-eye-slash' : 'fa-eye'"
                        @click="togglePasswordVisibility" />
                    </div>
                    <p v-if="passwordErrorMessage" class="field-error-message">
                      <i class="fa-solid fa-circle-exclamation"></i> {{ passwordErrorMessage }}
                    </p>
                  </div>

                  <!-- Terms Checkbox -->
                  <div class="form-group checkbox-group">
                    <label class="remember-me">
                      <input type="checkbox" v-model="form.agreeToTerms" required />
                      I agree to the
                      <a href="#" @click.prevent="showPrivacy = true" class="terms-link">Privacy Policy</a>
                      and
                      <a href="#" @click.prevent="showTerms = true" class="terms-link">Terms of Service</a>
                    </label>
                    <p v-if="errorMessage" class="field-error-message">
                      <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
                    </p>
                  </div>

                  <button type="submit" class="login-btn" :disabled="isLoading">
                    <span v-if="!isLoading" class="button-label-with-icon">
                      Proceed to Email Verification
                      <i class="fa-solid fa-chevron-right"></i>
                    </span>

                    <span v-else><i class="fas fa-spinner fa-spin"></i> Processing...</span>
                  </button>
                </form>
                <p class="signup-text">
                  Already have an account?
                  <router-link to="/login" class="signup-link">Login</router-link> here.
                </p>
              </template>

              <!-- STEP 2: Verify Email -->
              <template v-else-if="currentStep === 2">

                <div class="verify-header">
                  <i class="fa-solid fa-envelope-circle-check"></i>
                  <h2 class="login-title">Verify Your Email</h2>
                </div>

                <p v-if="errorMessage" class="login-error-message">
                  <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
                </p>
                <p class="signup-text">
                  We emailed you a six-digit code to <strong>{{ form.email }}</strong>.<br>
                  Enter it below to confirm your email address.
                </p>

                <form @submit.prevent="handleStep">
                  <div class="verification-inputs">
  <input 
    v-for="(digit, index) in 6" 
    :key="index" 
    :ref="`code${index}`"
    type="text" 
    inputmode="numeric" 
    pattern="[0-9]*"
    maxlength="1" 
    v-model="verificationDigits[index]" 
    @input="moveToNext(index, $event)"
    @keydown="handleKeyDown(index, $event)"
    required 
  />
</div>

                  <button type="submit" class="login-btn" :disabled="isLoading">
                    <span v-if="!isLoading">VERIFY</span>
                    <span v-else><i class="fas fa-spinner fa-spin"></i> Verifying...</span>
                  </button>
                </form>

                <div class="resend-section">
                  <p v-if="resendDisabled" class="countdown-text">
                    You can resend the code in {{ minutesLeft }}:{{ secondsLeft.toString().padStart(2, '0') }}
                  </p>
                  <p v-else>
                    Didn’t receive the code?
                    <button class="resend-btn" @click="resendCode">Resend Code</button>
                  </p>

                </div>
              </template>

            </div>
          </transition>
        </div>
      </div>
    </div>


    <!-- Policy Modals here -->
    <PolicyModal :visible="showPrivacy" title="Privacy Policy" @close="showPrivacy = false">
      <p>At Mimi's Pet Grooming, we value your privacy and are committed to protecting your personal information.</p>
      <p><strong>What We Collect:</strong> We may collect your name, contact number, email address, and your pet’s
        information to schedule appointments and provide our services.</p>
      <p><strong>How We Use It:</strong> Your data is used to manage bookings, send appointment reminders, communicate
        promotions, and improve our services. We do not sell or share your personal information with third parties except
        as necessary to provide our service or as required by law.</p>
      <p><strong>Data Security:</strong> We implement industry-standard security measures to keep your data safe. However,
        no system is 100% secure, so please use strong passwords and protect your account credentials.</p>
      <p><strong>Your Rights:</strong> You may request to view, update, or delete your information at any time by
        contacting us.</p>
      <p>If you have any questions about this Privacy Policy, please contact us at mimispetcorner@gmail.com or visit our
        shop.</p>
    </PolicyModal>

    <PolicyModal :visible="showTerms" title="Terms of Service" @close="showTerms = false">
      <p>Welcome to Mimi's Pet Grooming! By creating an account and using our services, you agree to these Terms of
        Service.</p>
      <p><strong>Services:</strong> We offer pet grooming appointments, reminders, and promotions through our online
        platform.</p>
      <p><strong>Account Responsibility:</strong> You agree to provide accurate information and keep your login
        credentials secure. You are responsible for all activity on your account.</p>
      <p><strong>Appointments:</strong> Please arrive on time for appointments. Cancellations or changes should be made at
        least 24 hours in advance when possible.</p>
      <p><strong>Payment:</strong> Prices for grooming services will be provided at booking. Payment is due upon
        completion of services.</p>
      <p><strong>Liability:</strong> While we take utmost care with every pet, Mimi's Pet Grooming is not responsible for
        pre-existing health conditions or injuries unrelated to our services.</p>
      <p><strong>Changes to Terms:</strong> We may update these Terms at any time. Continued use of the platform indicates
        acceptance of the new Terms.</p>
      <p>If you have any questions about these Terms, please contact us at mimispetcorner@gmail.com or visit our shop.</p>
    </PolicyModal>

    <Footer />
  </div>
</template>
<script>
import axios from 'axios';
import Navbar from '@/components/landing_page/Navbar.vue';
import Footer from '@/components/landing_page/Footer.vue';
import PolicyModal from '@/components/landing_page/PolicyModal.vue';
import Toastify from 'toastify-js';
import "toastify-js/src/toastify.css";

export default {
  name: 'SignupPage',
  components: { Navbar, Footer, PolicyModal },
  data() {
    return {
      form: {
        fullName: '',
        contactNo: '',
        email: '',
        password: '',
        agreeToTerms: false
      },
      isLoading: false,
      currentStep: 1,
      verificationCode: '',
      errorMessage: '',
      fullNameErrorMessage: '',
      contactNoErrorMessage: '',
      emailErrorMessage: '',
      passwordErrorMessage: '',
      passwordVisible: false,
      isVisible: false,
      observer: null,
      showPrivacy: false,
      showTerms: false,
      showEmailForm: false,
      verificationDigits: ['', '', '', '', '', ''],
      resendDisabled: true,
      minutesLeft: 5,
      secondsLeft: 0,
      timerInterval: null,
      googleLoading: false,
      isNewGoogleUser: false
    };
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
      };
    },
    togglePasswordVisibility() {
      const input = this.$refs.passwordInput;
      input.type = input.type === 'password' ? 'text' : 'password';
      this.passwordVisible = !this.passwordVisible;
    },
    sanitizeContactNo() {
      this.form.contactNo = this.form.contactNo.replace(/\D/g, '').slice(0, 11);
    },
    showEmailSignup() {
      this.showEmailForm = true;
    },
    validateForm() {
      let isValid = true;
      // Reset all error messages
      this.fullNameErrorMessage = '';
      this.contactNoErrorMessage = '';
      this.emailErrorMessage = '';
      this.passwordErrorMessage = '';
      this.errorMessage = '';

      // Validate each field individually
      if (!this.form.fullName.trim()) {
        this.fullNameErrorMessage = 'Full Name is required';
        isValid = false;
      }

      if (!this.form.contactNo.trim()) {
        this.contactNoErrorMessage = 'Phone number is required';
        isValid = false;
      } else if (!/^09\d{9}$/.test(this.form.contactNo.trim())) {
        this.contactNoErrorMessage = 'Number must be 11 digits starting with 09';
        isValid = false;
      }

      if (!this.form.email.trim()) {
        this.emailErrorMessage = 'Email is required';
        isValid = false;
      } else if (!/^\S+@\S+\.\S+$/.test(this.form.email.trim())) {
        this.emailErrorMessage = 'Please enter a valid email address';
        isValid = false;
      }

      if (!this.form.password) {
        this.passwordErrorMessage = 'Password is required';
        isValid = false;
      } else if (this.form.password.length < 6) {
        this.passwordErrorMessage = 'Password must be at least 6 characters';
        isValid = false;
      }

      if (!this.form.agreeToTerms) {
        this.errorMessage = 'You must agree to the terms and conditions';
        isValid = false;
      }

      return isValid;
    },
    async handleGoogleSignup() {
      if (window.google) {
        await this.initializeGoogleAuth();
      } else {
        await this.loadGoogleScript();
        await this.initializeGoogleAuth();
      }
    },

    loadGoogleScript() {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        document.head.appendChild(script);
      });
    },

    async initializeGoogleAuth() {
      console.log('=== FRONTEND GOOGLE AUTH DEBUG START ===');
      console.log('Environment check:', {
        hasGoogleClientId: !!import.meta.env.VITE_GOOGLE_CLIENT_ID,
        hasApiBaseUrl: !!import.meta.env.VITE_API_BASE_URL,
        googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID?.substring(0, 10) + '...',
        apiBaseUrl: import.meta.env.VITE_API_BASE_URL
      });

      this.googleLoading = true;
      try {
        console.log('🔧 Initializing Google OAuth client...');
        const client = google.accounts.oauth2.initTokenClient({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          scope: 'profile email',
          callback: async (response) => {
            console.log('📨 Google OAuth callback triggered');
            console.log('Google response:', {
              hasAccessToken: !!response.access_token,
              tokenLength: response.access_token?.length,
              error: response.error
            });

            if (response.error) {
              console.log('❌ Google OAuth error:', response.error);
              this.errorMessage = `Google OAuth error: ${response.error}`;
              this.googleLoading = false;
              return;
            }

            try {
              console.log('📡 Sending request to backend...');
              const backendUrl = `${import.meta.env.VITE_API_BASE_URL}/auth/google`;
              console.log('Backend URL:', backendUrl);

              const requestData = {
                access_token: response.access_token,
                is_signup: true
              };
              console.log('Request data:', {
                hasAccessToken: !!requestData.access_token,
                tokenLength: requestData.access_token?.length,
                isSignup: requestData.is_signup
              });

              const res = await axios.post(backendUrl, requestData);

              console.log('✅ Backend response received:', {
                status: res.status,
                success: res.data.success,
                hasToken: !!res.data.token,
                hasUser: !!res.data.user,
                userId: res.data.user?.id,
                userEmail: res.data.user?.email
              });

              // Check if request was successful
              if (!res.data.success) {
                console.log('❌ Backend returned success: false');
                throw new Error(res.data.message || 'Authentication failed');
              }

              console.log('💾 Storing auth data in localStorage...');
              localStorage.setItem('authToken', res.data.token);
              localStorage.setItem('user', JSON.stringify(res.data.user));

              // Set axios default header
              axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
              console.log('✅ Auth data stored and axios header set');

              // Show success message
              Toastify({
                text: "Google signup successful! Redirecting...",
                duration: 2000,
                close: true,
                gravity: "top",
                position: "right",
                backgroundColor: "#4CAF50",
              }).showToast();

              // Wait a moment for toast to show
              setTimeout(() => {
                // Determine redirect path
                let redirectPath;

                if (res.data.user.requires_profile_completion) {
                  redirectPath = '/complete-profile';
                } else {
                  redirectPath = this.getRouteForRole(res.data.user.role);
                }

                console.log('🔄 Redirecting to:', redirectPath);

                // Try Vue Router first, then fallback to hard redirect
                this.$router.push(redirectPath).catch(error => {
                  console.warn('Vue Router failed, using window.location:', error);
                  window.location.href = redirectPath;
                });
              }, 1000);

            } catch (error) {
              console.log('❌ Error in backend communication:');
              console.log('Error object:', error);
              console.log('Error message:', error.message);

              if (error.response) {
                console.log('❌ Backend error response:', {
                  status: error.response.status,
                  statusText: error.response.statusText,
                  data: error.response.data
                });
              } else if (error.request) {
                console.log('❌ Network error - no response received:', error.request);
              }

              let errorMsg = 'Google signup failed. Please try again.';

              if (error.response?.data?.message) {
                errorMsg = error.response.data.message;
              } else if (error.message) {
                errorMsg = error.message;
              }

              console.log('📝 Setting error message:', errorMsg);
              this.errorMessage = errorMsg;

              Toastify({
                text: errorMsg,
                duration: 4000,
                close: true,
                gravity: "top",
                position: "right",
                backgroundColor: "#f44336",
              }).showToast();
            } finally {
              this.googleLoading = false;
              console.log('🏁 Google loading set to false');
            }
          },
          error_callback: (error) => {
            console.log('❌ Google OAuth error callback:', error);
            this.errorMessage = 'Google authentication was cancelled or failed';
            this.googleLoading = false;

            Toastify({
              text: "Google authentication was cancelled",
              duration: 3000,
              close: true,
              gravity: "top",
              position: "right",
              backgroundColor: "#ff9800",
            }).showToast();
          }
        });

        console.log('🚀 Requesting access token...');
        client.requestAccessToken();

      } catch (error) {
        console.log('❌ Error in initializeGoogleAuth:', error);
        this.errorMessage = 'Failed to initialize Google signup';
        this.googleLoading = false;

        Toastify({
          text: "Failed to initialize Google signup",
          duration: 3000,
          close: true,
          gravity: "top",
          position: "right",
          backgroundColor: "#f44336",
        }).showToast();
      }
      console.log('=== FRONTEND GOOGLE AUTH DEBUG END ===');
    },

    async handleAuthSuccess(token, user) {
      try {
        // 1. Store auth data
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // 2. Check if user needs to complete profile
        const requiresCompletion = localStorage.getItem('is_new_google_user') === 'true';
        console.log('Requires profile completion:', requiresCompletion);

        // 3. Determine redirect path
        const redirectPath = requiresCompletion
          ? '/complete-profile'
          : this.getRouteForRole(user.role);

        console.log('Redirecting to:', redirectPath);

        // 4. Use hard redirect to ensure clean state
        window.location.href = redirectPath;

      } catch (error) {
        console.error('Auth success handling failed:', error);
        // Fallback to home if something goes wrong
        window.location.href = '/';
      }
    },

    async handleSignupSuccess(token, user) {
      try {
        // 1. Store auth data
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // 2. Wait for Vue to update state
        await this.$nextTick();

        // 3. Determine redirect path
        let redirectPath = '/';
        if (this.isNewGoogleUser || !user.contact_number) {
          console.log('Redirecting new user to complete profile');
          redirectPath = '/complete-profile';
        } else {
          console.log('Redirecting existing user to dashboard');
          redirectPath = this.getRouteForRole(user.role);
        }

        // 4. Attempt navigation
        const navigationResult = await this.$router.push(redirectPath);

        // 5. Fallback if navigation fails
        if (navigationResult?.name === 'Error') {
          throw new Error('Navigation failed');
        }

      } catch (error) {
        console.error('Router push failed, using hard redirect:', error);
        // Fallback to hard redirect
        window.location.href = this.isNewGoogleUser
          ? '/complete-profile'
          : this.getRouteForRole(JSON.parse(localStorage.getItem('user')).role);
      }
    },

    getRouteForRole(role) {
      const routes = {
        'pet_owner': '/pet-owner/home',
        'staff': '/staff/home',
        'owner': '/owner/home'
      };
      return routes[role] || '/';
    },

    startResendTimer() {
      this.resendDisabled = true;
      this.minutesLeft = 5;
      this.secondsLeft = 0;
      this.timerInterval = setInterval(() => {
        if (this.secondsLeft === 0) {
          if (this.minutesLeft === 0) {
            clearInterval(this.timerInterval);
            this.resendDisabled = false;
          } else {
            this.minutesLeft--;
            this.secondsLeft = 59;
          }
        } else {
          this.secondsLeft--;
        }
      }, 1000);
    },

    resendCode() {
      this.isLoading = true;
      axios.post('http://localhost:3000/api/auth/send-verification', {
        email: this.form.email
      })
        .then(() => {
          this.startResendTimer();
          Toastify({
            text: "Verification code resent to your email.",
            duration: 3000,
            close: true,
            gravity: "top",
            position: "right",
            backgroundColor: "#4CAF50",
          }).showToast();
        })
        .catch(() => {
          this.errorMessage = "Failed to resend verification email. Please try again.";
        })
        .finally(() => {
          this.isLoading = false;
        });
    },

    moveToNext(index, event) {
  // Only allow digits
  this.verificationDigits[index] = this.verificationDigits[index].replace(/\D/g, '');

  // Auto-advance to next input when digit is entered
  if (this.verificationDigits[index] && index < 5) {
    const nextInput = this.$refs[`code${index + 1}`];
    if (nextInput && nextInput[0]) {
      nextInput[0].focus();
    }
  }
},

handleKeyDown(index, event) {
  // Handle backspace to go to previous input
  if (event.key === 'Backspace' && !this.verificationDigits[index] && index > 0) {
    const prevInput = this.$refs[`code${index - 1}`];
    if (prevInput && prevInput[0]) {
      prevInput[0].focus();
    }
  }
},


    async handleStep() {
      if (this.currentStep === 1) {
        if (!this.validateForm()) return;
        this.isLoading = true;

        try {
          await axios.post('http://localhost:3000/api/auth/send-verification', {
            email: this.form.email
          });
          this.currentStep = 2;
          this.startResendTimer();
          Toastify({
            text: "Verification code sent to your email.",
            duration: 3000,
            close: true,
            gravity: "top",
            position: "right",
            backgroundColor: "#4CAF50",
          }).showToast();
        } catch (error) {
          if (error.response && error.response.data.message === 'Email already registered') {
            this.emailErrorMessage = "This email is already registered";
          } else {
            this.emailErrorMessage = "Failed to send verification email. Please try again.";
          }
        } finally {
          this.isLoading = false;
        }

      } else if (this.currentStep === 2) {
        this.verificationCode = this.verificationDigits.join('').trim();
        if (!this.verificationCode || this.verificationCode.length < 6) {

          this.errorMessage = "Verification code is required.";
          return;
        }
        this.isLoading = true;

        try {
          await axios.post('http://localhost:3000/api/auth/signup', {
            name: this.form.fullName,
            phone: this.form.contactNo,
            email: this.form.email,
            password: this.form.password,
            code: this.verificationCode
          });
          Toastify({
            text: "Registration successful! Redirecting to login...",
            duration: 3000,
            close: true,
            gravity: "top",
            position: "right",
            backgroundColor: "#4CAF50",
          }).showToast();
          setTimeout(() => {
            this.$router.push('/login');
          }, 3000);
        } catch (error) {
          this.errorMessage = "Invalid verification code or registration failed.";
        } finally {
          this.isLoading = false;
        }
      }
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/landing_page/signup.css";
</style>