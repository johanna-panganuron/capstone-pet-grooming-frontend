    <!-- src\views\pet_owner\HelpAndSupport.vue -->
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
                                <a href="https://web.facebook.com/mimispetcorner" target="_blank" rel="noopener noreferrer"
                                    class="contact-text">
                                    {{ contactInfo.shop_name }}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>

        <!-- Chatbot Component -->
        <Chatbot />

        <!-- Floating Contacts -->
        <div class="floating-contacts">
            <a :href="'https://www.messenger.com/t/' + messengerPageId" target="_blank" rel="noopener noreferrer"
                class="floating-btn messenger-btn" title="Message us on Messenger">
                <i class="fab fa-facebook-messenger"></i>
            </a>

            <a :href="'tel:' + contactInfo?.phone_number" class="floating-btn call-btn" title="Call us">
                <i class="fas fa-phone-alt"></i>
            </a>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue';
import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue';
import Chatbot from '@/components/Chatbot.vue';

export default {
    components: { PetOwnerSidebar, PetOwnerNavbar, Chatbot },
    data() {
        return {
            searchQuery: '',
            loading: true,
            faqs: [],
            openFaq: null,
            user: null,
            contactInfo: null,
            contactLoading: true,
            messengerPageId: 'mimispetcorner'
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
@import "@/assets/css/pet_owner/views/help-and-support.css";
</style>