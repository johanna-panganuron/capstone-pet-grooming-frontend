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
                                <span class="customer-type" :class="customer.customer_type.toLowerCase().replace(' ', '-')">
                                    {{ customer.customer_type }}
                                </span>
                            </td>
                            <td>
                                <span class="pet-count">{{ customer.total_pets }}</span>
                            </td>
                           
                            <td>{{ formatDate(customer.created_at) }}</td>
                            <td>
                                <div class="action-buttons">
                                    <button @click="viewCustomerDetails(customer.id)" class="view-btn" title="View Details">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Pagination Component -->
            <Pagination 
                v-if="totalPages > 1"
                :totalItems="totalCustomers"
                :itemsPerPage="limit" 
                :currentPage="currentPage"
                itemLabel="customers"
                @page-changed="changePage"
            />

            <!-- Empty State -->
            <div v-if="filteredCustomers.length === 0 && !loading" class="empty-state">
                <div class="empty-state-content">
                    <img src="/customer.png" alt="No Customers" class="empty-icon" />
                    <h2 class="title">No Customers Found</h2>
                    <p class="subtitle">
                        {{ searchQuery || selectedCustomerType ? 'No matching customers found with current filters' : 'Your customers will appear here once they register or visit your business' }}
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
                                        <span class="stat-value">₱{{ formatCurrency(customerDetails.customer.total_spent) }}</span>
                                        <span class="stat-label">Total Spent</span>
                                    </div>
                                    <div class="stat-item">
                                        <i class="fas fa-calendar"></i>
                                        <span class="stat-value">{{ formatDate(customerDetails.customer.created_at) }}</span>
                                        <span class="stat-label">Joined Date</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Pets Section -->
                            <div class="details-section">
                                <div class="section-header">
                                    <h4><i class="fas fa-paw"></i> Registered Pets ({{ customerDetails.pets.length }})</h4>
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
                                                    <i class="fas fa-birthday-cake"></i> {{ calculateAge(pet.birth_date) }}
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
                                        <button type="button" @click="$refs.editPhotoInput.click()" class="photo-btn primary">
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
                            <input 
                                v-model="editCustomer.contact_number" 
                                type="text" 
                                placeholder="09xxxxxxxxx (11 digits)" 
                                @input="validateContactNumber($event, 'edit')"
                                maxlength="11"
                                :class="{ 'error-input': editErrors.some(e => e.includes('contact')) }" 
                            />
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
                                        <img :src="photoPreview || '/default-profile.png'" alt="Profile Preview" class="profile-preview">
                                        <div class="photo-overlay">
                                            <i class="fas fa-camera"></i>
                                        </div>
                                    </div>
                                </div>
                                <div class="upload-section">
                                    <p class="upload-text">{{ photoPreview ? 'Change photo' : 'Add profile photo' }}</p>
                                    <div class="upload-buttons">
                                        <input type="file" ref="photoInput" @change="handlePhotoChange" 
                                            accept="image/*" style="display: none">
                                        <button type="button" @click="$refs.photoInput.click()" class="photo-btn primary">
                                            <i class="fas fa-upload"></i> Choose Photo
                                        </button>
                                        <button type="button" @click="removePhoto" class="photo-btn secondary" v-if="photoPreview">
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
                            <input 
                                v-model="newCustomer.contact_number" 
                                type="text" 
                                placeholder="09xxxxxxxxx (11 digits)" 
                                @input="validateContactNumber($event, 'add')"
                                maxlength="11"
                                :class="{ 'error-input': addErrors.some(e => e.includes('contact')) }" 
                            />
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
    .customer-layout {
        display: flex;
        min-height: 100vh;
    }

    .content-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    margin-left: 250px;
    transition: margin-left 0.3s ease;
}

