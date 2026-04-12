<template>
    <div class="faqs-page">
        <Navbar />

        <section class="faqs-section">
            <div class="container">
                <h1 class="page-title animate-on-scroll" data-animation="fade-up">Frequently Asked Questions</h1>
                <div class="pet-icons animate-on-scroll" data-animation="fade-up">
                    <div class="pet-icon">
                        <img src="/dog.png" alt="Dog" class="pet-image" />
                    </div>
                    <div class="pet-icon">
                        <img src="/cat.png" alt="Cat" class="pet-image" />
                    </div>
                </div>

                <div class="search-wrapper animate-on-scroll" data-animation="fade-up">
                    <div class="search-container">
                        <input v-model="searchQuery" type="text" placeholder="Sniffing around for answers? Search here!"
                            class="search-input">
                        <i class="fas fa-search search-icon"></i>
                    </div>
                </div>

                <div v-if="loading" class="loading">Loading FAQs...</div>
                <div v-else-if="error" class="error">{{ error }}</div>
                <div v-else-if="filteredFaqs.length === 0" class="no-results animate-on-scroll" data-animation="fade-up">
                    <img src="/faq.png" alt="No results" class="no-results-image" />
                    <p class="no-results-text">No FAQs found matching your search.</p>
                </div>
                <div v-else class="faq-grid">
                    <div v-for="faq in filteredFaqs" :key="faq.id" class="faq-item animate-on-scroll" data-animation="fade-up">
                        <button class="faq-question" @click="toggleFaq(faq.id)">
                            {{ faq.question }}
                            <span class="arrow" :class="{ open: openFaqId === faq.id }">▼</span>
                        </button>
                        <div v-show="openFaqId === faq.id" class="faq-answer">
                            {{ faq.answer }}
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <Footer />
    </div>
</template>
  
<script>
import axios from 'axios';
import Navbar from '@/components/landing_page/Navbar.vue';
import Footer from '@/components/landing_page/Footer.vue';

export default {
    name: 'FAQsPage',
    components: {
        Navbar,
        Footer
    },
    data() {
        return {
            faqs: [],
            openFaqId: null,
            loading: false,
            error: null,
            searchQuery: ''
        }
    },
    computed: {
        filteredFaqs() {
            if (!this.searchQuery.trim()) {
                return this.faqs;
            }
            const query = this.searchQuery.toLowerCase();
            return this.faqs.filter(faq => 
                faq.question.toLowerCase().includes(query) || 
                faq.answer.toLowerCase().includes(query)
            );
        }
    },
    mounted() {
        this.fetchFaqs();
        this.observeAnimations();
    },
    updated() {
        this.$nextTick(() => {
            this.observeAnimations();
        });
    },
    methods: {
        async fetchFaqs() {
            this.loading = true;
            this.error = null;
            try {
                const response = await axios.get('http://localhost:3000/api/faqs/public');
                if (response.data.success) {
                    this.faqs = response.data.data;
                }
            } catch (err) {
                console.error('Error fetching FAQs:', err);
                this.error = 'Failed to load FAQs. Please try again later.';
            } finally {
                this.loading = false;
            }
        },
        toggleFaq(id) {
            this.openFaqId = this.openFaqId === id ? null : id;
        },
        observeAnimations() {
            const elements = this.$el.querySelectorAll('.animate-on-scroll:not(.animated)');
            if (elements.length === 0) return;

            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            const animation = entry.target.dataset.animation;
                            entry.target.classList.add('animated', animation);
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.1 }
            );

            elements.forEach((el) => {
                observer.observe(el);
            });
        }
    }
};
</script>
  
<style scoped>
@import "@/assets/css/landing_page/views/faqs.css";
</style>