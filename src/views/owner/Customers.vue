<template>
    <div class="customer-layout">
        <OwnerSidebar />

        <div class="content-wrapper">
            <OwnerNavbar />

            <div class="main-content">
                <div class="customer-header">
                    <h1>Customer Management</h1>
                    <div class="header-actions">
                        <div class="search-container">
                            <i class="fas fa-search search-icon"></i>
                            <input v-model="searchQuery" type="text" placeholder="Search customers..." class="search-input"
                                @input="filterCustomers">
                        </div>
                        <div class="filter-add-row">
                            <div class="filter-container">
                                <select v-model="selectedCustomerType" @change="filterCustomers" class="filter-select">
                                    <option value="">All Types</option>
                                    <option value="Online">Online</option>
                                    <option value="Walk In">Walk In</option>
                                </select>
                            </div>
                            <button @click="showAddModal = true" class="add-customer-btn">
                                <i class="fas fa-plus"></i> Add Customer
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Customer Statistics Cards -->
                <div class="stats-grid" v-if="customerStats">
                    <div class="stat-card">
                        <div class="stat-icon total">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="stat-content">
                            <h3>{{ customerStats.total_customers }}</h3>
                            <p>Total Customers</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon online">
                            <i class="fas fa-globe"></i>
                        </div>
                        <div class="stat-content">
                            <h3>{{ customerStats.online_customers }}</h3>
                            <p>Online Customers</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon walkin">
                            <i class="fas fa-walking"></i>
                        </div>
                        <div class="stat-content">
                            <h3>{{ customerStats.walk_in_customers }}</h3>
                            <p>Walk-In Customers</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon new">
                            <i class="fas fa-user-plus"></i>
                        </div>
                        <div class="stat-content">
                            <h3>{{ customerStats.new_customers_this_month }}</h3>
                            <p>New This Month</p>
                        </div>
                    </div>
                </div>

                <!-- Customer Table -->
                <div class="table-responsive" v-if="filteredCustomers.length > 0">
                    <table class="customer-table">
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Email</th>
                                <th>Contact</th>
                                <th>Type</th>
                                <th>Pets</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="customer in paginatedCustomers" :key="customer.id">
                                <td>
                                    <div class="customer-info">
                                        <img :src="getImageUrl(customer.profile_photo_url)" alt="Profile"
                                            class="profile-img">
                                        <span>{{ customer.name }}</span>
                                    </div>
                                </td>
                                <td>{{ customer.email }}</td>
                                <td>{{ customer.contact_number }}</td>
                                <td>
                                    <span class="customer-type"
                                        :class="customer.customer_type.toLowerCase().replace(' ', '-')">
                                        {{ customer.customer_type }}
                                    </span>
                                </td>
                                <td>
                                    <span class="pet-count">{{ customer.total_pets }}</span>
                                </td>

                                <td>{{ formatDate(customer.created_at) }}</td>
                                <td>
                                    <div class="action-buttons">
                                        <button @click="viewCustomerDetails(customer.id)" class="view-btn"
                                            title="View Details">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Pagination Component -->
                <Pagination v-if="totalPages > 1" :totalItems="totalCustomers" :itemsPerPage="limit"
                    :currentPage="currentPage" itemLabel="customers" @page-changed="changePage" />

                <!-- Empty State -->
                <div v-if="filteredCustomers.length === 0 && !loading" class="empty-state">
                    <div class="empty-state-content">
                        <img src="/customer.png" alt="No Customers" class="empty-icon" />
                        <h2 class="title">No Customers Found</h2>
                        <p class="subtitle">
                            {{ searchQuery || selectedCustomerType ? 'No matching customers found with current filters' :
                                'Your customers will appear here once they register or visit your business' }}
                        </p>
                        <button @click="clearFilters" v-if="searchQuery || selectedCustomerType" class="primary-btn">
                            <i class="fas fa-times"></i> Clear Filters
                        </button>
                    </div>
                </div>

                <!-- Loading State -->
                <div v-if="loading" class="loading-state">
                    <div class="loading-spinner"></div>
                    <p>Loading customers...</p>
                </div>

                <!-- Customer Details Modal -->
                <div v-if="showDetailsModal" class="modal-overlay">
                    <div class="modal-content large-modal">
                        <div class="modal-header">
                            <h3>Customer Details</h3>
                            <div class="header-buttons">

                                <button @click="closeDetailsModal" class="close-btn">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>
                        <div class="modal-body" v-if="customerDetails">
                            <div class="customer-details-grid">
                                <!-- Customer Info Section -->
                                <div class="details-section">
                                    <div class="section-header">
                                        <h4><i class="fas fa-user"></i> Customer Information</h4>
                                    </div>
                                    <div class="customer-profile">
                                        <img :src="getImageUrl(customerDetails.customer.profile_photo_url)"
                                            alt="Customer Profile" class="large-profile-img">
                                        <div class="profile-info">
                                            <h3>{{ customerDetails.customer.name }}</h3>
                                            <p class="customer-email">{{ customerDetails.customer.email }}</p>
                                            <p class="customer-contact">{{ customerDetails.customer.contact_number }}</p>
                                            <span class="customer-type-badge"
                                                :class="customerDetails.customer.customer_type.toLowerCase().replace(' ', '-')">
                                                {{ customerDetails.customer.customer_type }}
                                            </span>
                                        </div>
                                    </div>
                                    <div class="customer-stats">
                                        <div class="stat-item">
                                            <i class="fas fa-paw"></i>
                                            <span class="stat-value">{{ customerDetails.customer.total_pets }}</span>
                                            <span class="stat-label">Total Pets</span>
                                        </div>

                                        <div class="stat-item">
                                            <i class="fa-solid fa-money-bill-wave"></i>
                                            <span class="stat-value">₱{{
                                                formatCurrency(customerDetails.customer.total_spent) }}</span>
                                            <span class="stat-label">Total Spent</span>
                                        </div>
                                        <div class="stat-item">
                                            <i class="fas fa-calendar"></i>
                                            <span class="stat-value">{{ formatDate(customerDetails.customer.created_at)
                                            }}</span>
                                            <span class="stat-label">Joined Date</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Pets Section -->
                                <div class="details-section">
                                    <div class="section-header">
                                        <h4><i class="fas fa-paw"></i> Registered Pets ({{ customerDetails.pets.length }})
                                        </h4>
                                    </div>
                                    <div class="pets-grid" v-if="customerDetails.pets.length > 0">
                                        <div v-for="pet in customerDetails.pets" :key="pet.id" class="pet-card">
                                            <img :src="getImageUrl(pet.photo_url)" alt="Pet Photo" class="pet-photo">
                                            <div class="pet-info">
                                                <h5>{{ pet.name }}</h5>
                                                <p class="pet-breed">{{ pet.breed }} • {{ pet.species }}</p>
                                                <div class="pet-details">
                                                    <span class="pet-detail">
                                                        <i class="fas fa-venus-mars"></i> {{ pet.gender }}
                                                    </span>
                                                    <span class="pet-detail">
                                                        <i class="fas fa-weight"></i> {{ pet.weight }}kg
                                                    </span>
                                                    <span class="pet-detail" v-if="pet.size">
                                                        <i class="fas fa-ruler"></i> {{ pet.size }}
                                                    </span>
                                                    <span class="pet-detail">
                                                        <i class="fas fa-birthday-cake"></i> {{ calculateAge(pet.birth_date)
                                                        }}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div v-else class="no-pets">
                                        <i class="fas fa-paw"></i>
                                        <p>No pets registered yet</p>
                                    </div>
                                </div>
                            </div>

                            <!-- Recent Appointments Section -->
                            <div class="details-section full-width" v-if="customerDetails.recent_appointments.length > 0">
                                <div class="section-header">
                                    <h4><i class="fas fa-calendar-alt"></i> Recent Appointments</h4>
                                </div>
                                <div class="appointments-list">
                                    <div v-for="appointment in customerDetails.recent_appointments" :key="appointment.id"
                                        class="appointment-item">
                                        <div class="appointment-date">
                                            <span class="date">{{ formatDate(appointment.appointment_date) }}</span>
                                            <span class="time">{{ appointment.appointment_time }}</span>
                                        </div>
                                        <div class="appointment-details">
                                            <h6>{{ appointment.service_name }}</h6>
                                            <p>{{ appointment.pet_name }}</p>
                                        </div>
                                        <div class="appointment-status">
                                            <span class="status-badge" :class="appointment.status.toLowerCase()">
                                                {{ appointment.status }}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button @click="startEditCustomer" class="edit-btn" title="Edit Customer">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button @click="confirmDeleteCustomer" class="delete-btn" title="Delete Customer">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                            <button @click="closeDetailsModal" class="cancel-btn">
                                <i class="fas fa-times"></i> Close
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Edit Customer Modal -->
                <div v-if="showEditModal" class="modal-overlay">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>Edit Customer Details</h3>
                            <button @click="closeEditModal" class="close-btn">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body">
                            <!-- Error Messages for Edit Modal -->
                            <div v-if="editErrors.length > 0" class="error-container">
                                <div class="error-message" v-for="error in editErrors" :key="error">
                                    <i class="fas fa-exclamation-circle"></i>
                                    {{ error }}
                                </div>
                            </div>

                            <!-- Profile Photo Upload -->
                            <div class="form-group">
                                <label>Profile Photo</label>
                                <div class="photo-upload-card">
                                    <div class="photo-section">
                                        <div class="photo-container">
                                            <img :src="editPhotoPreview || getImageUrl(editCustomer.profile_photo_url)"
                                                alt="Profile Preview" class="profile-preview">
                                            <div class="photo-overlay">
                                                <i class="fas fa-camera"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="upload-section">
                                        <p class="upload-text">Click to change photo</p>
                                        <div class="upload-buttons">
                                            <input type="file" ref="editPhotoInput" @change="handleEditPhotoChange"
                                                accept="image/*" style="display: none">
                                            <button type="button" @click="$refs.editPhotoInput.click()"
                                                class="photo-btn primary">
                                                <i class="fas fa-upload"></i> Choose Photo
                                            </button>
                                            <button type="button" @click="removeEditPhoto" class="photo-btn secondary"
                                                v-if="editPhotoPreview || editCustomer.profile_photo_url">
                                                <i class="fas fa-trash"></i> Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Name <span class="required">*</span></label>
                                <input v-model="editCustomer.name" type="text" placeholder="Enter customer full name"
                                    :class="{ 'error-input': editErrors.some(e => e.includes('name')) }" />
                            </div>
                            <div class="form-group">
                                <label>Email <span class="required">*</span></label>
                                <input v-model="editCustomer.email" type="email" placeholder="Enter email address"
                                    :class="{ 'error-input': editErrors.some(e => e.includes('email')) }" />
                            </div>
                            <div class="form-group">
                                <label>Contact Number <span class="required">*</span></label>
                                <input v-model="editCustomer.contact_number" type="text"
                                    placeholder="09xxxxxxxxx (11 digits)" @input="validateContactNumber($event, 'edit')"
                                    maxlength="11"
                                    :class="{ 'error-input': editErrors.some(e => e.includes('contact')) }" />
                            </div>
                            <div class="form-group">
                                <label>Customer Type</label>
                                <input type="text" :value="editCustomer.customer_type" disabled class="disabled-input" />
                                <small class="form-hint">Customer type cannot be changed</small>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button @click="closeEditModal" class="cancel-btn">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                            <button @click="updateCustomer" class="confirm-btn" :disabled="isUpdatingCustomer">
                                <i class="fas fa-spinner fa-spin" v-if="isUpdatingCustomer"></i>
                                <i class="fas fa-save" v-else></i>
                                {{ isUpdatingCustomer ? 'Updating...' : 'Update Customer' }}
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Add Customer Modal -->
                <div v-if="showAddModal" class="modal-overlay">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>Add New Walk-In Customer</h3>
                            <button @click="closeAddModal" class="close-btn">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body">
                            <!-- Error Messages for Add Modal -->
                            <div v-if="addErrors.length > 0" class="error-container">
                                <div class="error-message" v-for="error in addErrors" :key="error">
                                    <i class="fas fa-exclamation-circle"></i>
                                    {{ error }}
                                </div>
                            </div>

                            <!-- Profile Photo Upload -->
                            <div class="form-group">
                                <label>Profile Photo</label>
                                <div class="photo-upload-card">
                                    <div class="photo-section">
                                        <div class="photo-container">
                                            <img :src="photoPreview || '/default-profile.png'" alt="Profile Preview"
                                                class="profile-preview">
                                            <div class="photo-overlay">
                                                <i class="fas fa-camera"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="upload-section">
                                        <p class="upload-text">{{ photoPreview ? 'Change photo' : 'Add profile photo' }}</p>
                                        <div class="upload-buttons">
                                            <input type="file" ref="photoInput" @change="handlePhotoChange" accept="image/*"
                                                style="display: none">
                                            <button type="button" @click="$refs.photoInput.click()"
                                                class="photo-btn primary">
                                                <i class="fas fa-upload"></i> Choose Photo
                                            </button>
                                            <button type="button" @click="removePhoto" class="photo-btn secondary"
                                                v-if="photoPreview">
                                                <i class="fas fa-trash"></i> Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <small class="form-hint">Optional: Upload a profile photo for the customer (Max 5MB)</small>
                            </div>

                            <div class="form-group">
                                <label>Name <span class="required">*</span></label>
                                <input v-model="newCustomer.name" type="text" placeholder="Enter customer full name"
                                    :class="{ 'error-input': addErrors.some(e => e.includes('name')) }" />
                            </div>
                            <div class="form-group">
                                <label>Email <span class="required">*</span></label>
                                <input v-model="newCustomer.email" type="email" placeholder="Enter email address"
                                    :class="{ 'error-input': addErrors.some(e => e.includes('email')) }" />
                            </div>
                            <div class="form-group">
                                <label>Contact Number <span class="required">*</span></label>
                                <input v-model="newCustomer.contact_number" type="text"
                                    placeholder="09xxxxxxxxx (11 digits)" @input="validateContactNumber($event, 'add')"
                                    maxlength="11" :class="{ 'error-input': addErrors.some(e => e.includes('contact')) }" />
                            </div>
                            <div class="form-group">
                                <label>Customer Type</label>
                                <input type="text" value="Walk In" disabled class="disabled-input" />
                                <small class="form-hint">Walk-in customers are automatically set as this type</small>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button @click="closeAddModal" class="cancel-btn">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                            <button @click="addCustomer" class="confirm-btn" :disabled="isAddingCustomer">
                                <i class="fas fa-spinner fa-spin" v-if="isAddingCustomer"></i>
                                <i class="fas fa-plus" v-else></i>
                                {{ isAddingCustomer ? 'Adding...' : 'Add Customer' }}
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
import Pagination from '@/components/Pagination.vue';
import Swal from 'sweetalert2';

