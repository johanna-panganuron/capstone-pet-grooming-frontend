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
                            <div class="form-group" v-if="newStaff.staff_type === 'Groomer'">
  <label>Job Title / Specialty</label>
  <input v-model="newStaff.job_title" type="text" placeholder="e.g., Senior Pet Groomer" />
</div>

<div class="form-group" v-if="newStaff.staff_type === 'Groomer'">
  <label>Years of Experience</label>
  <input v-model.number="newStaff.years_experience" type="number" min="0" placeholder="Enter years" />
</div>

<div class="form-group" v-if="newStaff.staff_type === 'Groomer'">
  <label>Certifications / Training</label>
  <textarea v-model="newStaff.certifications" rows="3" placeholder="List certifications, training, or qualifications"></textarea>
</div>

<div class="form-group" v-if="newStaff.staff_type === 'Groomer'">
  <label>Professional Bio</label>
  <textarea v-model="newStaff.bio" rows="4" placeholder="Short professional description"></textarea>
</div>

<div class="form-group" v-if="newStaff.staff_type === 'Groomer'">
  <label>Special Skills / Grooming Strengths</label>
  <textarea v-model="newStaff.special_skills" rows="3" placeholder="e.g., Specializes in large breeds, expert in creative grooming"></textarea>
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
                            <div class="form-group" v-if="editingStaff.staff_type === 'Groomer'">
  <label>Job Title / Specialty</label>
  <input v-model="editingStaff.job_title" type="text" placeholder="e.g., Senior Pet Groomer" />
</div>

<div class="form-group" v-if="editingStaff.staff_type === 'Groomer'">
  <label>Years of Experience</label>
  <input v-model.number="editingStaff.years_experience" type="number" min="0" placeholder="Enter years" />
</div>

<div class="form-group" v-if="editingStaff.staff_type === 'Groomer'">
  <label>Certifications / Training</label>
  <textarea v-model="editingStaff.certifications" rows="3" placeholder="List certifications, training, or qualifications"></textarea>
</div>

<div class="form-group" v-if="editingStaff.staff_type === 'Groomer'">
  <label>Professional Bio</label>
  <textarea v-model="editingStaff.bio" rows="4" placeholder="Short professional description"></textarea>
</div>

<div class="form-group" v-if="editingStaff.staff_type === 'Groomer'">
  <label>Special Skills / Grooming Strengths</label>
  <textarea v-model="editingStaff.special_skills" rows="3" placeholder="e.g., Specializes in large breeds, expert in creative grooming"></textarea>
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
                status: 'Active',
                job_title: '',
                years_experience: '',
                certifications: '',
                bio: '',
                special_skills: ''
            },

            // Update editingStaff object
            editingStaff: {
                id: null,
                name: '',
                email: '',
                contact_number: '',
                staff_type: '',
                password: '',
                profile_photo: null,
                status: 'Active',
                created_at: null,
                job_title: '',
                years_experience: '',
                certifications: '',
                bio: '',
                special_skills: ''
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
  this.clearErrors('add');
  if (!this.validateAddForm()) return;

  const formData = new FormData();
  formData.append('name', this.newStaff.name);
  formData.append('email', this.newStaff.email);
  formData.append('contact_number', this.newStaff.contact_number);
  formData.append('staff_type', this.newStaff.staff_type);

  if (this.newStaff.staff_type === 'Receptionist' && this.newStaff.password) {
    formData.append('password', this.newStaff.password);
  }

  // Add groomer-specific fields
  if (this.newStaff.staff_type === 'Groomer') {
    if (this.newStaff.job_title) formData.append('job_title', this.newStaff.job_title);
    if (this.newStaff.years_experience) formData.append('years_experience', this.newStaff.years_experience);
    if (this.newStaff.certifications) formData.append('certifications', this.newStaff.certifications);
    if (this.newStaff.bio) formData.append('bio', this.newStaff.bio);
    if (this.newStaff.special_skills) formData.append('special_skills', this.newStaff.special_skills);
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
  this.clearErrors('edit');
  if (!this.validateEditForm()) return;

  const formData = new FormData();
  formData.append('name', this.editingStaff.name);
  formData.append('email', this.editingStaff.email);
  formData.append('contact_number', this.editingStaff.contact_number);
  formData.append('staff_type', this.editingStaff.staff_type);
  formData.append('status', this.editingStaff.status);

  if (this.editingStaff.staff_type === 'Receptionist' && this.editingStaff.password) {
    formData.append('password', this.editingStaff.password);
  }

  // Add groomer-specific fields
  if (this.editingStaff.staff_type === 'Groomer') {
    if (this.editingStaff.job_title) formData.append('job_title', this.editingStaff.job_title);
    if (this.editingStaff.years_experience) formData.append('years_experience', this.editingStaff.years_experience);
    if (this.editingStaff.certifications) formData.append('certifications', this.editingStaff.certifications);
    if (this.editingStaff.bio) formData.append('bio', this.editingStaff.bio);
    if (this.editingStaff.special_skills) formData.append('special_skills', this.editingStaff.special_skills);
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
@import "@/assets/css/owner/views/staff.css";
</style>