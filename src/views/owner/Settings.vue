<template>
  <div class="settings-layout">
    <OwnerSidebar />
    <div class="content-wrapper">
      <OwnerNavbar />
      <div class="main-content">
        <div class="settings-header">
          <h1>Settings</h1>
          <p class="subtitle">Manage your shop's settings 
            <!-- and chatbot analytics -->
          </p>
        </div>

        <!-- Tab Navigation -->
        <div class="tab-navigation">
          <button :class="['tab-btn', { active: activeTab === 'shop' }]" @click="activeTab = 'shop'">
            <i class="fas fa-store"></i>
            Shop Profile
          </button>
          <!-- <button :class="['tab-btn', { active: activeTab === 'analytics' }]" @click="activeTab = 'analytics'">
            <i class="fas fa-chart-bar"></i>
            Chatbot Analytics
          </button> -->
          <button :class="['tab-btn', { active: activeTab === 'about' }]" @click="activeTab = 'about'">
            <i class="fas fa-info-circle"></i>
            About Us
          </button>
          <button :class="['tab-btn', { active: activeTab === 'policies' }]" @click="activeTab = 'policies'">
            <i class="fas fa-shield-alt"></i>
            Privacy & Terms
          </button>
        </div>

        <!-- Shop Settings Tab -->
        <div v-show="activeTab === 'shop'" class="tab-content">
          <div class="settings-card" v-if="contactInfo">
            <div class="card-header">
              <span class="info-label">Shop LOGO:</span>
              <button @click="editContact" class="edit-btn">
                <i class="fas fa-edit"></i>
                <span class="btn-text">Edit</span>
              </button>
            </div>

            <div class="info-display" v-if="!editMode">
              <div class="logo-display" v-if="contactInfo.logo_url">
                <img :src="getLogoUrl(contactInfo.logo_url)" alt="Shop Logo" class="shop-logo" />
              </div>
              <div class="info-row">
                <span class="info-label">Shop Name:</span>
                <span class="info-value">{{ contactInfo.shop_name }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Description:</span>
                <span class="info-value">{{ contactInfo.description || 'Not specified' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Address:</span>
                <span class="info-value">{{ contactInfo.address }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Phone Number:</span>
                <span class="info-value">{{ contactInfo.phone_number }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value">{{ contactInfo.email }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Business Hours:</span>
                <span class="info-value">{{ contactInfo.business_hours }}</span>
              </div>
            </div>

            <div class="edit-form" v-else>
              <div class="form-group">
                <label for="logo">Shop Logo</label>
                <input type="file" id="logo" @change="handleLogoChange" accept="image/*" ref="logoInput" />
                <div v-if="logoPreview" class="logo-preview">
                  <img :src="logoPreview" alt="Logo Preview" />
                </div>
              </div>
              <div class="form-group floating">
                <input v-model="editData.shop_name" type="text" id="shop_name" required />
                <label for="shop_name">Shop Name *</label>
              </div>

              <div class="form-group floating">
                <textarea v-model="editData.description" id="description"></textarea>
                <label for="description">Description</label>
              </div>

              <div class="form-group floating">
                <input v-model="editData.address" type="text" id="address" required />
                <label for="address">Address *</label>
              </div>

              <div class="form-group floating">
                <input v-model="editData.phone_number" type="tel" id="phone_number" required />
                <label for="phone_number">Phone Number *</label>
              </div>

              <div class="form-group floating">
                <input v-model="editData.email" type="email" id="email" required />
                <label for="email">Email *</label>
              </div>

              <div class="form-group floating">
                <input v-model="editData.business_hours" type="text" id="business_hours" required />
                <label for="business_hours">Business Hours *</label>
              </div>

              <div class="form-actions">
                <button @click="cancelEdit" class="cancel-btn">
                  <span>Cancel</span>
                </button>
                <button @click="saveChanges" class="save-btn">
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </div>

          <div class="empty-state" v-else>
            <div class="empty-content">
              <img src="/contact.png" alt="No contact info" class="empty-icon" />
              <h2>No Contact Information Set</h2>
              <p>Add your shop's contact details to help customers reach you</p>
              <button @click="initializeContactInfo" class="primary-btn">
                <i class="fas fa-plus"></i>
                <span>Add Contact Information</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Chatbot Analytics Tab -->
        <div v-show="activeTab === 'analytics'" class="tab-content">
          <div class="analytics-dashboard">
            <div class="dashboard-header">
              <h2>Chatbot Analytics</h2>
              <button @click="refreshAnalytics" :disabled="isLoadingAnalytics" class="refresh-btn">
                <i class="fas fa-sync-alt" :class="{ spinning: isLoadingAnalytics }"></i>
                Refresh
              </button>
            </div>

            <div v-if="isLoadingAnalytics" class="loading-state">
              <div class="spinner"></div>
              <p>Loading analytics...</p>
            </div>

            <div v-else class="analytics-content">
              <div class="summary-cards">
                <div class="summary-card">
                  <div class="card-icon"><i class="fa-solid fa-comment-dots"></i></div>
                  <div class="card-info">
                    <h3>{{ analytics.totalChats }}</h3>
                    <p>Total Conversations</p>
                  </div>
                </div>
                <div class="summary-card">
                  <div class="card-icon"><i class="fa-solid fa-question"></i></div>
                  <div class="card-info">
                    <h3>{{ analytics.topQuestions.length }}</h3>
                    <p>Question Categories</p>
                  </div>
                </div>
                <div class="summary-card">
                  <div class="card-icon"><i class="fa-solid fa-fire"></i></div>
                  <div class="card-info">
                    <h3>{{ topCategory }}</h3>
                    <p>Most Popular Topic</p>
                  </div>
                </div>
              </div>

              <div class="top-questions-section">
                <h3>Top Asked Questions by Category</h3>

                <div v-if="analytics.totalChats === 0" class="no-data">
                  <i class="fas fa-chart-line"></i>
                  <p>No chat data available yet</p>
                </div>

                <div v-else class="analytics-list">
                  <div v-for="(item, index) in analytics.topQuestions" :key="index" class="analytics-item">
                    <div class="analytics-rank">{{ index + 1 }}</div>
                    <div class="analytics-content">
                      <div class="analytics-category">{{ item.category }}</div>
                      <div class="analytics-bar-container">
                        <div class="analytics-bar" :style="{ width: item.percentage + '%' }"></div>
                      </div>
                      <div class="analytics-stats">
                        <span>{{ item.count }} questions</span>
                        <span>{{ item.percentage }}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- About Us Tab -->
        <div v-show="activeTab === 'about'" class="tab-content">
          <div class="settings-card" v-if="aboutUsInfo && !editModeAbout">
            <div class="card-header">
              <span class="info-label">About Our Shop</span>
              <button @click="editAboutUs" class="edit-btn">
                <i class="fas fa-edit"></i>
                <span class="btn-text">Edit</span>
              </button>
            </div>

            <div class="info-display">
              <div class="info-row">
                <span class="info-label">Description:</span>
                <span class="info-value" style="white-space: pre-wrap;">{{ aboutUsInfo.description || 'Not specified'
                }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Our Story:</span>
                <span class="info-value" style="white-space: pre-wrap;">{{ aboutUsInfo.our_story || 'Not specified'
                }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Our Mission:</span>
                <span class="info-value" style="white-space: pre-wrap;">{{ aboutUsInfo.mission || 'Not specified'
                }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Our Vision:</span>
                <span class="info-value" style="white-space: pre-wrap;">{{ aboutUsInfo.vision || 'Not specified' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Our Values:</span>
                <span class="info-value" style="white-space: pre-wrap;">{{ aboutUsInfo.values || 'Not specified' }}</span>
              </div>
            </div>
          </div>

          <div class="settings-card" v-if="editModeAbout">
            <div class="card-header">
              <span class="info-label">Edit About Us</span>
            </div>

            <div class="edit-form">
              <div class="form-group floating">
    <textarea v-model="editDataAbout.description" id="description" rows="3"></textarea>
    <label for="description">Description</label>
  </div>
              <div class="form-group floating">
                <textarea v-model="editDataAbout.our_story" id="our_story" rows="4"></textarea>
                <label for="our_story">Our Story</label>
              </div>

              <div class="form-group floating">
                <textarea v-model="editDataAbout.mission" id="mission" rows="3"></textarea>
                <label for="mission">Our Mission</label>
              </div>

              <div class="form-group floating">
                <textarea v-model="editDataAbout.vision" id="vision" rows="3"></textarea>
                <label for="vision">Our Vision</label>
              </div>

              <div class="form-group floating">
                <textarea v-model="editDataAbout.values" id="values" rows="4"></textarea>
                <label for="values">Our Values</label>
              </div>

              <div class="form-actions">
                <button @click="cancelEditAbout" class="cancel-btn">
                  <span>Cancel</span>
                </button>
                <button @click="saveAboutUs" class="save-btn">
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </div>

          <div class="empty-state" v-if="!aboutUsInfo && !editModeAbout">
            <div class="empty-content">
              <img src="/contact.png" alt="No about us info" class="empty-icon" />
              <h2>No About Us Information Set</h2>
              <p>Share your shop's story, mission, and values with customers</p>
              <button @click="initializeAboutUs" class="primary-btn">
                <i class="fas fa-plus"></i>
                <span>Add About Us Information</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Privacy & Terms Tab -->
        <div v-show="activeTab === 'policies'" class="tab-content">
          <div class="settings-card" v-if="policiesInfo && !editModePolicies">
            <div class="card-header">
              <span class="info-label">Privacy Policy & Terms of Service</span>
              <button @click="editPolicies" class="edit-btn">
                <i class="fas fa-edit"></i>
                <span class="btn-text">Edit</span>
              </button>
            </div>

            <div class="info-display">
              <div class="info-row">
                <span class="info-label">Privacy Policy:</span>
                <span class="info-value" style="white-space: pre-wrap;">{{ policiesInfo.privacy_policy || 'Not specified'
                }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Terms of Service:</span>
                <span class="info-value" style="white-space: pre-wrap;">{{ policiesInfo.terms_of_service || 'Not specified' }}</span>
              </div>
            </div>
          </div>

          <div class="settings-card" v-if="editModePolicies">
            <div class="card-header">
              <span class="info-label">Edit Privacy & Terms</span>
            </div>

            <div class="edit-form">
              <div class="form-group floating">
                <textarea v-model="editDataPolicies.privacy_policy" id="privacy_policy" rows="8"></textarea>
                <label for="privacy_policy">Privacy Policy</label>
              </div>

              <div class="form-group floating">
                <textarea v-model="editDataPolicies.terms_of_service" id="terms_of_service" rows="8"></textarea>
                <label for="terms_of_service">Terms of Service</label>
              </div>

              <div class="form-actions">
                <button @click="cancelEditPolicies" class="cancel-btn">
                  <span>Cancel</span>
                </button>
                <button @click="savePolicies" class="save-btn">
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </div>

          <div class="empty-state" v-if="!policiesInfo && !editModePolicies">
            <div class="empty-content">
              <img src="/contact.png" alt="No policies" class="empty-icon" />
              <h2>No Privacy Policy & Terms Set</h2>
              <p>Add your shop's privacy policy and terms of service</p>
              <button @click="initializePolicies" class="primary-btn">
                <i class="fas fa-plus"></i>
                <span>Add Privacy & Terms</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Swal from 'sweetalert2';

export default {
  components: {
    OwnerSidebar,
    OwnerNavbar
  },
  data() {
    return {
      activeTab: 'shop',
      contactInfo: null,
      editMode: false,
      editData: {
        shop_name: '',
        description: '',
        address: '',
        phone_number: '',
        email: '',
        business_hours: ''
      },
      logoFile: null,
      logoPreview: null,
      loading: true,
      analytics: {
        totalChats: 0,
        topQuestions: []
      },
      isLoadingAnalytics: false,
      // About Us data
      aboutUsInfo: null,
      editModeAbout: false,
      editDataAbout: {
        description: '',
        our_story: '',
        mission: '',
        vision: '',
        values: ''
      },
      policiesInfo: null,
      editModePolicies: false,
      editDataPolicies: {
        privacy_policy: '',
        terms_of_service: ''
      }
    };
  },
  computed: {
    topCategory() {
      if (this.analytics.topQuestions.length === 0) return 'N/A';
      return this.analytics.topQuestions[0].category;
    }
  },
  async created() {
    console.log('Component created, fetching data...');
    await this.fetchContactInfo();
    await this.fetchAnalytics();
    await this.fetchAboutUs();
    await this.fetchPolicies();
  },
  methods: {
    async fetchContactInfo() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/owner/contact-info`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.contactInfo = response.data.data;
      } catch (error) {
        console.error('Error fetching contact info:', error);
        if (error.response?.status === 401) {
          this.$router.push('/login');
        }
      } finally {
        this.loading = false;
      }
    },

    async fetchAnalytics() {
      this.isLoadingAnalytics = true;
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/chatbot/analytics`);
        if (response.data.success) {
          this.analytics = {
            totalChats: response.data.totalChats,
            topQuestions: response.data.topQuestions
          };
        }
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
        Swal.fire('Error', 'Failed to load analytics', 'error');
      } finally {
        this.isLoadingAnalytics = false;
      }
    },

    async fetchAboutUs() {
      console.log('=== FETCH ABOUT US START ===');
      try {
        const token = localStorage.getItem('authToken');
        console.log('Token:', token ? 'EXISTS' : 'MISSING');

        const url = `${import.meta.env.VITE_API_BASE_URL}/owner/about-us`;
        console.log('Fetching from URL:', url);

        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Response status:', response.status);
        console.log('Response data:', response.data);

        this.aboutUsInfo = response.data.data;
        console.log('About Us Info set to:', this.aboutUsInfo);

      } catch (error) {
        console.error('=== FETCH ABOUT US ERROR ===');
        console.error('Error object:', error);
        console.error('Error response:', error.response);
        console.error('Error message:', error.message);

        if (error.response) {
          console.error('Error status:', error.response.status);
          console.error('Error data:', error.response.data);
        }

        if (error.response?.status === 401) {
          console.log('Unauthorized, redirecting to login');
          this.$router.push('/login');
        }
      }
      console.log('=== FETCH ABOUT US END ===');
    },

    initializeAboutUs() {
      console.log('=== INITIALIZE ABOUT US ===');
      this.editDataAbout = {
        description: '',
        our_story: '',
        mission: '',
        vision: '',
        values: ''
      };
      this.editModeAbout = true;
      console.log('Edit mode set to:', this.editModeAbout);
      console.log('Edit data initialized:', this.editDataAbout);

      this.$nextTick(() => {
        const element = document.getElementById('our_story');
        console.log('Focus element found:', element ? 'YES' : 'NO');
        element?.focus();
      });
    },

    editAboutUs() {
      console.log('=== EDIT ABOUT US ===');
      console.log('Current aboutUsInfo:', this.aboutUsInfo);
      this.editDataAbout = { ...this.aboutUsInfo };
      this.editModeAbout = true;
      console.log('Edit mode set to:', this.editModeAbout);
      console.log('Edit data:', this.editDataAbout);
    },

    cancelEditAbout() {
      console.log('=== CANCEL EDIT ABOUT US ===');
      this.editModeAbout = false;
      console.log('Edit mode set to:', this.editModeAbout);
    },

    async saveAboutUs() {
      console.log('=== SAVE ABOUT US START ===');
      console.log('Data to save:', this.editDataAbout);

      // Validation check
      if (!this.editDataAbout.our_story && !this.editDataAbout.mission &&
        !this.editDataAbout.vision && !this.editDataAbout.values) {
        Swal.fire('Error', 'Please fill in at least one field', 'error');
        return;
      }

      try {
        const token = localStorage.getItem('authToken');
        console.log('Token:', token ? 'EXISTS' : 'MISSING');

        const url = `${import.meta.env.VITE_API_BASE_URL}/owner/about-us`;
        console.log('Posting to URL:', url);
        console.log('Request payload:', this.editDataAbout);

        const response = await axios.post(url, this.editDataAbout, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        console.log('Response status:', response.status);
        console.log('Response data:', response.data);

        this.editModeAbout = false;
        console.log('Edit mode closed');

        await this.fetchAboutUs();
        console.log('Data refreshed');

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'About Us information saved successfully!',
          icon: 'success',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });

        console.log('Success message shown');

      } catch (error) {
        console.error('=== SAVE ABOUT US ERROR ===');
        console.error('Error object:', error);
        console.error('Error response:', error.response);
        console.error('Error message:', error.message);

        if (error.response) {
          console.error('Error status:', error.response.status);
          console.error('Error data:', error.response.data);
        }

        Swal.fire('Error', error.response?.data?.message || 'Failed to save about us information', 'error');
      }
      console.log('=== SAVE ABOUT US END ===');
    },
    async fetchPolicies() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/owner/policies`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.policiesInfo = response.data.data;
      } catch (error) {
        console.error('Error fetching policies:', error);
        if (error.response?.status === 401) {
          this.$router.push('/login');
        }
      }
    },

    initializePolicies() {
      this.editDataPolicies = {
        privacy_policy: '',
        terms_of_service: ''
      };
      this.editModePolicies = true;
    },

    editPolicies() {
      this.editDataPolicies = { ...this.policiesInfo };
      this.editModePolicies = true;
    },

    cancelEditPolicies() {
      this.editModePolicies = false;
    },

    async savePolicies() {
      if (!this.editDataPolicies.privacy_policy && !this.editDataPolicies.terms_of_service) {
        Swal.fire('Error', 'Please fill in at least one field', 'error');
        return;
      }

      try {
        const token = localStorage.getItem('authToken');
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}/owner/policies`,
          this.editDataPolicies,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        this.editModePolicies = false;
        await this.fetchPolicies();

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Privacy & Terms saved successfully!',
          icon: 'success',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });
      } catch (error) {
        console.error('Error saving policies:', error);
        Swal.fire('Error', 'Failed to save privacy & terms', 'error');
      }
    },
    async refreshAnalytics() {
      await this.fetchAnalytics();
      Swal.fire({
        toast: true,
        position: 'top-end',
        title: 'Analytics refreshed',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.style.background = '#28a745';
          toast.style.color = '#fff';
        },
      });
    },

    initializeContactInfo() {
      this.editData = {
        shop_name: '',
        description: '',
        address: '',
        phone_number: '',
        email: '',
        business_hours: ''
      };
      this.editMode = true;
      this.$nextTick(() => {
        document.getElementById('shop_name')?.focus();
      });
    },

    editContact() {
      this.editData = { ...this.contactInfo };
      this.editMode = true;
    },

    cancelEdit() {
      this.editMode = false;
    },

    getLogoUrl(logoPath) {
      if (!logoPath) return '';
      if (logoPath.startsWith('http')) return logoPath;
      const cleanPath = logoPath.replace(/^\/+/, '');
      const fullUrl = `${import.meta.env.VITE_STATIC_URL}/${cleanPath}`;
      return fullUrl;
    },

    handleLogoChange(event) {
      const file = event.target.files[0];
      if (file) {
        this.logoFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
          this.logoPreview = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    },

    async saveChanges() {
      if (!this.editData.shop_name || !this.editData.address ||
        !this.editData.phone_number || !this.editData.email ||
        !this.editData.business_hours) {
        Swal.fire('Error', 'Please fill in all required fields', 'error');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.editData.email)) {
        Swal.fire('Error', 'Please enter a valid email address', 'error');
        return;
      }

      try {
        const token = localStorage.getItem('authToken');
        const formData = new FormData();

        formData.append('shop_name', this.editData.shop_name);
        formData.append('description', this.editData.description || '');
        formData.append('address', this.editData.address);
        formData.append('phone_number', this.editData.phone_number);
        formData.append('email', this.editData.email);
        formData.append('business_hours', this.editData.business_hours);

        if (this.logoFile) {
          formData.append('logo', this.logoFile);
        }

        await axios.post(`${import.meta.env.VITE_API_BASE_URL}/owner/contact-info`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });

        this.editMode = false;
        this.logoFile = null;
        this.logoPreview = null;
        await this.fetchContactInfo();

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Contact information saved successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#28a745';
            toast.style.color = '#fff';
          },
        });
      } catch (error) {
        console.error('Error saving contact info:', error);
        Swal.fire('Error', 'Failed to save contact information', 'error');
      }
    }
  }
};
</script>

<style scoped>@import "@/assets/css/owner/views/settings.css";</style>