.main-content {
    flex: 1;
    padding: 2rem;
    background: #f8f9fa;
    padding-top: 100px;
    max-width: 100%;
    overflow-x: hidden;
}
    .customer-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }

    .customer-header h1 {
        font-size: 1.6rem;
        color: var(--primary);
        margin: 0;
    }

    .header-actions {
        display: flex;
        gap: 1rem;
        align-items: center;
    }

    .filter-add-row {
        display: flex;
        gap: 1rem;
        align-items: center;
    }

    .search-container {
        position: relative;
        flex: 1;
        max-width: 300px;
    }

    .search-icon {
        position: absolute;
        left: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: #718096;
    }

    .search-input {
        width: 100%;
        padding: 0.6rem 1.2rem 0.6rem 2.5rem;
        border: 1px solid #cbd5e0;
        border-radius: 8px;
        font-size: 0.9rem;
        transition: all 0.3s ease;
    }

    .search-input:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    }

    .filter-container {
        min-width: 150px;
    }

    .filter-select {
    padding: 0.6rem 2rem 0.6rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.9rem;
  background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  cursor: pointer;
  height: 45px;
  min-width: 150px;
  box-sizing: border-box;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

    .filter-select:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    }

    .add-customer-btn {
        background: var(--primary);
        color: white;
        border: none;
        padding: 0.6rem 1.2rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.3s ease;
        height: 45px;
        font-size: 0.9rem;
        white-space: nowrap;
    }

    .add-customer-btn:hover {
        background: var(--primary-hover);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(107, 70, 193, 0.3);
    }

    /* Stats Grid */
    .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
    }

    .stat-card {
        background: white;
        padding: 1.5rem;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        display: flex;
        align-items: center;
        gap: 1rem;
        transition: all 0.3s ease;
    }

    .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .stat-icon {
        width: 50px;
        height: 50px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;

    }

    .stat-icon.total {  background: #f3e5f5;
  color: var(--primary); }
    .stat-icon.online { background: #e8f5e8;
  color: #2e7d32; }
    .stat-icon.walkin {  background: #fff3e0;
  color: #f57c00; }
    .stat-icon.new {  background: #e3f2fd;
  color: #1976d2; }

    .stat-content h3 {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--primary);
        margin: 0;
    }

    .stat-content p {
        font-size: 0.9rem;
        color: #718096;
        margin: 0;
    }

    /* Table Styles */
    .table-responsive {
        overflow-x: auto;
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        margin-bottom: 2rem;
    }

    .customer-table {
        width: 100%;
        border-collapse: collapse;
    }

    .customer-table th,
    .customer-table td {
        padding: 1rem;
        text-align: left;
        border-bottom: 1px solid #e2e8f0;
    }

    .customer-table th {
        font-weight: 600;
        color: var(--primary);
        background: #f7fafc;
    }

    .customer-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .profile-img {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        object-fit: cover;
    }

    .customer-type {
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .customer-type.online {
        background: #c6f6d5;
        color: #276749;
    }

    .customer-type.walk-in {
        background: #feebc8;
        color: #b7791f;
    }

    .pet-count, .visit-count {
        font-weight: 600;
        color: var(--primary);
    }

    .action-buttons {
        display: flex;
        gap: 0.5rem;
    }

    .view-btn {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        border: none;
        background: #e2e8f0;
        color: #2d3748;
    }

    .view-btn:hover {
        background: #cbd5e0;
        transform: translateY(-1px);
    }

    /* Pagination */
    .pagination-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        border-radius: 12px;
    }

    .pagination-info {
        color: #718096;
        font-size: 0.9rem;
    }

    .pagination-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .pagination-btn {
        width: 36px;
        height: 36px;
        border: 1px solid #cbd5e0;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .pagination-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .pagination-btn:hover:not(:disabled) {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
    }

    .page-numbers {
        display: flex;
        gap: 0.25rem;
    }

    .page-btn {
        width: 36px;
        height: 36px;
        border: 1px solid #cbd5e0;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.9rem;
    }

    .page-btn.active {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
    }

    .page-btn:not(.active):hover {
        background: #f7fafc;
    }

    /* Empty State */
    .empty-state {
        flex: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 400px;
        padding: 3rem 2rem;
    }

    .empty-state-content {
        text-align: center;
        max-width: 450px;
    }

    .empty-icon {
        width: 180px;
        height: 180px;
        filter: grayscale(20%);
    }

    .empty-state-content .title {
        font-size: 1.5rem;
        color: var(--primary);
        margin-bottom: 0.5rem;
        font-weight: 600;
    }

    .empty-state-content .subtitle {
        color: #636e72;
        margin-bottom: 2rem;
        line-height: 1.5;
    }

    .primary-btn {
        background: var(--primary);
        color: white;
        border: none;
        padding: 0.75rem 1.5rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.3s ease;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
    }

    .primary-btn:hover {
        background: var(--primary-hover);
        transform: translateY(-1px);
    }

    /* Loading State */
    .loading-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 400px;
        color: #718096;
    }

    .loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid #e2e8f0;
        border-top: 3px solid var(--primary);
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    /* Modal Styles */
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1200;
    }

    .modal-content {
        background: white;
        border-radius: 12px;
        width: 100%;
        max-width: 600px;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }

    .large-modal {
        max-width: 1000px;
    }

    .modal-header {
        padding: 1.5rem;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .modal-header h3 {
        margin: 0;
        font-size: 1.25rem;
        color: var(--primary);
    }

    .close-btn {
        background: none;
        border: none;
        font-size: 1.25rem;
        cursor: pointer;
        color: #718096;
        padding: 0.25rem;
        transition: all 0.3s ease;
        border-radius: 4px;
    }

    .close-btn:hover {
        color: #2d3748;
        background: #f7fafc;
    }

    /* Header buttons for customer details modal */
    .header-buttons {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .edit-btn {
        background: #48bb78;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.3s ease;
    }

    .edit-btn:hover {
        background: #38a169;
        transform: translateY(-1px);
    }

    .delete-btn {
        background: #e53e3e;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.3s ease;
    }

    .delete-btn:hover {
        background: #c53030;
        transform: translateY(-1px);
    }

    .modal-body {
        padding: 1.5rem;
    }

    .modal-footer {
        padding: 1.5rem;
        border-top: 1px solid #e2e8f0;
        display: flex;
        justify-content: flex-end;
        gap: 1rem;
    }

    /* Photo Upload Styles - New Card Design */
    .photo-upload-card {
        border: 2px solid #e2e8f0;
        border-radius: 12px;
        padding: 1.5rem;
        background: white;
        transition: all 0.3s ease;
    }

    .photo-upload-card:hover {
        border-color: var(--primary);
        box-shadow: 0 4px 12px rgba(107, 70, 193, 0.1);
    }

    .photo-section {
        display: flex;
        justify-content: center;
        margin-bottom: 1rem;
    }

    .photo-container {
        position: relative;
        width: 100px;
        height: 100px;
        border-radius: 50%;
        overflow: hidden;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .photo-container:hover {
        transform: scale(1.05);
    }

    .photo-container:hover .photo-overlay {
        opacity: 1;
    }

    .profile-preview {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 50%;
    }

    .photo-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: all 0.3s ease;
        border-radius: 50%;
    }

    .photo-overlay i {
        color: white;
        font-size: 1.5rem;
    }

    .upload-section {
        text-align: center;
    }

    .upload-text {
        color: #718096;
        margin: 0 0 1rem 0;
        font-size: 0.9rem;
    }

    .upload-buttons {
        display: flex;
        gap: 0.5rem;
        justify-content: center;
        flex-wrap: wrap;
    }

    .photo-btn {
        padding: 0.5rem 1rem;
        border-radius: 8px;
        border: none;
        cursor: pointer;
        font-size: 0.85rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.3s ease;
        min-width: 100px;
        justify-content: center;
    }

    .photo-btn.primary {
        background: var(--primary);
        color: white;
    }

    .photo-btn.primary:hover {
        background: var(--primary-hover);
        transform: translateY(-1px);
    }

    .photo-btn.secondary {
        background: #f7fafc;
        color: #e53e3e;
        border: 1px solid #e53e3e;
    }

    .photo-btn.secondary:hover {
        background: #e53e3e;
        color: white;
        transform: translateY(-1px);
    }

    /* Form Styles */
    .form-group {
        margin-bottom: 1.5rem;
    }

    .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: #4a5568;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #cbd5e0;
        border-radius: 6px;
        font-size: 1rem;
        transition: all 0.3s ease;
        box-sizing: border-box;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
        border-color: var(--primary);
        outline: none;
        box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    }

    .disabled-input {
        background-color: #f7fafc !important;
        color: #718096 !important;
        cursor: not-allowed !important;
    }

    .required {
        color: #e53e3e;
        font-weight: bold;
    }

    .form-hint {
        display: block;
        margin-top: 0.25rem;
        font-size: 0.8rem;
        color: #718096;
        font-style: italic;
    }

    /* Error Message Styles */
    .error-container {
        margin-bottom: 1.5rem;
    }

    .error-message {
        background: #fee;
        color: #c53030;
        padding: 0.75rem 1rem;
        border-radius: 6px;
        border-left: 4px solid #e53e3e;
        margin-bottom: 0.5rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9rem;
    }

    .error-message i {
        color: #e53e3e;
    }

    .error-input {
        border-color: #e53e3e !important;
        box-shadow: 0 0 0 3px rgba(229, 62, 62, 0.1) !important;
    }

    .cancel-btn {
        background: #e2e8f0;
        color: #4a5568;
        border: none;
        padding: 0.75rem 1.5rem;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .cancel-btn:hover {
        background: #cbd5e0;
        transform: translateY(-1px);
    }

    .confirm-btn {
        background: var(--primary);
        color: white;
        border: none;
        padding: 0.75rem 1.5rem;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 140px;
        justify-content: center;
    }

    .confirm-btn:hover:not(:disabled) {
        background: var(--primary-hover);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(107, 70, 193, 0.3);
    }

    .confirm-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
        transform: none;
    }

    /* Customer Details Modal */
    .customer-details-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        margin-bottom: 2rem;
    }

    .details-section {
        background: #f8f9fa;
        border-radius: 12px;
        padding: 1.5rem;
    }

    .details-section.full-width {
        grid-column: 1 / -1;
    }

    .section-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1.5rem;
        padding-bottom: 0.75rem;
        border-bottom: 2px solid #e2e8f0;
    }

    .section-header h4 {
        color: var(--primary);
        margin: 0;
        font-size: 1.1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .customer-profile {
        display: flex;
        gap: 1rem;
        align-items: flex-start;
        margin-bottom: 2rem;
    }

    .large-profile-img {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        object-fit: cover;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .profile-info h3 {
        color: var(--primary);
        margin: 0 0 0.5rem 0;
        font-size: 1.25rem;
    }

    .customer-email {
        color: #718096;
        margin: 0 0 0.25rem 0;
        font-size: 0.9rem;
    }

    .customer-contact {
        color: #718096;
        margin: 0 0 0.75rem 0;
        font-size: 0.9rem;
    }

    .customer-type-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .customer-type-badge.online {
        background: #c6f6d5;
        color: #276749;
    }

    .customer-type-badge.walk-in {
        background: #feebc8;
        color: #b7791f;
    }

    .customer-stats {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
    }

    .stat-item {
        background: white;
        padding: 1rem;
        border-radius: 8px;
        text-align: center;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .stat-item i {
        color: var(--primary);
        font-size: 1.25rem;
        margin-bottom: 0.5rem;
    }

    .stat-value {
        display: block;
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--primary);
        margin-bottom: 0.25rem;
    }

    .stat-label {
        display: block;
        font-size: 0.8rem;
        color: #718096;
    }

    /* Pets Section */
    .pets-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 1rem;
    }

    .pet-card {
        background: white;
        border-radius: 12px;
        padding: 1rem;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease;
    }

    .pet-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .pet-photo {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        object-fit: cover;
        margin-bottom: 1rem;
        border: 2px solid #e2e8f0;
    }

    .pet-info h5 {
        color: var(--primary);
        margin: 0 0 0.5rem 0;
        font-size: 1.1rem;
    }

    .pet-breed {
        color: #718096;
        margin: 0 0 0.75rem 0;
        font-size: 0.9rem;
    }

    .pet-details {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }

    .pet-detail {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8rem;
        color: #718096;
    }

    .pet-detail i {
        color: var(--primary);
        width: 12px;
    }

    .no-pets {
        text-align: center;
        color: #718096;
        padding: 2rem;
    }

    .no-pets i {
        font-size: 2rem;
        color: #cbd5e0;
        margin-bottom: 0.5rem;
    }

    /* Appointments Section */
    .appointments-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .appointment-item {
        background: white;
        border-radius: 8px;
        padding: 1rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .appointment-date {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 80px;
    }

    .appointment-date .date {
        font-weight: 600;
        color: var(--primary);
        font-size: 0.9rem;
    }

    .appointment-date .time {
        font-size: 0.8rem;
        color: #718096;
    }

    .appointment-details {
        flex: 1;
    }

    .appointment-details h6 {
        margin: 0 0 0.25rem 0;
        color: var(--primary);
    }

    .appointment-details p {
        margin: 0;
        color: #718096;
        font-size: 0.9rem;
    }

    .status-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-badge.completed {
        background: #c6f6d5;
        color: #276749;
    }

    .status-badge.pending {
        background: #feebc8;
        color: #b7791f;
    }

    .status-badge.cancelled {
        background: #fed7d7;
        color: #c53030;
    }

    /* Custom SweetAlert Styles */
    :global(.delete-customer-popup) {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    :global(.delete-customer-popup .swal2-html-container) {
        text-align: left !important;
        line-height: 1.5;
    }

    :global(.delete-customer-popup .swal2-html-container p) {
        margin: 0.5rem 0;
    }

    :global(.delete-customer-popup .swal2-html-container ul) {
        padding-left: 1.5rem;
        margin: 0.5rem 0;
    }

    :global(.delete-customer-popup .swal2-html-container li) {
        margin: 0.25rem 0;
    }

    /* Mobile Responsive Styles */
    @media (max-width: 900px) {
        .content-wrapper {
        margin-left: 0;
        width: 100%;
    }

    .main-content {
        margin-left: 0;
        width: 100%;
        padding-top: 4rem;
    }

    .customer-header {
        flex-direction: column;
        gap: 1rem;
    }

    .header-actions {
        width: 100%;
        flex-direction: column;
    }

    .search-container {
        width: 100%;
        max-width: none;
    }

    .filter-add-row {
        display: flex;
        gap: 0.75rem;
        width: 100%;
    }

    .filter-container {
        flex: 1;
        min-width: 0;
    }

    .filter-select {
        width: 100%;
    }

    .add-customer-btn {
        flex-shrink: 0;
        padding: 0.6rem 0.8rem;
        font-size: 0.8rem;
        white-space: nowrap;
    }

        .stats-grid {
            grid-template-columns: repeat(2, 1fr);
        }

        .customer-details-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
        }

        .customer-stats {
            grid-template-columns: repeat(2, 1fr);
        }

        .pets-grid {
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        }

        .header-buttons {
            flex-wrap: wrap;
            gap: 0.5rem;
        }

        .edit-btn, .delete-btn {
            padding: 0.4rem 0.8rem;
            font-size: 0.8rem;
            flex: 1;
            min-width: 80px;
        }

        /* Modal footer improvements for mobile */
        .modal-footer {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.75rem;
        }

        .modal-footer .cancel-btn,
        .modal-footer .confirm-btn {
            margin: 0;
        }
    }

    @media (max-width: 600px) {
        .main-content {
            padding: 1rem;
            padding-top: 4rem;
        }

        /* Keep filter and add button side by side on mobile */
        .header-actions {
            display: grid;
            grid-template-columns: 1fr;
            grid-template-rows: auto auto;
            gap: 0.75rem;
        }

        .search-container {
            grid-column: 1;
            grid-row: 1;
        }

        .filter-add-row {
            grid-column: 1;
            grid-row: 2;
            display: flex;
            gap: 0.75rem;
        }

        .filter-container {
            flex: 1;
            min-width: 0;
        }

        .add-customer-btn {
            flex-shrink: 0;
            white-space: nowrap;
        }

        .stats-grid {
            grid-template-columns: 1fr;
        }

        .customer-table th,
        .customer-table td {
            padding: 0.75rem 0.5rem;
            font-size: 0.9rem;
        }

        .profile-img {
            width: 32px;
            height: 32px;
        }

        .modal-content {
            margin: 1rem;
            max-width: calc(100% - 2rem);
        }

        /* Better mobile modal header */
        .modal-header {
            padding: 1rem;
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
        }

        .modal-header h3 {
            width: 100%;
        }

        .header-buttons {
            width: 100%;
            display: grid;
            grid-template-columns: 1fr 1fr auto;
            gap: 0.5rem;
            align-items: center;
        }

        .close-btn {
            grid-column: 3;
            justify-self: end;
        }

        /* Customer profile mobile layout */
        .customer-profile {
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 1rem;
        }

        .large-profile-img {
            width: 100px;
            height: 100px;
        }

        .customer-stats {
            grid-template-columns: 1fr;
            gap: 0.75rem;
        }

        .stat-item {
            padding: 0.75rem;
        }

        /* Pets section mobile improvements */
        .pets-grid {
            grid-template-columns: 1fr;
            gap: 0.75rem;
        }

        .pet-card {
            padding: 1rem;
            display: flex;
            align-items: center;
            gap: 1rem;
            text-align: left;
        }

        .pet-photo {
            width: 50px;
            height: 50px;
            margin-bottom: 0;
            flex-shrink: 0;
        }

        .pet-info {
            flex: 1;
        }

        .pet-info h5 {
            font-size: 1rem;
            margin-bottom: 0.25rem;
        }

        .pet-breed {
            font-size: 0.8rem;
            margin-bottom: 0.5rem;
        }

        .pet-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.25rem;
        }

        .pet-detail {
            font-size: 0.75rem;
        }

        /* Appointments mobile layout */
        .appointment-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
        }

        .appointment-date {
            flex-direction: row;
            gap: 1rem;
            min-width: auto;
            align-self: stretch;
            justify-content: space-between;
        }

        .appointment-details h6 {
            font-size: 0.9rem;
        }

        .appointment-details p {
            font-size: 0.8rem;
        }

        .pagination-container {
            flex-direction: column;
            gap: 1rem;
            text-align: center;
        }

        /* Photo upload mobile design */
        .photo-upload-card {
            padding: 1rem;
        }

        .photo-container {
            width: 80px;
            height: 80px;
        }

        .upload-buttons {
            flex-direction: column;
            gap: 0.5rem;
        }

        .photo-btn {
            width: 100%;
            min-width: auto;
        }
    }

    /* Extra small screens */
    @media (max-width: 480px) {
        .search-input, .filter-select {
            font-size: 16px; /* Prevents zoom on iOS */
        }
        
        .customer-table {
            font-size: 0.8rem;
        }
        
        .modal-body {
            padding: 1rem;
        }
        
        .modal-footer {
            padding: 1rem;
            gap: 0.5rem;
        }

        /* Ensure buttons stay side by side even on very small screens */
        .filter-add-row {
            gap: 0.5rem;
        }

        .add-customer-btn {
            padding: 0.6rem 0.7rem;
            font-size: 0.75rem;
        }

        .filter-select {
            font-size: 0.85rem;
            padding: 0.6rem 0.5rem;
        }

        /* Photo upload extra small screens */
        .photo-container {
            width: 70px;
            height: 70px;
        }

        .photo-overlay i {
            font-size: 1.2rem;
        }

        /* Pet cards for very small screens */
        .pet-card {
            flex-direction: column;
            text-align: center;
            gap: 0.75rem;
        }

        .pet-info {
            width: 100%;
        }

        .pet-details {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.25rem;
        }
    }
    </style>