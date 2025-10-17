<template>
    <div class="dashboard">
        <PetOwnerSidebar />
        <div class="main-area">
            <PetOwnerNavbar :user="user" />

            <main class="content">
                <div class="help-header">
                    <div class="help-title">
                        <h1>Help & Support</h1>
                    </div>
                </div>

                <div class="pet-icons">
                    <div class="pet-icon">
                        <img src="/dog.png" alt="Dog" class="pet-image" />
                    </div>
                    <div class="pet-icon">
                        <img src="/cat.png" alt="Cat" class="pet-image" />
                    </div>
                </div>

                <div class="faq-container">
                    <h2 class="section-title">Glad to have you here! How can we help?</h2>

                    <div class="search-wrapper">
                        <div class="search-container">
                            <input v-model="searchQuery" type="text" placeholder="Sniffing around for answers? Search here!"
                                class="search-input">
                            <i class="fas fa-search search-icon"></i>
                        </div>
                    </div>

                    <div class="help-title1">
                        <h1>Frequently Asked Questions (FAQs)</h1>
                    </div>

                    <!-- Loading State -->
                    <div v-if="loading" class="empty-state">
                        <div class="empty-state-content">
                            <i class="fas fa-spinner fa-spin fa-2x"></i>
                            <p>Loading FAQs...</p>
                        </div>
                    </div>

                    <!-- Empty State -->
                    <div v-else-if="!loading && filteredFaqs.length === 0" class="empty-state">
                        <div class="empty-state-content">
                            <img src="/search-empty.png" alt="No results" class="empty-icon" />
                            <h3 class="title">No matching FAQs found</h3>
                            <p class="subtitle">
                                Try adjusting your search or contact our support team.
                            </p>
                            <button @click="clearSearch" class="primary-btn">
                                Clear Search
                            </button>
                        </div>
                    </div>

                    <!-- FAQ Items -->
                    <div v-else class="faq-list">
                        <div v-for="faq in filteredFaqs" :key="faq.id" class="faq-item"
                            :class="{ 'active': openFaq === faq.id }">
                            <div class="faq-question" @click="toggleFaq(faq.id)">
                                <h3>{{ faq.question }}</h3>
                                <i class="fas fa-chevron-down dropdown-icon" :class="{ 'rotated': openFaq === faq.id }"></i>
                            </div>

                            <div class="faq-answer" :class="{ 'expanded': openFaq === faq.id }">
                                <div class="answer-content">
                                    <p v-if="faq.answer">{{ faq.answer }}</p>
                                    <p v-else class="no-answer">Answer coming soon...</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Contact Footer Section -->
                    <div class="contact-footer" v-if="contactInfo">
                        <h3 class="footer-title">Still need help? Reach out to us</h3>
                        <div class="contact-items">
                            <div class="contact-item">
                                <i class="fas fa-phone-alt contact-icon"></i>
                                <span class="contact-text">{{ contactInfo.phone_number }}</span>
                            </div>
                            <div class="contact-item">
                                <i class="fas fa-envelope contact-icon"></i>
                                <span class="contact-text">{{ contactInfo.email }}</span>
                            </div>
                            <div class="contact-item">
                <i class="fab fa-facebook-f contact-icon"></i>
                <a href="https://web.facebook.com/mimispetcorner" target="_blank" rel="noopener noreferrer" class="contact-text">
                    {{ contactInfo.shop_name }}
                </a>
            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue';
import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue';

