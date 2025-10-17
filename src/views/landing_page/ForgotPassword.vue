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
    /* margin-top: 2rem; */
    /* margin-bottom: 0.8rem; */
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

.success-message {
    color: green;
    font-size: 0.85rem;
    text-align: center;
    margin-bottom: 1rem;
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

.signup-text {
    text-align: center;
    color: #7f8c8d;
    font-size: smaller;
}

.signup-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 500;
}

.signup-link:hover {
    color: #8a4baf;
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
        /* margin-bottom: 1rem; */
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