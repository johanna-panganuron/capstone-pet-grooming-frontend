<!-- src\views\owner\Staff.vue -->
<template>
    <div class="staff-layout">
        <OwnerSidebar />

        <div class="content-wrapper">
            <OwnerNavbar />

            <div class="main-content">
                <div class="staff-header">
                    <h1>Staff Management</h1>
                    <div class="header-actions">
                        <div class="search-container">
                            <i class="fas fa-search search-icon"></i>
                            <input v-model="searchQuery" type="text" placeholder="Search staff..." class="search-input"
                                @input="filterStaff">
                        </div>
                        <div class="filter-container">
                            <select v-model="selectedStaffType" @change="filterStaff" class="filter-select">
                                <option value="">All Staff Types</option>
                                <option value="Receptionist">Receptionist</option>
                                <option value="Groomer">Groomer</option>
                            </select>
                            <button @click="showAddModal = true" class="add-staff-btn">
                                <i class="fas fa-plus"></i> <span>Add Staff</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Staff Cards -->
                <div class="staff-cards-container" v-if="filteredStaff.length > 0">
                    <div v-for="staff in paginatedStaff" :key="staff.id" class="staff-card">
                        <div class="card-header">
                            <div class="staff-info">
                                <img :src="getImageUrl(staff.profile_photo_url)" alt="Profile" class="profile-img">
                                <div class="staff-details">
                                    <h3 class="staff-name">{{ staff.name }}</h3>
                                    <p class="staff-email">{{ staff.email }}</p>
                                    <div class="staff-badges">
                                        <span class="staff-type" :class="staff.staff_type.toLowerCase()">
                                            {{ staff.staff_type }}
                                        </span>
                                        <span class="status-badge" :class="staff.status.toLowerCase()">
                                            {{ staff.status }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="card-body">
                            <div class="info-row">
                                <div class="info-item">
                                    <i class="fas fa-phone"></i>
                                    <span>{{ staff.contact_number }}</span>
                                </div>
                                <div class="info-item">
                                    <i class="fas fa-calendar-plus"></i>
                                    <span>Joined {{ formatDate(staff.created_at) }}</span>
                                </div>
                            </div>
                        </div>

                        <div class="card-footer">
                            <div class="action-buttons">
                                <button @click="editStaff(staff)" class="edit-btn">
                                    <i class="fas fa-edit"></i>
                                    <span>Edit</span>
                                </button>
                                <button @click="updateStaffStatus(staff.id, 'Fired')" class="fire-btn"
                                    v-if="staff.status !== 'Fired'">
                                    <i class="fas fa-user-slash"></i>
                                    <span>Fire</span>
                                </button>
                                <button @click="updateStaffStatus(staff.id, 'Active')" class="activate-btn"
                                    v-if="staff.status === 'Fired'">
                                    <i class="fas fa-user-check"></i>
                                    <span>Activate</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <Pagination v-if="filteredStaff.length > 0" :total-items="filteredStaff.length"
                    :items-per-page="itemsPerPage" :current-page="currentPage" :item-label="'staff members'"
                    @page-changed="onPageChanged" />


                <!-- Empty State -->
                <div v-if="filteredStaff.length === 0" class="empty-state">
                    <div class="empty-state-content">
                        <img src="/staff.png" alt="No Staff" class="empty-icon" />
                        <h2 class="title">No Staff Members Found</h2>
                        <p class="subtitle">
                            {{ searchQuery || selectedStaffType ? 'No matching staff found' : 'Add your first staff member to manage your business' }}
                        </p>
                        <button @click="showAddModal = true" class="primary-btn">
                            <i class="fas fa-plus"></i> Add First Staff
                        </button>
                    </div>
                </div>

                <!-- Add Staff Modal -->
                <div v-if="showAddModal" class="modal-overlay">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>Add New Staff</h3>
                            <button @click="closeModal" class="close-btn">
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

                            <div class="form-group">
                                <label>Name <span class="required">*</span></label>
                                <input v-model="newStaff.name" type="text" placeholder="Enter full name"
                                    :class="{ 'error-input': addErrors.some(e => e.includes('name')) }" />
                            </div>
                            <div class="form-group">
                                <label>Email <span class="required">*</span></label>
                                <input v-model="newStaff.email" type="email" placeholder="Enter email address"
                                    :class="{ 'error-input': addErrors.some(e => e.includes('email')) }" />
                            </div>
                            <div class="form-group" v-if="newStaff.staff_type === 'Receptionist'">
                                <label>Password <span class="required">*</span></label>
                                <input v-model="newStaff.password" type="password"
                                    placeholder="Enter password (min 6 characters)"
                                    :class="{ 'error-input': addErrors.some(e => e.includes('password')) }" />
                            </div>
                            <div class="form-group">
                                <label>Contact Number <span class="required">*</span></label>
                                <input v-model="newStaff.contact_number" type="text" placeholder="09xxxxxxxxx (11 digits)"
                                    @input="validateContactNumber($event, 'add')" maxlength="11"
                                    :class="{ 'error-input': addErrors.some(e => e.includes('contact')) }" />
                            </div>
                            <div class="form-group">
                                <label>Staff Type <span class="required">*</span></label>
                                <select v-model="newStaff.staff_type" @change="onStaffTypeChange">
                                    <option value="Receptionist">Receptionist</option>
                                    <option value="Groomer">Groomer</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Staff Photo</label>
                                <div class="image-upload-container">
                                    <label class="image-upload-label">
                                        <input type="file" @change="handleFileUpload" accept="image/*" ref="fileInput"
                                            class="file-input">
                                        <div class="upload-placeholder" v-if="!imagePreview">
                                            <i class="fas fa-camera"></i>
                                            <span>Add Staff Picture</span>
                                        </div>
                                        <div class="image-preview" v-else>
                                            <img :src="imagePreview" alt="Staff Preview">
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button @click="closeModal" class="cancel-btn">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                            <button @click="addStaff" class="confirm-btn">
                                <i class="fas fa-plus"></i> Add Staff
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Edit Staff Modal -->
                <div v-if="showEditModal" class="modal-overlay">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>Edit Staff Member</h3>
                            <button @click="closeModal" class="close-btn">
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

                            <div class="form-group">
                                <label>Name <span class="required">*</span></label>
                                <input v-model="editingStaff.name" type="text"
                                    :class="{ 'error-input': editErrors.some(e => e.includes('name')) }" />
                            </div>
                            <div class="form-group">
                                <label>Email <span class="required">*</span></label>
                                <input v-model="editingStaff.email" type="email"
                                    :class="{ 'error-input': editErrors.some(e => e.includes('email')) }" />
                            </div>
                            <div class="form-group">
                                <label>Contact Number <span class="required">*</span></label>
                                <input v-model="editingStaff.contact_number" type="text"
                                    placeholder="09xxxxxxxxx (11 digits)" @input="validateContactNumber($event, 'edit')"
                                    maxlength="11"
                                    :class="{ 'error-input': editErrors.some(e => e.includes('contact')) }" />
                            </div>
                            <div class="form-group">
                                <label>Staff Type <span class="required">*</span></label>
                                <select v-model="editingStaff.staff_type" @change="onEditStaffTypeChange">
                                    <option value="Receptionist">Receptionist</option>
                                    <option value="Groomer">Groomer</option>
                                </select>
                            </div>
                            <!-- Password field for Receptionist in edit mode -->
                            <div class="form-group" v-if="editingStaff.staff_type === 'Receptionist'">
                                <label>New Password (optional)</label>
                                <input v-model="editingStaff.password" type="password"
                                    placeholder="Leave blank to keep current password"
                                    :class="{ 'error-input': editErrors.some(e => e.includes('password')) }" />
                                <small class="form-hint">Leave empty to keep current password</small>
                            </div>
                            <div class="form-group">
                                <label>Profile Photo</label>
                                <div class="image-upload-container">
                                    <label class="image-upload-label">
                                        <input type="file" @change="handleEditFileUpload" accept="image/*"
                                            ref="editFileInput" class="file-input">
                                        <div class="upload-placeholder" v-if="!imagePreview">
                                            <i class="fas fa-camera"></i>
                                            <span>Change Staff Picture</span>
                                        </div>
                                        <div class="image-preview" v-else>
                                            <img :src="imagePreview" alt="Staff Preview">
                                        </div>
                                    </label>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Status <span class="required">*</span></label>
                                <select v-model="editingStaff.status">
                                    <option value="Active">Active</option>
                                    <option value="Fired">Fired</option>
                                    <option value="Resigned">Resigned</option>
                                </select>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button @click="deleteStaffPermanently" class="delete-permanent-btn">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                            <div class="modal-footer-right">
                                <button @click="closeModal" class="cancel-btn">
                                    <i class="fas fa-times"></i> Cancel
                                </button>
                                <button @click="updateStaff" class="confirm-btn">
                                    <i class="fas fa-save"></i> Update Staff
                                </button>
                            </div>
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
    components: { OwnerSidebar, OwnerNavbar, Pagination },
    data() {
        return {
            staffMembers: [],
            searchQuery: '',
            selectedStaffType: '', 
            filteredStaff: [],
            newStaff: {
                name: '',
                email: '',
                password: '',
                contact_number: '',
                staff_type: 'Receptionist',
                profile_photo: null,
                status: 'Active'
            },
            editingStaff: {
                id: null,
                name: '',
                email: '',
                contact_number: '',
                staff_type: '',
                password: '', 
                profile_photo: null,
                status: 'Active',
                created_at: null
            },
            showAddModal: false,
            showEditModal: false,
            imagePreview: null,
            addErrors: [], 
            editErrors: [],
            currentPage: 1,
            itemsPerPage: 8
        };
    },
    async created() {
        await this.fetchStaff();
    },
    computed: {
        paginatedStaff() {
            const start = (this.currentPage - 1) * this.itemsPerPage;
            const end = start + this.itemsPerPage;
            return this.filteredStaff.slice(start, end);
        }
    },
    methods: {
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
            const value = event.target.value.replace(/\D/g, ''); 

            if (type === 'add') {
                this.newStaff.contact_number = value;
            } else {
                this.editingStaff.contact_number = value;
            }

            // Clear contact-related errors when user starts typing
            this.clearContactErrors(type);
        },

        clearContactErrors(type) {
            if (type === 'add') {
                this.addErrors = this.addErrors.filter(error => !error.includes('contact'));
            } else {
                this.editErrors = this.editErrors.filter(error => !error.includes('contact'));
            }
        },

        // Enhanced filter function to handle both search and staff type
        onPageChanged(page) {
            this.currentPage = page;
        },

        // Update filterStaff to reset pagination
        filterStaff() {
            let filtered = this.staffMembers;

            if (this.selectedStaffType) {
                filtered = filtered.filter(staff => staff.staff_type === this.selectedStaffType);
            }

            if (this.searchQuery) {
                const query = this.searchQuery.toLowerCase();
                filtered = filtered.filter(staff =>
                    staff.name.toLowerCase().includes(query) ||
                    staff.email.toLowerCase().includes(query) ||
                    staff.contact_number.toLowerCase().includes(query) ||
                    staff.staff_type.toLowerCase().includes(query)
                );
            }

            this.filteredStaff = filtered;
            this.currentPage = 1; // Reset to first page when filtering
        },

        // Validate form data
        validateAddForm() {
            this.addErrors = [];

            if (!this.newStaff.name.trim()) {
                this.addErrors.push('Name is required');
            }

            if (!this.newStaff.email.trim()) {
                this.addErrors.push('Email is required');
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.newStaff.email)) {
                this.addErrors.push('Please enter a valid email address');
            }

            if (!this.newStaff.contact_number) {
                this.addErrors.push('Contact number is required');
            } else if (this.newStaff.contact_number.length !== 11) {
                this.addErrors.push('Contact number must be exactly 11 digits');
            } else if (!/^09\d{9}$/.test(this.newStaff.contact_number)) {
                this.addErrors.push('Contact number must start with 09 and be 11 digits');
            }

            if (this.newStaff.staff_type === 'Receptionist') {
                if (!this.newStaff.password) {
                    this.addErrors.push('Password is required for Receptionist');
                } else if (this.newStaff.password.length < 6) {
                    this.addErrors.push('Password must be at least 6 characters long');
                }
            }

            return this.addErrors.length === 0;
        },

        validateEditForm() {
            this.editErrors = [];

            if (!this.editingStaff.name.trim()) {
                this.editErrors.push('Name is required');
            }

            if (!this.editingStaff.email.trim()) {
                this.editErrors.push('Email is required');
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.editingStaff.email)) {
                this.editErrors.push('Please enter a valid email address');
            }

            if (!this.editingStaff.contact_number) {
                this.editErrors.push('Contact number is required');
            } else if (this.editingStaff.contact_number.length !== 11) {
                this.editErrors.push('Contact number must be exactly 11 digits');
            } else if (!/^09\d{9}$/.test(this.editingStaff.contact_number)) {
                this.editErrors.push('Contact number must start with 09 and be 11 digits');
            }

            // Validate password only if provided for Receptionist
            if (this.editingStaff.staff_type === 'Receptionist' && this.editingStaff.password) {
                if (this.editingStaff.password.length < 6) {
                    this.editErrors.push('Password must be at least 6 characters long');
                }
            }

            return this.editErrors.length === 0;
        },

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

        handleFileUpload(event) {
            const file = event.target.files[0];
            if (file) {
                this.newStaff.profile_photo = file;
                this.imagePreview = URL.createObjectURL(file);
            }
        },

        handleEditFileUpload(event) {
            const file = event.target.files[0];
            if (file) {
                this.editingStaff.profile_photo = file;
                this.imagePreview = URL.createObjectURL(file);
            }
        },

        // Handle staff type change in add modal
        onStaffTypeChange() {
            if (this.newStaff.staff_type === 'Groomer') {
                this.newStaff.password = ''; // Clear password for Groomers
            }
            this.clearErrors('add'); // Clear errors when changing type
        },

        // Handle staff type change in edit modal
        onEditStaffTypeChange() {
            if (this.editingStaff.staff_type === 'Groomer') {
                this.editingStaff.password = ''; // Clear password for Groomers
            }
            this.clearErrors('edit'); // Clear errors when changing type
        },

        clearFileInput() {
            if (this.$refs.fileInput) {
                this.$refs.fileInput.value = '';
            }
            if (this.$refs.editFileInput) {
                this.$refs.editFileInput.value = '';
            }
            this.imagePreview = null;
            this.newStaff.profile_photo = null;
            if (this.editingStaff) {
                this.editingStaff.profile_photo = null;
            }
        },

        async fetchStaff() {
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get('http://localhost:3000/api/owner/staff', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                this.staffMembers = res.data.staff;
                this.filteredStaff = this.staffMembers;
            } catch (err) {
                console.error('Error fetching staff:', err);
                if (err.response?.status === 401) this.$router.push('/login');
                Swal.fire('Error', 'Failed to fetch staff members', 'error');
            }
        },

        async addStaff() {
            // Clear previous errors
            this.clearErrors('add');

            // Validate form
            if (!this.validateAddForm()) {
                return; // Stop if validation fails
            }

            const formData = new FormData();
            formData.append('name', this.newStaff.name);
            formData.append('email', this.newStaff.email);
            formData.append('contact_number', this.newStaff.contact_number);
            formData.append('staff_type', this.newStaff.staff_type);

            // Only append password for Receptionists
            if (this.newStaff.staff_type === 'Receptionist' && this.newStaff.password) {
                formData.append('password', this.newStaff.password);
            }

            if (this.newStaff.profile_photo) {
                formData.append('profile_photo', this.newStaff.profile_photo);
            }

            try {
                const token = localStorage.getItem('authToken');
                await axios.post('http://localhost:3000/api/owner/add-staff', formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                this.showAddModal = false;
                this.clearFileInput();
                this.newStaff = {
                    name: '',
                    email: '',
                    password: '',
                    contact_number: '',
                    staff_type: 'Receptionist',
                    profile_photo: null,
                    status: 'Active'
                };
                await this.fetchStaff();

                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Staff added successfully!',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#28a745';
                        toast.style.color = '#fff';
                    },
                });
            } catch (err) {
                console.error('Error adding staff:', err);
                const errorMessage = err.response?.data?.message || 'Failed to add staff member';

                // Show error in modal instead of SweetAlert
                if (errorMessage.toLowerCase().includes('email')) {
                    this.addErrors.push('Email is already in use');
                } else {
                    this.addErrors.push(errorMessage);
                }
            }
        },

        editStaff(staff) {
            this.clearErrors('edit'); // Clear previous errors

            this.editingStaff = {
                ...staff,
                password: '', // Reset password field
                profile_photo: null // Reset file input when editing
            };

            // Set image preview to existing photo
            if (staff.profile_photo_url) {
                this.imagePreview = this.getImageUrl(staff.profile_photo_url);
            } else {
                this.imagePreview = null;
            }

            this.showEditModal = true;
        },

        async updateStaff() {
            // Clear previous errors
            this.clearErrors('edit');

            // Validate form
            if (!this.validateEditForm()) {
                return; // Stop if validation fails
            }

            const formData = new FormData();
            formData.append('name', this.editingStaff.name);
            formData.append('email', this.editingStaff.email);
            formData.append('contact_number', this.editingStaff.contact_number);
            formData.append('staff_type', this.editingStaff.staff_type);
            formData.append('status', this.editingStaff.status);

            // Only append password if provided for Receptionist
            if (this.editingStaff.staff_type === 'Receptionist' && this.editingStaff.password) {
                formData.append('password', this.editingStaff.password);
            }

            if (this.editingStaff.profile_photo) {
                formData.append('profile_photo', this.editingStaff.profile_photo);
            }

            try {
                const token = localStorage.getItem('authToken');
                const response = await axios.patch(
                    `http://localhost:3000/api/owner/staff/${this.editingStaff.id}`,
                    formData,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'multipart/form-data'
                        }
                    }
                );

                this.showEditModal = false;
                this.clearFileInput();
                await this.fetchStaff();

                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Staff updated successfully!',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#28a745';
                        toast.style.color = '#fff';
                    },
                });
            } catch (err) {
                console.error('Error updating staff:', err);
                const errorMessage = err.response?.data?.message || 'Failed to update staff member';

                // Show error in modal instead of SweetAlert
                if (errorMessage.toLowerCase().includes('email')) {
                    this.editErrors.push('Email is already in use by another user');
                } else {
                    this.editErrors.push(errorMessage);
                }
            }
        },

        async updateStaffStatus(staffId, status) {
            const action = status === 'Fired' ? 'fire' : 'activate';
            const result = await Swal.fire({
                title: `Are you sure you want to ${action} this staff?`,
                text: action === 'fire' ? 'They will no longer have access to the system' : 'They will regain access to the system',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: 'var(--primary)',
                confirmButtonText: `Yes, ${action}`,
                cancelButtonText: 'Cancel'
            });

            if (result.isConfirmed) {
                try {
                    const token = localStorage.getItem('authToken');

                    const response = await axios.patch(
                        `http://localhost:3000/api/owner/staff/${staffId}/status`,
                        { status },
                        {
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            }
                        }
                    );

                    await this.fetchStaff();

                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        title: `Staff ${action}d successfully!`,
                        showConfirmButton: false,
                        timer: 3000,
                        timerProgressBar: true,
                        didOpen: (toast) => {
                            toast.style.background = '#28a745';
                            toast.style.color = '#fff';
                        },
                    });
                } catch (err) {
                    console.error(`Error ${action}ing staff:`, err);
                    const errorMessage = err.response?.data?.message || `Failed to ${action} staff member`;
                    Swal.fire('Error', errorMessage, 'error');
                }
            }
        },

        async deleteStaffPermanently() {
            const result = await Swal.fire({
                title: 'Are you sure?',
                text: "This will permanently delete this staff member and cannot be undone!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: 'var(--primary)',
                confirmButtonText: 'Yes, delete permanently!',
                cancelButtonText: 'Cancel'
            });

            if (result.isConfirmed) {
                try {
                    const token = localStorage.getItem('authToken');

                    await axios.delete(
                        `http://localhost:3000/api/owner/staff/${this.editingStaff.id}`,
                        {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        }
                    );

                    this.showEditModal = false;
                    this.clearFileInput();
                    await this.fetchStaff();

                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        title: 'Staff deleted permanently!',
                        showConfirmButton: false,
                        timer: 3000,
                        timerProgressBar: true,
                        didOpen: (toast) => {
                            toast.style.background = '#dc3545';
                            toast.style.color = '#fff';
                        },
                    });
                } catch (err) {
                    console.error('Error deleting staff:', err);
                    const errorMessage = err.response?.data?.message || 'Failed to delete staff member';
                    Swal.fire('Error', errorMessage, 'error');
                }
            }
        },

        closeModal() {
            this.showAddModal = false;
            this.showEditModal = false;
            this.clearFileInput();
            this.clearErrors(); // Clear all errors when closing modal
        }
    }
};
</script>
  