export default {
    components: {
        OwnerSidebar, OwnerNavbar,
        Pagination
    },
    data() {
        return {
            customers: [],
            filteredCustomers: [],
            customerStats: null,
            customerDetails: null,
            searchQuery: '',
            selectedCustomerType: '',
            loading: false,
            showDetailsModal: false,
            showAddModal: false,
            showEditModal: false,
            isAddingCustomer: false,
            isUpdatingCustomer: false,
            // Pagination
            currentPage: 1,
            totalPages: 1,
            totalCustomers: 0,
            limit: 10,
            // Add Customer Form
            newCustomer: {
                name: '',
                email: '',
                contact_number: ''
            },
            selectedPhoto: null,
            photoPreview: null,
            addErrors: [],
            // Edit Customer Form
            editCustomer: {
                id: null,
                name: '',
                email: '',
                contact_number: '',
                customer_type: '',
                profile_photo_url: ''
            },
            selectedEditPhoto: null,
            editPhotoPreview: null,
            editErrors: []
        };
    },
    computed: {
        paginatedCustomers() {
            // Since we're doing server-side pagination, return filtered customers as is
            return this.filteredCustomers;
        },
        visiblePages() {
            const pages = [];
            const start = Math.max(1, this.currentPage - 2);
            const end = Math.min(this.totalPages, this.currentPage + 2);

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
            return pages;
        }
    },
    async created() {
        await this.fetchCustomerStats();
        await this.fetchCustomers();
    },
    methods: {
        // Get proper image URL
        getImageUrl(photoUrl) {
            if (!photoUrl) return '/default-profile.png';
            if (photoUrl.startsWith('http')) return photoUrl;
            return `http://localhost:3000${photoUrl}`;
        },

        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },

        calculateAge(birthDate) {
            if (!birthDate) return 'Unknown';
            const today = new Date();
            const birth = new Date(birthDate);
            const ageInMonths = (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth());

            if (ageInMonths < 12) {
                return `${ageInMonths} months`;
            } else {
                const years = Math.floor(ageInMonths / 12);
                return `${years} year${years > 1 ? 's' : ''}`;
            }
        },

        // Photo handling for add customer
        handlePhotoChange(event) {
            const file = event.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) { // 5MB limit
                    this.addErrors.push('Photo size must be less than 5MB');
                    return;
                }

                this.selectedPhoto = file;
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.photoPreview = e.target.result;
                };
                reader.readAsDataURL(file);

                // Clear photo-related errors
                this.addErrors = this.addErrors.filter(error => !error.includes('Photo'));
            }
        },

        removePhoto() {
            this.selectedPhoto = null;
            this.photoPreview = null;
            if (this.$refs.photoInput) {
                this.$refs.photoInput.value = '';
            }
        },

        // Photo handling for edit customer
        handleEditPhotoChange(event) {
            const file = event.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) { // 5MB limit
                    this.editErrors.push('Photo size must be less than 5MB');
                    return;
                }

                this.selectedEditPhoto = file;
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.editPhotoPreview = e.target.result;
                };
                reader.readAsDataURL(file);

                // Clear photo-related errors
                this.editErrors = this.editErrors.filter(error => !error.includes('Photo'));
            }
        },

        removeEditPhoto() {
            this.selectedEditPhoto = null;
            this.editPhotoPreview = null;
            this.editCustomer.profile_photo_url = '';
            if (this.$refs.editPhotoInput) {
                this.$refs.editPhotoInput.value = '';
            }
        },

        async fetchCustomers() {
            this.loading = true;
            try {
                const token = localStorage.getItem('authToken');
                const params = new URLSearchParams({
                    page: this.currentPage,
                    limit: this.limit,
                    search: this.searchQuery,
                    customer_type: this.selectedCustomerType
                });

                const res = await axios.get(`http://localhost:3000/api/owner/customers?${params}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.customers = res.data.customers;
                this.filteredCustomers = res.data.customers;

                // Update pagination info
                this.currentPage = res.data.pagination.current_page;
                this.totalPages = res.data.pagination.total_pages;
                this.totalCustomers = res.data.pagination.total_customers;

            } catch (err) {
                console.error('Error fetching customers:', err);
                if (err.response?.status === 401) this.$router.push('/login');
                Swal.fire('Error', 'Failed to fetch customers', 'error');
            } finally {
                this.loading = false;
            }
        },

        async fetchCustomerStats() {
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get('http://localhost:3000/api/owner/customers/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                this.customerStats = res.data.stats;
            } catch (err) {
                console.error('Error fetching customer stats:', err);
            }
        },

        async filterCustomers() {
            // Reset to first page when filtering
            this.currentPage = 1;
            await this.fetchCustomers();
        },

        async changePage(page) {
            if (page >= 1 && page <= this.totalPages) {
                this.currentPage = page;
                await this.fetchCustomers();
            }
        },

        clearFilters() {
            this.searchQuery = '';
            this.selectedCustomerType = '';
            this.currentPage = 1;
            this.fetchCustomers();
        },

        async viewCustomerDetails(customerId) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get(`http://localhost:3000/api/owner/customers/${customerId}/details`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.customerDetails = res.data;
                console.log('Customer Details:', res.data); // ADD THIS LINE
                console.log('Total Spent:', res.data.customer.total_spent); // ADD THIS LINE
                this.showDetailsModal = true;
            } catch (err) {
                console.error('Error fetching customer details:', err);
                Swal.fire('Error', 'Failed to fetch customer details', 'error');
            }
        },

        closeDetailsModal() {
            this.showDetailsModal = false;
            this.customerDetails = null;
        },

        // Edit customer functions
        startEditCustomer() {
            if (!this.customerDetails) return;

            this.editCustomer = {
                id: this.customerDetails.customer.id,
                name: this.customerDetails.customer.name,
                email: this.customerDetails.customer.email,
                contact_number: this.customerDetails.customer.contact_number,
                customer_type: this.customerDetails.customer.customer_type,
                profile_photo_url: this.customerDetails.customer.profile_photo_url
            };

            this.showEditModal = true;
        },

        closeEditModal() {
            this.showEditModal = false;
            this.editCustomer = {
                id: null,
                name: '',
                email: '',
                contact_number: '',
                customer_type: '',
                profile_photo_url: ''
            };
            this.selectedEditPhoto = null;
            this.editPhotoPreview = null;
            this.clearErrors('edit');
        },

        async updateCustomer() {
            // Clear previous errors
            this.clearErrors('edit');

            // Validate form
            if (!this.validateEditForm()) {
                return;
            }

            this.isUpdatingCustomer = true;

            try {
                const token = localStorage.getItem('authToken');
                const formData = new FormData();

                formData.append('name', this.editCustomer.name);
                formData.append('email', this.editCustomer.email);
                formData.append('contact_number', this.editCustomer.contact_number);

                if (this.selectedEditPhoto) {
                    formData.append('profile_photo', this.selectedEditPhoto);
                } else if (!this.editCustomer.profile_photo_url && !this.editPhotoPreview) {
                    formData.append('remove_photo', 'true');
                }

                await axios.put(`http://localhost:3000/api/owner/customers/${this.editCustomer.id}`, formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                this.showEditModal = false;
                this.showDetailsModal = false;

                // Refresh customer list and stats
                await this.fetchCustomerStats();
                await this.fetchCustomers();

                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Customer updated successfully!',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#28a745';
                        toast.style.color = '#fff';
                    },
                });
            } catch (err) {
                console.error('Error updating customer:', err);
                const errorMessage = err.response?.data?.message || 'Failed to update customer';

                if (errorMessage.toLowerCase().includes('email')) {
                    this.editErrors.push('Email is already in use by another customer');
                } else {
                    this.editErrors.push(errorMessage);
                }
            } finally {
                this.isUpdatingCustomer = false;
            }
        },

        // Delete customer functions
        async confirmDeleteCustomer() {
            if (!this.customerDetails) return;

            const result = await Swal.fire({
                title: 'Delete Customer?',
                html: `
                    <div style="text-align: left; margin: 1rem 0;">
                        <p><strong>Are you sure you want to delete this customer?</strong></p>
                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                            <p style="margin: 0.5rem 0;"><strong>Customer:</strong> ${this.customerDetails.customer.name}</p>
                            <p style="margin: 0.5rem 0;"><strong>Email:</strong> ${this.customerDetails.customer.email}</p>
                            <p style="margin: 0.5rem 0;"><strong>Total Pets:</strong> ${this.customerDetails.customer.total_pets}</p>
                        </div>
                        <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                            <p style="margin: 0; color: #856404;"><strong>⚠️ Warning:</strong></p>
                            <ul style="margin: 0.5rem 0; color: #856404;">
                                <li>This action cannot be undone</li>
                                <li>All customer data will be permanently deleted</li>
                                <li>Associated pets and appointment history will be removed</li>
                                <li>Any pending appointments will be cancelled</li>
                            </ul>
                        </div>
                    </div>
                `,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc3545',
                cancelButtonColor: '#6c757d',
                confirmButtonText: 'Yes, Delete Customer',
                cancelButtonText: 'Cancel',
                width: '600px',
                customClass: {
                    popup: 'delete-customer-popup'
                }
            });

            if (result.isConfirmed) {
                await this.deleteCustomer();
            }
        },

        async deleteCustomer() {
            try {
                const token = localStorage.getItem('authToken');
                await axios.delete(`http://localhost:3000/api/owner/customers/${this.customerDetails.customer.id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.showDetailsModal = false;

                // Refresh customer list and stats
                await this.fetchCustomerStats();
                await this.fetchCustomers();

                // Updated to use the toast-style notification
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Customer deleted successfully!',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#28a745';
                        toast.style.color = '#fff';
                    },
                });
            } catch (err) {
                console.error('Error deleting customer:', err);
                const errorMessage = err.response?.data?.message || 'Failed to delete customer';
                Swal.fire('Error', errorMessage, 'error');
            }
        },

        // Clear errors
        clearErrors(type = 'both') {
            if (type === 'add' || type === 'both') {
                this.addErrors = [];
            }
            if (type === 'edit' || type === 'both') {
                this.editErrors = [];
            }
        },

        // Validate contact number (11 digits, numbers only)
        validateContactNumber(event, type) {
            const value = event.target.value.replace(/\D/g, ''); // Remove non-digits

            if (type === 'add') {
                this.newCustomer.contact_number = value;
            } else if (type === 'edit') {
                this.editCustomer.contact_number = value;
            }

            // Clear contact-related errors when user starts typing
            this.clearContactErrors(type);
        },
        formatCurrency(amount) {
            const num = parseFloat(amount) || 0;
            return num.toFixed(2);
        },
        clearContactErrors(type) {
            if (type === 'add') {
                this.addErrors = this.addErrors.filter(error => !error.includes('contact'));
            } else if (type === 'edit') {
                this.editErrors = this.editErrors.filter(error => !error.includes('contact'));
            }
        },

        // Validate add form data
        validateAddForm() {
            this.addErrors = [];

            if (!this.newCustomer.name.trim()) {
                this.addErrors.push('Name is required');
            }

            if (!this.newCustomer.email.trim()) {
                this.addErrors.push('Email is required');
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.newCustomer.email)) {
                this.addErrors.push('Please enter a valid email address');
            }

            if (!this.newCustomer.contact_number) {
                this.addErrors.push('Contact number is required');
            } else if (this.newCustomer.contact_number.length !== 11) {
                this.addErrors.push('Contact number must be exactly 11 digits');
            } else if (!/^09\d{9}$/.test(this.newCustomer.contact_number)) {
                this.addErrors.push('Contact number must start with 09 and be 11 digits');
            }

            return this.addErrors.length === 0;
        },

        // Validate edit form data
        validateEditForm() {
            this.editErrors = [];

            if (!this.editCustomer.name.trim()) {
                this.editErrors.push('Name is required');
            }

            if (!this.editCustomer.email.trim()) {
                this.editErrors.push('Email is required');
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.editCustomer.email)) {
                this.editErrors.push('Please enter a valid email address');
            }

            if (!this.editCustomer.contact_number) {
                this.editErrors.push('Contact number is required');
            } else if (this.editCustomer.contact_number.length !== 11) {
                this.editErrors.push('Contact number must be exactly 11 digits');
            } else if (!/^09\d{9}$/.test(this.editCustomer.contact_number)) {
                this.editErrors.push('Contact number must start with 09 and be 11 digits');
            }

            return this.editErrors.length === 0;
        },

        async addCustomer() {
            // Clear previous errors
            this.clearErrors('add');

            // Validate form
            if (!this.validateAddForm()) {
                return; // Stop if validation fails
            }

            this.isAddingCustomer = true;

            try {
                const token = localStorage.getItem('authToken');
                const formData = new FormData();

                formData.append('name', this.newCustomer.name);
                formData.append('email', this.newCustomer.email);
                formData.append('contact_number', this.newCustomer.contact_number);

                if (this.selectedPhoto) {
                    formData.append('profile_photo', this.selectedPhoto);
                }

                await axios.post('http://localhost:3000/api/owner/customers', formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                this.showAddModal = false;
                this.newCustomer = {
                    name: '',
                    email: '',
                    contact_number: ''
                };
                this.selectedPhoto = null;
                this.photoPreview = null;

                // Refresh customer list and stats
                await this.fetchCustomerStats();
                await this.fetchCustomers();

                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Walk-in customer added successfully!',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#28a745';
                        toast.style.color = '#fff';
                    },
                });
            } catch (err) {
                console.error('Error adding customer:', err);
                const errorMessage = err.response?.data?.message || 'Failed to add customer';

                // Show error in modal instead of SweetAlert
                if (errorMessage.toLowerCase().includes('email')) {
                    this.addErrors.push('Email is already in use');
                } else {
                    this.addErrors.push(errorMessage);
                }
            } finally {
                this.isAddingCustomer = false;
            }
        },

        closeAddModal() {
            this.showAddModal = false;
            this.newCustomer = {
                name: '',
                email: '',
                contact_number: ''
            };
            this.selectedPhoto = null;
            this.photoPreview = null;
            if (this.$refs.photoInput) {
                this.$refs.photoInput.value = '';
            }
            this.clearErrors('add');
        }
    }
};
</script>
<style scoped>
@import "@/assets/css/owner/views/customers.css";
</style>