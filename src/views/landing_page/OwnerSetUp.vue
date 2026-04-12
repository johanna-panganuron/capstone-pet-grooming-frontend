<template>
    <div>
        <Navbar />
        <div class="setup-outer">
            <div class="setup-card" ref="setupCard">
                <!-- Left Side - Branding -->
                <div class="setup-left" :style="animationStyle(0)">
                    <img src="/logo.png" alt="Mimi's Pet Grooming Logo" class="setup-logo" />
                    <h1 class="setup-welcome-title">System Owner Setup</h1>
                    <p class="setup-welcome-desc">
                        This is a one-time setup to create the system owner account.
                        The owner has full administrative access to manage staff, services, and business operations.
                    </p>
                    <div class="setup-security-note">
                        <i class="fas fa-shield-alt"></i>
                        <span>Secure Setup Process</span>
                    </div>
                </div>

                <!-- Right Side - Setup Form -->
                <div class="setup-right" :style="animationStyle(1)">
                    <div class="setup-form-box">

                        <!-- Owner Already Exists Message -->
                        <div v-if="ownerExists" class="owner-exists-message">
                            <i class="fas fa-check-circle"></i>
                            <h2>Owner Account Already Exists</h2>
                            <p>The system already has an owner account configured.</p>
                            <router-link to="/login" class="back-to-login-btn">
                                Go to Login
                            </router-link>
                        </div>

                        <!-- Setup Form -->
                        <div v-else>
                            <h2 class="setup-title">CREATE OWNER ACCOUNT</h2>

                            <!-- Error Message -->
                            <div v-if="errorMessage" class="setup-error-message">
                                <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
                            </div>

                            <!-- Success Message -->
                            <div v-if="successMessage" class="setup-success-message">
                                <i class="fas fa-check-circle"></i> {{ successMessage }}
                            </div>

                            <form @submit.prevent="handleSetup" v-if="!successMessage">
                                <!-- Setup Key Input -->
                                <div class="form-group floating-label-group">
                                    <input type="password" v-model="form.setupKey" id="setupKey" required autocomplete="off"
                                        placeholder=" " :class="{ 'input-error': setupKeyError }" />
                                    <label for="setupKey">Master Setup Key</label>
                                    <i class="toggle-password fas" :class="setupKeyVisible ? 'fa-eye-slash' : 'fa-eye'"
                                        @click="toggleSetupKeyVisibility" />
                                </div>
                                <p class="field-hint">
                                    <i class="fas fa-info-circle"></i>
                                    Enter the master setup key configured on the server
                                </p>

                                <!-- Name Input -->
                                <div class="form-group floating-label-group">
                                    <input type="text" v-model="form.name" id="name" required autocomplete="off"
                                        placeholder=" " :class="{ 'input-error': nameError }" />
                                    <label for="name">Full Name</label>
                                </div>

                                <!-- Email Input -->
                                <div class="form-group floating-label-group">
                                    <input type="email" v-model="form.email" id="email" required autocomplete="off"
                                        placeholder=" " :class="{ 'input-error': emailError }" />
                                    <label for="email">Email Address</label>
                                </div>

                                <!-- Contact Number Input -->
                                <div class="form-group floating-label-group">
                                    <input type="tel" v-model="form.contact_number" id="contact" placeholder=" "
                                        maxlength="11" @input="validatePhoneNumber" />
                                    <label for="contact">Contact Number (Optional)</label>
                                </div>
                                <p class="field-hint" v-if="form.contact_number">
                                    <i class="fas fa-info-circle"></i>
                                    Format: 09XXXXXXXXX (11 digits)
                                </p>

                                <!-- Password Input -->
                                <div class="form-group floating-label-group">
                                    <input ref="passwordInput" type="password" v-model="form.password" id="password"
                                        required autocomplete="off" placeholder=" "
                                        :class="{ 'input-error': passwordError }" />
                                    <label for="password">Password</label>
                                    <i class="toggle-password fas" :class="passwordVisible ? 'fa-eye-slash' : 'fa-eye'"
                                        @click="togglePasswordVisibility" />
                                </div>

                                <!-- Confirm Password Input -->
                                <div class="form-group floating-label-group">
                                    <input ref="confirmPasswordInput" type="password" v-model="form.confirmPassword"
                                        id="confirmPassword" required autocomplete="off" placeholder=" "
                                        :class="{ 'input-error': confirmPasswordError }" />
                                    <label for="confirmPassword">Confirm Password</label>
                                    <i class="toggle-password fas"
                                        :class="confirmPasswordVisible ? 'fa-eye-slash' : 'fa-eye'"
                                        @click="toggleConfirmPasswordVisibility" />
                                </div>

                                <!-- Submit Button -->
                                <button type="submit" class="setup-btn" :disabled="isLoading">
                                    <span v-if="!isLoading">
                                        <i class="fas fa-user-shield"></i> CREATE OWNER ACCOUNT
                                    </span>
                                    <span v-else>
                                        <i class="fas fa-spinner fa-spin"></i> Creating Account...
                                    </span>
                                </button>
                            </form>

                            <div v-if="successMessage" class="success-actions">
                                <router-link to="/login" class="login-redirect-btn">
                                    Go to Login
                                </router-link>
                            </div>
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
    name: 'OwnerSetup',
    components: {
        Navbar,
        Footer
    },
    data() {
        return {
            form: {
                setupKey: '',
                name: '',
                email: '',
                contact_number: '',
                password: '',
                confirmPassword: ''
            },
            isLoading: false,
            ownerExists: false,
            errorMessage: '',
            successMessage: '',
            setupKeyError: false,
            nameError: false,
            emailError: false,
            passwordError: false,
            confirmPasswordError: false,
            setupKeyVisible: false,
            passwordVisible: false,
            confirmPasswordVisible: false,
            isVisible: false,
            observer: null
        }
    },
    mounted() {
        this.setupObserver();
        this.checkOwnerExists();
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
            this.observer.observe(this.$refs.setupCard);
        },
        animationStyle(delayIndex) {
            const baseDelay = 0.2;
            return {
                opacity: this.isVisible ? 1 : 0,
                transform: this.isVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: `all 0.6s ease-out ${baseDelay * delayIndex}s`
            }
        },
        async checkOwnerExists() {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/setup/owner-exists`);
                this.ownerExists = response.data.exists;
            } catch (error) {
                console.error('Error checking owner existence:', error);
            }
        },
        validatePhoneNumber(event) {
            let value = event.target.value.replace(/\D/g, '');
            if (value.length > 11) {
                value = value.slice(0, 11);
            }
            this.form.contact_number = value;
        },
        toggleSetupKeyVisibility() {
            const input = document.getElementById('setupKey');
            input.type = input.type === "password" ? "text" : "password";
            this.setupKeyVisible = !this.setupKeyVisible;
        },
        togglePasswordVisibility() {
            const input = this.$refs.passwordInput;
            input.type = input.type === "password" ? "text" : "password";
            this.passwordVisible = !this.passwordVisible;
        },
        toggleConfirmPasswordVisibility() {
            const input = this.$refs.confirmPasswordInput;
            input.type = input.type === "password" ? "text" : "password";
            this.confirmPasswordVisible = !this.confirmPasswordVisible;
        },
        resetErrors() {
            this.errorMessage = '';
            this.setupKeyError = false;
            this.nameError = false;
            this.emailError = false;
            this.passwordError = false;
            this.confirmPasswordError = false;
        },
        validateForm() {
            this.resetErrors();
            let isValid = true;

            // Validate setup key
            if (!this.form.setupKey.trim()) {
                this.errorMessage = 'Master setup key is required';
                this.setupKeyError = true;
                isValid = false;
            }

            // Validate name
            if (!this.form.name.trim()) {
                this.errorMessage = 'Full name is required';
                this.nameError = true;
                isValid = false;
            }

            // Validate email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!this.form.email.trim()) {
                this.errorMessage = 'Email address is required';
                this.emailError = true;
                isValid = false;
            } else if (!emailRegex.test(this.form.email)) {
                this.errorMessage = 'Please enter a valid email address';
                this.emailError = true;
                isValid = false;
            }

            // Validate contact number if provided
            if (this.form.contact_number && this.form.contact_number.length !== 11) {
                this.errorMessage = 'Contact number must be 11 digits';
                isValid = false;
            }

            // Validate password
            if (!this.form.password) {
                this.errorMessage = 'Password is required';
                this.passwordError = true;
                isValid = false;
            } else if (this.form.password.length < 8) {
                this.errorMessage = 'Password must be at least 8 characters';
                this.passwordError = true;
                isValid = false;
            }

            // Validate confirm password
            if (this.form.password !== this.form.confirmPassword) {
                this.errorMessage = 'Passwords do not match';
                this.passwordError = true;
                this.confirmPasswordError = true;
                isValid = false;
            }

            return isValid;
        },
        async handleSetup() {
            if (!this.validateForm()) {
                return;
            }

            this.isLoading = true;
            this.resetErrors();

            try {
                const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/setup/create-owner`, {
                    setupKey: this.form.setupKey,
                    name: this.form.name,
                    email: this.form.email,
                    contact_number: this.form.contact_number,
                    password: this.form.password
                });

                if (response.data.success) {
                    this.successMessage = 'Owner account created successfully! Redirecting to login...';

                    // Clear form
                    this.form = {
                        setupKey: '',
                        name: '',
                        email: '',
                        contact_number: '',
                        password: '',
                        confirmPassword: ''
                    };

                    // Redirect after 3 seconds
                    setTimeout(() => {
                        this.$router.push('/login');
                    }, 3000);
                }
            } catch (error) {
                console.error('Setup error:', error);
                const errorMsg = error.response?.data?.message || 'Failed to create owner account';

                // Handle specific errors
                if (errorMsg.includes('Invalid setup key')) {
                    this.setupKeyError = true;
                    this.errorMessage = 'Invalid setup key. Access denied.';
                } else if (errorMsg.includes('already exists')) {
                    this.errorMessage = errorMsg;
                    this.ownerExists = true;
                } else if (errorMsg.includes('Email already registered')) {
                    this.emailError = true;
                    this.errorMessage = 'This email is already registered in the system';
                } else {
                    this.errorMessage = errorMsg;
                }
            } finally {
                this.isLoading = false;
            }
        }
    }
}
</script>
  
<style scoped>
@import "@/assets/css/landing_page/views/owner-set-up.css";
</style>