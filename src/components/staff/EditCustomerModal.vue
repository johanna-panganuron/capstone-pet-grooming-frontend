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
@import "@/assets/css/staff/components/customer-edit.css";
</style>