<style scoped>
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

.staff-layout {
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

.staff-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.staff-header h1 {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0;
}

.header-actions {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.search-container {
    position: relative;
    flex: 1;
    max-width: 250px;
}

.search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #718096;
}

.search-input,
.filter-select,
.add-staff-btn {
    height: 45px;
    padding: 0.6rem 1.2rem;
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
    display: flex;
    align-items: center;
    gap: 1rem;
}

.filter-select {
    padding: 0.6rem 1.2rem;
    border: 1px solid #cbd5e0;
    border-radius: 8px;
    background: white;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.3s ease;
    min-width: 165px;
    -webkit-appearance: none;
    -moz-appearance: none;
    background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
}

.filter-select:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.add-staff-btn {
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
    font-size: 0.9rem;
    white-space: nowrap;
}

.add-staff-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(107, 70, 193, 0.3);
}

/* Staff Cards Container */
.staff-cards-container {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

/* Individual Staff Card */
.staff-card {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    overflow: hidden;
}

.staff-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

/* Card Header */
.card-header {
    padding: 1.5rem;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
}

.staff-info {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex: 1;
}

.profile-img {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    object-fit: cover;
    /* border: 3px solid #f7fafc; */
    /* box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); */
}

.staff-details {
    flex: 1;
}

.staff-name {
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--primary);
    margin: 0 0 0.25rem 0;
}

