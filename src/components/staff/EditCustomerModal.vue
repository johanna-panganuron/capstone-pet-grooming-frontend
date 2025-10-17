<!-- src/components/staff/EditCustomerModal.vue -->
<template>
    <div v-if="show" class="modal-overlay">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Edit Customer Details</h3>
                <button @click="closeModal" class="close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <!-- Error Messages -->
                <div v-if="errors.length > 0" class="error-container">
                    <div class="error-message" v-for="error in errors" :key="error">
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
                                <img :src="editPhotoPreview || getImageUrl(customer.profile_photo_url)" 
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
                                        v-if="editPhotoPreview || customer.profile_photo_url">
                                    <i class="fas fa-trash"></i> Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="form-group">
                    <label>Name <span class="required">*</span></label>
                    <input v-model="customer.name" type="text" placeholder="Enter customer full name" 
                           :class="{ 'error-input': errors.some(e => e.includes('name')) }" />
                </div>
                <div class="form-group">
                    <label>Email <span class="required">*</span></label>
                    <input v-model="customer.email" type="email" placeholder="Enter email address" 
                           :class="{ 'error-input': errors.some(e => e.includes('email')) }" />
                </div>
                <div class="form-group">
                    <label>Contact Number <span class="required">*</span></label>
                    <input 
                        v-model="customer.contact_number" 
                        type="text" 
                        placeholder="09xxxxxxxxx (11 digits)" 
                        @input="validateContactNumber"
                        maxlength="11"
                        :class="{ 'error-input': errors.some(e => e.includes('contact')) }" 
                    />
                </div>
                <div class="form-group">
                    <label>Customer Type</label>
                    <input type="text" :value="customer.customer_type" disabled class="disabled-input" />
                    <small class="form-hint">Customer type cannot be changed</small>
                </div>
            </div>
            <div class="modal-footer">
                <button @click="closeModal" class="cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
                <button @click="updateCustomer" class="confirm-btn" :disabled="isLoading">
                    <i class="fas fa-spinner fa-spin" v-if="isLoading"></i>
                    <i class="fas fa-save" v-else></i> 
                    {{ isLoading ? 'Updating...' : 'Update Customer' }}
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    name: 'EditCustomerModal',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        customerData: {
            type: Object,
            default: () => ({})
        }
    },
    emits: ['close', 'customer-updated'],
    data() {
        return {
            customer: {
                id: null,
                name: '',
                email: '',
                contact_number: '',
                customer_type: '',
                profile_photo_url: ''
            },
            selectedEditPhoto: null,
            editPhotoPreview: null,
            errors: [],
            isLoading: false
        };
    },
    watch: {
        customerData: {
            handler(newData) {
                if (newData && Object.keys(newData).length > 0) {
                    this.customer = { ...newData };
                }
            },
            immediate: true,
            deep: true
        },
        show(newVal) {
            if (newVal && this.customerData) {
                this.resetForm();
                this.customer = { ...this.customerData };
            }
        }
    },
    methods: {
        closeModal() {
            this.$emit('close');
        },

        resetForm() {
            this.selectedEditPhoto = null;
            this.editPhotoPreview = null;
            this.errors = [];
            if (this.$refs.editPhotoInput) {
                this.$refs.editPhotoInput.value = '';
            }
        },

        getImageUrl(photoUrl) {
            if (!photoUrl) return '/default-profile.png';
            if (photoUrl.startsWith('http')) return photoUrl;
            return `http://localhost:3000${photoUrl}`;
        },

        handleEditPhotoChange(event) {
            const file = event.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    this.errors.push('Photo size must be less than 5MB');
                    return;
                }
                
                this.selectedEditPhoto = file;
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.editPhotoPreview = e.target.result;
                };
                reader.readAsDataURL(file);
                
                this.errors = this.errors.filter(error => !error.includes('Photo'));
            }
        },

        removeEditPhoto() {
            this.selectedEditPhoto = null;
            this.editPhotoPreview = null;
            this.customer.profile_photo_url = '';
            if (this.$refs.editPhotoInput) {
                this.$refs.editPhotoInput.value = '';
            }
        },

        validateContactNumber(event) {
            const value = event.target.value.replace(/\D/g, '');
            this.customer.contact_number = value;
            this.errors = this.errors.filter(error => !error.includes('contact'));
        },

        validateForm() {
            this.errors = [];
            
            if (!this.customer.name.trim()) {
                this.errors.push('Name is required');
            }
            
            if (!this.customer.email.trim()) {
                this.errors.push('Email is required');
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.customer.email)) {
                this.errors.push('Please enter a valid email address');
            }
            
            if (!this.customer.contact_number) {
                this.errors.push('Contact number is required');
            } else if (this.customer.contact_number.length !== 11) {
                this.errors.push('Contact number must be exactly 11 digits');
            } else if (!/^09\d{9}$/.test(this.customer.contact_number)) {
                this.errors.push('Contact number must start with 09 and be 11 digits');
            }
            
            return this.errors.length === 0;
        },

        async updateCustomer() {
            if (!this.validateForm()) return;

            this.isLoading = true;

            try {
                const token = localStorage.getItem('authToken');
                const formData = new FormData();
                
                formData.append('name', this.customer.name);
                formData.append('email', this.customer.email);
                formData.append('contact_number', this.customer.contact_number);
                
                if (this.selectedEditPhoto) {
                    formData.append('profile_photo', this.selectedEditPhoto);
                } else if (!this.customer.profile_photo_url && !this.editPhotoPreview) {
                    formData.append('remove_photo', 'true');
                }

                await axios.put(`http://localhost:3000/api/staff/customers/${this.customer.id}`, formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                this.$emit('customer-updated');
                this.closeModal();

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
                    this.errors.push('Email is already in use by another customer');
                } else {
                    this.errors.push(errorMessage);
                }
            } finally {
                this.isLoading = false;
            }
        }
    }
};
</script>

<style scoped>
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

.modal-footer {
    padding: 1.5rem;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
}

/* Photo Upload Styles */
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
.form-group select {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #cbd5e0;
    border-radius: 6px;
    font-size: 1rem;
    transition: all 0.3s ease;
    box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus {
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

/* Error Styles */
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

/* Button Styles */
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

/* Mobile Responsive */
@media (max-width: 600px) {
    .modal-content {
        margin: 1rem;
        max-width: calc(100% - 2rem);
    }

    .modal-header, .modal-body, .modal-footer {
        padding: 1rem;
    }

    .modal-footer {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
    }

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

</style>