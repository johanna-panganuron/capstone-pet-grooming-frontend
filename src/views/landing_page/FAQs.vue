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
.faqs-page {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.faqs-section {
    flex: 1;
    padding: 100px 0 50px 0;
    background: #fafafa;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

.page-title {
    text-align: center;
    font-size: 2.5rem;
    font-weight: 700;
    color: var(--primary);
    margin-top: 1rem;
}

.loading,
.error {
    text-align: center;
    padding: 40px;
    font-size: 1.2rem;
    color: #666;
}

.error {
    color: #e74c3c;
}

/* Scroll Animations */
.animate-on-scroll {
    opacity: 0;
    transition: opacity 0.6s ease, transform 0.6s ease;
}

.animate-on-scroll.animated.fade-up {
    opacity: 1;
    transform: translateY(0);
}

.animate-on-scroll.fade-up {
    transform: translateY(30px);
}

.faq-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    margin: 0 auto;
    align-items: start;
}

.faq-item {
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    overflow: hidden;
    background: #fff;
    align-self: start;
}

.faq-question {
    width: 100%;
    text-align: left;
    background: #fff;
    border: none;
    outline: none;
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--primary);
    padding: 16px 18px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background 0.2s;
}

.faq-question:hover {
    background: #f6f3fa;
}

.arrow {
    transition: transform 0.3s;
    font-size: 0.8em;
    margin-left: 10px;
    flex-shrink: 0;
}

.arrow.open {
    transform: rotate(180deg);
}

.faq-answer {
    padding: 16px 18px;
    color: #444;
    font-size: 1rem;
    background: #faf8f6;
    line-height: 1.6;
}

/* Pet Icons */
.pet-icons {
    display: flex;
    justify-content: center;
    gap: 3rem;
    margin: 2rem 0;
}

.pet-icon {
    width: 80px;
    height: 80px;  
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
}

.pet-image {
    width: 120px;
    height: 120px;
    object-fit: contain;
}

/* Search Container */
.search-wrapper {
    display: flex;
    justify-content: center;
    margin: 0.5rem 0 1.5rem;
    width: 100%;
}

.search-container {
    position: relative;
    width: 100%;
    max-width: 700px;
}

.search-input {
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 2.5rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 1rem;
    height: 48px;
    box-sizing: border-box;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.search-input:focus {
    outline: none;
    border-color: #623669;
    box-shadow: 0 0 0 3px rgba(98, 54, 105, 0.1);
}

.search-input:hover {
    border-color: #623669;
}

.search-icon {
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);
    color: #999;
    pointer-events: none;
}

/* No Results */
.no-results {
    text-align: center;
    padding: 40px 20px;
}

.no-results-image {
    max-width: 100px;
    width: 100%;
    height: auto;
    margin-bottom: 5px;
    /* opacity: 0.8; */
}

.no-results-text {
    font-size: 1.2rem;
    color: #666;
    font-weight: 500;
}

@media (max-width: 900px) {
    .page-title {
        font-size: 2rem;
    }

    .faq-grid {
        grid-template-columns: 1fr;
    }

    .pet-icons {
        gap: 2rem;
    }

    .pet-image {
        width: 90px;
        height: 90px;
    }

    .search-container {
        max-width: 100%;
    }
}

@media (max-width: 600px) {
    .page-title {
        font-size: 1.75rem;
        margin-top: 0.5rem;
    }

    .pet-icons {
        gap: 1.5rem;
        margin: 1.5rem 0;
    }

    .pet-icon {
        width: 60px;
        height: 60px;
    }

    .pet-image {
        width: 70px;
        height: 70px;
    }

    .search-input {
        font-size: 0.95rem;
        height: 44px;
        padding: 0.65rem 1rem 0.65rem 2.3rem;
    }

    .search-icon {
        left: 12px;
        font-size: 0.9rem;
    }

    .no-results-image {
        max-width: 200px;
    }

    .no-results-text {
        font-size: 1rem;
    }

    .faqs-section {
        padding: 80px 0 40px 0;
    }
}
</style>