.staff-email {
    font-size: 0.9rem;
    color: #718096;
    margin: 0;
}

.staff-badges {
    display: flex;
    gap: 0.5rem;
    margin-top: 0.5rem;

}

.staff-type {
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.7rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.staff-type.receptionist {
    background: #bee3f8;
    color: #2b6cb0;
}

.staff-type.groomer {
    background: #f5f0f7;
    color: #4a2a52;
}

.status-badge {
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.7rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.status-badge.active {
    background: #c6f6d5;
    color: #276749;
}

.status-badge.fired {
    background: #fed7d7;
    color: #c53030;
}

.status-badge.resigned {
    background: #feebc8;
    color: #b7791f;
}

/* Card Body */
.card-body {
    padding: 1.5rem;
}

.info-row {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.info-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: #4a5568;
    font-size: 0.9rem;
}

.info-item i {
    width: 16px;
    color: var(--primary);
    font-size: 0.9rem;
}

/* Card Footer */
.card-footer {
    padding: 1rem 1.5rem;
    background: #f7fafc;
    border-top: 1px solid #e2e8f0;
}

.action-buttons {
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
}

.edit-btn,
.fire-btn,
.activate-btn {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
}

.edit-btn {
    background: #e2e8f0;
    color: #2d3748;
}

.edit-btn:hover {
    background: #cbd5e0;
    transform: translateY(-1px);
}

.fire-btn {
    background: #fed7d7;
    color: #c53030;
}

.fire-btn:hover {
    background: #feb2b2;
    transform: translateY(-1px);
}

.activate-btn {
    background: #c6f6d5;
    color: #276749;
}

.activate-btn:hover {
    background: #9ae6b4;
    transform: translateY(-1px);
}

.empty-state {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 500px;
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

.modal-body {
    padding: 1.5rem;
}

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
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.modal-footer {
    padding: 1.5rem;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-footer-right {
    display: flex;
    gap: 1rem;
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
}

.confirm-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(107, 70, 193, 0.3);
}

.delete-permanent-btn {
    background: #e53e3e;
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
}

.delete-permanent-btn:hover {
    background: #c53030;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(197, 48, 48, 0.3);
}

/* Image Upload Styles */
.image-upload-container {
    width: 100%;
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f8f9fa;
    border-radius: 8px;
    overflow: hidden;
    border: 2px dashed #cbd5e0;
    margin: 0 auto;
    transition: all 0.3s ease;
}

.image-upload-container:hover {
    border-color: var(--primary);
    background: rgba(107, 70, 193, 0.05);
}

.image-upload-label {
    display: block;
    width: 100%;
    height: 100%;
    cursor: pointer;
}

.upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #718096;
    width: 100%;
    height: 100%;
}

.upload-placeholder i {
    font-size: 2rem;
    color: var(--primary);
    margin-bottom: 0.5rem;
}

.file-input {
    display: none;
}

.image-preview {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.image-preview img {
    max-width: 180px;
    max-height: 180px;
    width: auto;
    height: auto;
    object-fit: contain;
    border-radius: 4px;
}

.form-group input[type="file"] {
    padding: 0.5rem;
    border: 1px dashed #cbd5e0;
    background: #f8fafc;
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
        padding: 1.5rem;
        padding-top: 90px;
        box-sizing: border-box;
    }

    .staff-header {
        flex-direction: column;
        gap: 1rem;
    }

    .header-actions {
        width: 100%;
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.75rem;
    }

    .search-container {
        grid-column: 1;
        max-width: none;
        width: 100%;
    }


    .filter-container {
        grid-column: 1;
        display: flex;
        gap: 0.75rem;
    }

    .filter-select {
        flex: 1;
        min-width: 0;
    }

    .add-staff-btn {
        flex: 1;
        min-width: 0;
        justify-content: center;
    }

    .staff-cards-container {
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
    }
}

@media (max-width: 600px) {
    .main-content {
        padding: 1rem;
        padding-top: 80px;
    }

    .header-actions {
        flex-direction: column;
        gap: 1rem;
    }

    .search-container,
    .filter-container,
    .add-staff-btn {
        width: 100%;
        max-width: none;
    }

    .search-input,
    .filter-select {
        padding: 0.8rem 1rem 0.8rem 2.5rem;
        font-size: 1rem;
    }

    .filter-select {
        padding: 0.8rem 1rem;
    }

    .add-staff-btn {
        padding: 0.8rem 1rem;
        font-size: 0.9rem;
    }

    .staff-cards-container {
        grid-template-columns: 1fr;
        gap: 1rem;
    }

    .card-header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
    }

    .staff-badges {
        flex-direction: row;
        align-items: flex-start;
    }

    .info-row {
        gap: 0.75rem;
    }

    .action-buttons {
        flex-direction: row;
        gap: 0.5rem;
        flex-wrap: wrap;
    }

    .edit-btn,
    .fire-btn,
    .activate-btn {
        flex: 1;
        min-width: 0;
        justify-content: center;
        padding: 0.6rem 0.75rem;
        font-size: 0.8rem;
    }

    .modal-content {
        margin: 1rem;
        max-width: calc(100% - 2rem);
    }

    .modal-footer {
        flex-direction: column;
        gap: 1rem;
    }

    .modal-footer-right {
        width: 100%;
        justify-content: stretch;
    }

    .cancel-btn,
    .confirm-btn,
    .delete-permanent-btn {
        flex: 1;
        justify-content: center;
    }
}

/* Extra small screens */
@media (max-width: 480px) {
    .search-input {
        font-size: 16px;
    }

    .filter-select {
        font-size: 16px;
    }

    .add-staff-btn {
        width: auto;
        min-width: 0;
        padding: 0.6rem 1rem;
    }

    .add-staff-btn span {
        display: inline;
    }

    .header-actions {
        flex-direction: row;
    }

    .search-container {
        flex: 1;
    }

    .filter-container {
        grid-column: 1;
    }
}</style>