export default {
    components: { PetOwnerSidebar, PetOwnerNavbar },
    data() {
        return {
            searchQuery: '',
            loading: true,
            faqs: [],
            openFaq: null,
            user: null,
            contactInfo: null,
            contactLoading: true
        };
    },
    computed: {
        filteredFaqs() {
            if (!this.searchQuery) return this.faqs;
            const query = this.searchQuery.toLowerCase();
            return this.faqs.filter(faq =>
                faq.question.toLowerCase().includes(query) ||
                (faq.answer && faq.answer.toLowerCase().includes(query))
            );
        }
    },
    async created() {
        await this.checkAuthAndInitialize();
        await this.fetchContactInfo();
    },
    methods: {
        async checkAuthAndInitialize() {
            const userJson = localStorage.getItem('user');
            if (!userJson) {
                this.$router.push('/login');
                return;
            }

            try {
                this.user = JSON.parse(userJson);
                await this.fetchFaqs();
            } catch (error) {
                console.error('Error:', error);
                this.$router.push('/login');
            }
        },
        async fetchFaqs() {
            try {
                this.loading = true;
                const response = await axios.get('http://localhost:3000/api/faqs/public');
                this.faqs = response.data.data || response.data || [];
            } catch (error) {
                console.error('Error fetching FAQs:', error);
            } finally {
                this.loading = false;
            }
        },
        async fetchContactInfo() {
            try {
                this.contactLoading = true;
                const response = await axios.get('http://localhost:3000/api/contact-info');
                this.contactInfo = response.data.data || response.data;
            } catch (error) {
                console.error('Error fetching contact info:', error);
            } finally {
                this.contactLoading = false;
            }
        },
        toggleFaq(faqId) {
            this.openFaq = this.openFaq === faqId ? null : faqId;
        },
        clearSearch() {
            this.searchQuery = '';
        }
    }
};
</script>
  
<style scoped>
/* Main Layout */
.dashboard {
    display: grid;
    grid-template-columns: 250px 1fr;
    height: 100vh;
    background-color: #f9f7f4;
}

.main-area {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    background: #fff;
}

.content {
    flex-grow: 1;
    padding: 24px;
    overflow-y: auto;
}

/* Header Layout */
.help-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    margin-bottom: 1.5rem;
}

.help-title h1 {
    margin: 0;
    color: #623669;
    font-size: 1.6rem;
    white-space: nowrap;
}

.help-title1 h1 {
    margin: 0;
    color: #623669;
    font-size: 1.4rem;
    white-space: nowrap;
    margin-bottom: 1rem;
    margin-top: 3rem;
}

.header-controls {
    display: flex;
    align-items: center;
    gap: 12px;
}

/* Search Container */
.search-wrapper {
    display: flex;
    justify-content: center;
    margin: 0.5rem 0 1.5rem;
    width: 100%;
}

/* Stretch the search container to max width with limit */
.search-container {
    position: relative;
    width: 100%;
    max-width: 700px;
}

/* Input should fill the container */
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

/* Search icon stays inside input */
.search-icon {
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);
    color: #999;
    pointer-events: none;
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
    /* border-radius: 50%; */
    /* background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); */
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    /* box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3); */
}

.pet-image {
    width: 120px;
    height: 120px;
    object-fit: contain;
    /* border-radius: 50%; */
}

/* FAQ Container */
.faq-container {
    margin-bottom: 3rem;
}

.section-title {
    color: #623669;
    font-size: 1.5rem;
    margin-bottom: 1rem;
    /* padding-bottom: 0.75rem; */
    /* border-bottom: 2px solid #e2e8f0; */
}

/* FAQ List */
.faq-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: auto;
  gap: 1rem 1.5rem;
  align-items: start;
}


