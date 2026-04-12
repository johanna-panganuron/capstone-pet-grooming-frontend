<template>
    <div v-if="show" class="modal-overlay">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add New Walk-In Customer</h3>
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
                    <input type="text" value="Walk In" disabled class="disabled-input" />
                    <small class="form-hint">Walk-in customers are automatically set as this type</small>
                </div>
            </div>
            <div class="modal-footer">
                <button @click="closeModal" class="cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
                <button @click="addCustomer" class="confirm-btn" :disabled="isLoading">
                    <i class="fas fa-spinner fa-spin" v-if="isLoading"></i>
                    <i class="fas fa-plus" v-else></i> 
                    {{ isLoading ? 'Adding...' : 'Add Customer' }}
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    name: 'AddCustomerModal',
    props: {
        show: {
            type: Boolean,
            default: false
        }
    },
    emits: ['close', 'customer-added'],
    data() {
        return {
            customer: {
                name: '',
                email: '',
                contact_number: ''
            },
            selectedPhoto: null,
            photoPreview: null,
            errors: [],
            isLoading: false
        };
    },
    watch: {
        show(newVal) {
            if (newVal) {
                this.resetForm();
            }
        }
    },
    methods: {
        closeModal() {
            this.$emit('close');
        },

        resetForm() {
            this.customer = {
                name: '',
                email: '',
                contact_number: ''
            };
            this.selectedPhoto = null;
            this.photoPreview = null;
            this.errors = [];
            if (this.$refs.photoInput) {
                this.$refs.photoInput.value = '';
            }
        },

        handlePhotoChange(event) {
            const file = event.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    this.errors.push('Photo size must be less than 5MB');
                    return;
                }
                
                this.selectedPhoto = file;
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.photoPreview = e.target.result;
                };
                reader.readAsDataURL(file);
                
                this.errors = this.errors.filter(error => !error.includes('Photo'));
            }
        },

        removePhoto() {
            this.selectedPhoto = null;
            this.photoPreview = null;
            if (this.$refs.photoInput) {
                this.$refs.photoInput.value = '';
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

        async addCustomer() {
            if (!this.validateForm()) return;

            this.isLoading = true;

            try {
                const token = localStorage.getItem('authToken');
                const formData = new FormData();
                
                formData.append('name', this.customer.name);
                formData.append('email', this.customer.email);
                formData.append('contact_number', this.customer.contact_number);
                
                if (this.selectedPhoto) {
                    formData.append('profile_photo', this.selectedPhoto);
                }

                await axios.post('http://localhost:3000/api/staff/customers', formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                this.$emit('customer-added');
                this.closeModal();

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
                
                if (errorMessage.toLowerCase().includes('email')) {
                    this.errors.push('Email is already in use');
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
@import "@/assets/css/staff/components/customer-add.css";
</style>