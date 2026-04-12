<template>
    <div>
        <Navbar />
        <div class="login-outer">
            <div class="login-card" ref="loginCard">
                <!-- Left Side -->
                <div class="login-left" :style="animationStyle(0)">
                    <img src="/forgot-password.png" alt="Forgot Password" class="login-logo" />
                </div>

                <!-- Right Side -->
                <div class="login-right" :style="animationStyle(1)">
                    <div class="login-form-box">
                        <h2 class="login-title">RESET PASSWORD</h2>
                        <p class="welcome-desc" style="text-align: center; margin-bottom: 1rem;">
                            Enter your email to receive a reset link.
                        </p>

                        <p v-if="successMessage" class="success-message">
                            <i class="fa-solid fa-circle-check"></i> {{ successMessage }}
                        </p>

                        <p v-if="errorMessage" class="login-error-message">
                            <i class="fa-solid fa-circle-exclamation"></i> {{ errorMessage }}
                        </p>

                        <form @submit.prevent="handleReset">
                            <div class="form-group floating-label-group">
                                <input type="email" v-model="email" id="reset-email" required placeholder=" " />
                                <label for="reset-email">Email</label>
                            </div>

                            <button type="submit" class="login-btn" :disabled="isLoading">
                                <span v-if="!isLoading">SEND RESET LINK</span>
                                <span v-else><i class="fas fa-spinner fa-spin"></i> Sending...</span>
                            </button>
                        </form>

                        <p class="signup-text">
                            Remembered your password?
                            <router-link to="/login" class="signup-link">Log in</router-link> here.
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

export default {
    name: 'ForgotPassword',
    components: { Navbar, Footer },
    data() {
        return {
            email: '',
            isLoading: false,
            successMessage: '',
            errorMessage: '',
            isVisible: false,
            observer: null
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
            }, { threshold: 0.1 });
            this.observer.observe(this.$refs.loginCard);
        },
        animationStyle(index) {
            const delay = 0.2;
            return {
                opacity: this.isVisible ? 1 : 0,
                transform: this.isVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: `all 0.6s ease-out ${delay * index}s`
            };
        },
        async handleReset() {
            this.isLoading = true;
            this.successMessage = '';
            this.errorMessage = '';

            try {
                const response = await fetch('http://localhost:3000/api/auth/forgot-password', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email: this.email })
                });

                if (!response.ok) {
                    const data = await response.json();
                    throw new Error(data.message || 'Failed to send reset link');
                }

                this.successMessage = 'A reset link has been sent to your email. Please check your inbox.';
                this.email = '';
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
@import "@/assets/css/landing_page/views/forgot-password.css";
</style>