.faq-item {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    transition: all 0.3s ease;
    background: white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.faq-item:hover {
    border-color: var(--primary);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.faq-item.active {
    border-color: var(--primary);
    box-shadow: 0 4px 15px rgba(98, 54, 105, 0.15);
}

.faq-question {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.25rem 1.5rem;
    cursor: pointer;
    background: #f8f9fa;
    transition: all 0.3s ease;
    color: var(--primary);
}

.faq-item.active .faq-question {
    /* background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); */
    color: var(--primary);
}

.faq-question h3 {
    font-size: 1.1rem;
    font-weight: 600;
    margin: 0;
    color: var(--primary);
    transition: color 0.3s ease;
}

.faq-item.active .faq-question h3 {
    color: var(--primary);
}

.dropdown-icon {
    font-size: 0.9rem;
    transition: all 0.3s ease;
    color: var(--primary);
}

.faq-item.active .dropdown-icon {
    color: var(--primary);
}

.dropdown-icon.rotated {
    transform: rotate(180deg);
}

.faq-answer {
    max-height: 0;
    overflow: hidden;
    /* transition: all 0.3s ease; */
    transition: max-height 0.4s ease;
    /* background: white; */
}

.faq-answer.expanded {
    max-height: 500px;
}

.answer-content {
    padding: 1.5rem;
    border-top: 1px solid #e2e8f0;
}

.answer-content p {
    color: #4a5568;
    line-height: 1.6;
    margin: 0;
}

.no-answer {
    color: #a0aec0 !important;
    font-style: italic;
}

/* Contact Section */

.primary-btn {
    background-color: #623669;
    color: white;
    border: none;
    padding: 0.6rem 1.2rem;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s ease;
    /* margin-top: 1rem; */
    display: inline-block;
}

.primary-btn:hover {
    background-color: #502d56;
}

/* Empty States */
.empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200px;
    padding: 2rem;
    /* background: white; */
    border-radius: 10px;
    /* box-shadow: 0 2px 8px rgba(0,0,0,0.05); */
}

.empty-state-content {
    text-align: center;
}

.empty-icon {
    width: 120px;
    height: 120px;
    margin-bottom: 1rem;
    object-fit: contain;
}

.empty-state .title {
    color: #623669;
    font-size: 1.2rem;
    margin-bottom: 0.5rem;
}

.empty-state .subtitle {
    color: #666;
    font-size: 0.95rem;
    margin-bottom: 1.5rem;
}

.fa-spinner {
    margin-bottom: 1rem;
    color: #623669;
}
/* Add these styles to your existing CSS */
.contact-footer {
    margin-top: 3.5rem;
    padding-top: 2rem;
    text-align: center;
}

.footer-title {
    color: #623669;
    font-size: 1.2rem;
    margin-bottom: 1.5rem;
}

.contact-items {
    display: flex;
    justify-content: center;
    gap: 1rem;
    flex-wrap: wrap;
}

.contact-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1.5rem;
    background: #f9f7f4;
    border-radius: 30px;
    transition: all 0.3s ease;
}

.contact-item:hover {
    background: #f0e6f3;
    transform: translateY(-2px);
}

.contact-icon {
    color: #623669;
    font-size: 1rem;
}
.contact-item a {
    color: #555;
    text-decoration: none;
    transition: color 0.3s ease;
}

.contact-item a:hover {
    color: #623669;

}.contact-item a.contact-text {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}
.contact-text {
    color: #555;
    font-size: 0.95rem;
    font-weight: 500;
}
/* Responsive Styles */
@media (max-width: 900px) {
    .dashboard {
        grid-template-columns: 1fr;
    }

    .help-header {
        flex-direction: column;
        gap: 1rem;
    }

    .search-container {
        width: 100%;
    }

    .search-input {
        width: 100%;
    }
}

@media (max-width: 768px) {
    .help-title h1 {
        font-size: 1.2rem;
        /* Already present, optionally reduce slightly */
    }

    .help-title1 h1 {
        font-size: 1.1rem;
        text-align: center;
    }

    .section-title {
        font-size: 1.2rem;
        text-align: center;
    }

    .faq-question h3 {
        font-size: 1rem;
    }

    .answer-content p {
        font-size: 0.95rem;
    }

    .empty-state .title {
        font-size: 1rem;
    }

    .empty-state .subtitle {
        font-size: 0.85rem;
    }

    .pet-icons {
        gap: 1rem;
    }

    .pet-icon {
        width: 60px;
        height: 60px;
    }

    .pet-image {
        width: 70px;
        height: 70px;
    }

    .faq-list {
        grid-template-columns: 1fr;
        /* stack FAQs */
    }

    .contact-cards {
        grid-template-columns: 1fr;
    }
    .contact-items {
        flex-direction: column;
        gap: 1rem;
        align-items: center;
    }
    
    .contact-item {
        width: 100%;
        max-width: 300px;
        justify-content: center;
    }
    
    .footer-title {
        font-size: 1.1rem;
    }
}

@media (max-width: 480px) {
    .content {
        padding: 1rem;
    }

    .faq-question {
        padding: 1rem;
    }

    .answer-content {
        padding: 1rem;
    }

    .help-title h1{
        font-size: 1.4rem;
    }
    .help-title1 h1,
    .section-title {
        font-size: 1.1rem;
    }

    .faq-question h3 {
        font-size: 0.95rem;
    }

    .answer-content p {
        font-size: 0.9rem;
    }

    .search-input {
        font-size: 0.95rem;
        height: 42px;
    }

    .empty-state .title {
        font-size: 0.95rem;
    }

    .empty-state .subtitle {
        font-size: 0.8rem;
    }

}</style>