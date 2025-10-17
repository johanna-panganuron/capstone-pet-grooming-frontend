<template>
    <div v-if="show" class="modal-overlay" @click="closeModal">
        <div class="modal-content" @click.stop>
            <div class="modal-header">
                <h2>Edit Pet Details</h2>
                <button @click="closeModal" class="close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <form @submit.prevent="submitForm" class="modal-body">
                <!-- Pet Owner Search -->
                <div class="form-group">
                    <label for="ownerSearch">Pet Owner Name</label>
                    <div class="search-container">
                        <input 
                            type="text" 
                            id="ownerSearch" 
                            v-model="ownerSearchQuery" 
                            @input="searchOwners"
                            placeholder="Search for pet owner..." 
                            class="form-input" 
                            required
                        >
                        <i class="fas fa-search search-icon"></i>
                    </div>

                    <!-- Owner Search Results -->
                    <div v-if="ownerSearchResults.length > 0 && !selectedOwner" class="search-results">
                        <div 
                            v-for="owner in ownerSearchResults" 
                            :key="owner.id" 
                            @click="selectOwner(owner)"
                            class="search-result-item"
                        >
                            <div class="owner-info">
                                <strong>{{ owner.name }}</strong>
                                <span class="owner-email">{{ owner.email }}</span>
                            </div>
                            <div class="owner-contact">{{ owner.contact_number || 'No contact' }}</div>
                        </div>
                    </div>

                    <!-- No results message -->
                    <div v-if="ownerSearchQuery && ownerSearchResults.length === 0 && !searchingOwners && !selectedOwner" 
                        class="no-results">
                        No pet owners found matching "{{ ownerSearchQuery }}"
                    </div>

                    <!-- Loading message -->
                    <div v-if="searchingOwners" class="searching">
                        <i class="fas fa-spinner fa-spin"></i> Searching...
                    </div>

                    <!-- Selected Owner Display -->
                    <div v-if="selectedOwner" class="selected-owner">
                        <div class="selected-owner-info">
                            <i class="fas fa-check-circle"></i>
                            <div class="owner-details">
                                <strong>{{ selectedOwner.name }}</strong>
                                <span>{{ selectedOwner.email }}</span>
                            </div>
                        </div>
                        <button type="button" @click="clearSelectedOwner" class="clear-selection">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <!-- Pet Name and Type Row -->
                <div class="form-row">
                    <div class="form-group">
                        <label for="petName">Pet Name <span class="required">*</span></label>
                        <input 
                            type="text" 
                            id="petName" 
                            v-model="formData.name" 
                            required 
                            placeholder="Enter pet name"
                            class="form-input"
                        >
                    </div>

                    <div class="form-group">
                        <label for="petType">Pet Type <span class="required">*</span></label>
                        <select v-model="formData.type" id="petType" required class="form-select">
                            <option value="">Select pet type</option>
                            <option value="Dog">Dog</option>
                            <option value="Cat">Cat</option>
                            <option value="Bird">Bird</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>

                <!-- Breed and Gender Row -->
                <div class="form-row">
                    <div class="form-group">
                        <label for="petBreed">Breed</label>
                        <input 
                            type="text" 
                            id="petBreed" 
                            v-model="formData.breed" 
                            placeholder="Enter breed (optional)"
                            class="form-input"
                        >
                    </div>

                    <div class="form-group">
                        <label>Gender <span class="required">*</span></label>
                        <div class="gender-options">
                            <label class="radio-option">
                                <input type="radio" v-model="formData.gender" value="Male" required>
                                <span class="radio-custom"></span>
                                Male
                            </label>
                            <label class="radio-option">
                                <input type="radio" v-model="formData.gender" value="Female" required>
                                <span class="radio-custom"></span>
                                Female
                            </label>
                        </div>
                    </div>
                </div>

                <!-- Date of Birth and Age Row -->
                <div class="form-row">
                    <div class="form-group">
                        <label for="birthDate">Date of Birth</label>
                        <input 
                            type="date" 
                            id="birthDate" 
                            v-model="formData.birth_date" 
                            :max="maxDate"
                            class="form-input"
                            @change="calculateAge"
                        >
                    </div>

                    <div class="form-group">
                        <label for="petAge">Age</label>
                        <input 
                            type="text" 
                            id="petAge" 
                            v-model="calculatedAge" 
                            placeholder="Auto-calculated from birth date"
                            class="form-input"
                            readonly
                        >
                    </div>
                </div>

                <!-- Weight and Size Row -->
                <div class="form-row">
                    <div class="form-group">
                        <label for="petWeight">Weight (kg)</label>
                        <input 
                            type="number" 
                            id="petWeight" 
                            v-model="formData.weight" 
                            step="0.1"
                            min="0" 
                            placeholder="Enter weight"
                            class="form-input"
                            @input="calculateSize"
                        >
                    </div>

                    <div class="form-group">
                        <label for="petSize">Size</label>
                        <input 
                            type="text" 
                            id="petSize" 
                            v-model="calculatedSize" 
                            placeholder="Auto-calculated from weight"
                            class="form-input"
                            readonly
                        >
                    </div>
                </div>

                <!-- Pet Photo -->
                <div class="form-group">
                    <label>Pet Photo</label>
                    <div class="photo-upload-container">
                        <div class="photo-preview" @click="triggerFileInput">
                            <img v-if="photoPreview" :src="photoPreview" alt="Pet preview" class="preview-image">
                            <div v-else class="photo-placeholder">
                                <i class="fas fa-camera"></i>
                                <span>{{ petData?.pet_photo_url ? 'Change pet picture' : 'Choose a pet picture' }}</span>
                                <small>(Max 5MB)</small>
                            </div>
                        </div>
                        <input 
                            ref="fileInput" 
                            type="file" 
                            accept="image/*" 
                            @change="handlePhotoUpload" 
                            class="hidden-file-input"
                        >
                    </div>
                </div>

                <div class="modal-footer">
                    <button type="button" @click="closeModal" class="cancel-btn" :disabled="submitting">
                        <i class="fas fa-times"></i>
                        Cancel
                    </button>
                    <button type="submit" class="submit-btn" :disabled="submitting || !selectedOwner">
                        <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
                        <i v-else class="fas fa-save"></i>
                        {{ submitting ? 'Updating Pet...' : 'Update Pet' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    name: 'StaffEditPetModal',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        petData: {
            type: Object,
            default: null
        }
    },
    emits: ['close', 'success', 'error'],
    data() {
        return {
            formData: {
                name: '',
                type: '',
                breed: '',
                gender: '',
                birth_date: '',
                weight: '',
                size: '',
                user_id: null
            },
            calculatedAge: '',
            calculatedSize: '',
            selectedPhoto: null,
            photoPreview: null,
            ownerSearchQuery: '',
            ownerSearchResults: [],
            selectedOwner: null,
            searchingOwners: false,
            submitting: false,
            searchTimeout: null,
            primaryColor: '#623669' // Default primary color
        };
    },
    computed: {
        maxDate() {
            return new Date().toISOString().split('T')[0];
        }
    },
    watch: {
        show(newVal) {
            if (newVal && this.petData) {
                document.body.style.overflow = 'hidden';
                this.$nextTick(() => {
                    this.initializeFormData();
                });
            } else {
                document.body.style.overflow = 'auto';
                if (!newVal) {
                    this.resetForm();
                }
            }
        }
    },
    methods: {
        closeModal() {
            this.$emit('close');
        },
        capitalizeFirstLetter(string) {
        if (!string) return '';
        return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
    },
    getPetType(petData) {
    // Try all possible property names for pet type
    const possibleTypeProperties = ['type', 'species', 'pet_type', 'animal_type'];
    
    for (const prop of possibleTypeProperties) {
        if (petData[prop]) {
            return this.capitalizeFirstLetter(petData[prop]);
        }
    }
    
    return ''; // Default empty if no type found
},
        showSuccessToast(message) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                title: message,
                showConfirmButton: false,
                timer: 4000,
                timerProgressBar: true,
                target: document.body,
                customClass: {
                    container: 'staff-toast-container',
                    popup: 'staff-toast-popup'
                },
                didOpen: (toast) => {
                    toast.style.background = '#28a745';
                    toast.style.color = '#fff';
                    toast.style.zIndex = '10001';
                    
                    const container = toast.closest('.swal2-container');
                    if (container) {
                        container.style.zIndex = '10001';
                    }
                }
            });
        },

        initializeFormData() {
    if (!this.petData) {
        console.warn('No petData provided to EditPetModal');
        return;
    }

    console.log('Raw petData received:', this.petData);

    // Extract weight value - handle "20 kg" format
    let weightValue = '';
    if (this.petData.weight) {
        if (typeof this.petData.weight === 'string') {
            const weightMatch = this.petData.weight.match(/[\d.]+/);
            weightValue = weightMatch ? weightMatch[0] : '';
        } else {
            weightValue = String(this.petData.weight);
        }
    }

    // Helper function to capitalize first letter
    const capitalizeFirst = (str) => {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    };

    // Helper function to format date properly without timezone shift
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Initialize form data with proper field mapping and case conversion
    this.formData = {
        name: this.petData.pet_name || this.petData.name || '',
        type: capitalizeFirst(this.petData.species || this.petData.type) || 'Dog',
        breed: this.petData.breed === 'Mixed/Unknown' ? '' : (this.petData.breed || ''),
        gender: capitalizeFirst(this.petData.gender) || '',
        birth_date: formatDateForInput(this.petData.birth_date),
        weight: weightValue,
        size: this.petData.size === 'Not specified' ? '' : (this.petData.size || ''),
        user_id: this.petData.owner?.id || this.petData.user_id || null
    };

    console.log('Processed formData:', this.formData);

    // Set owner info
    if (this.petData.owner) {
        this.selectedOwner = {
            id: this.petData.owner.id,
            name: this.petData.owner.name || 'Unknown Owner',
            email: this.petData.owner.email || '',
            contact_number: this.petData.owner.contact_number || ''
        };
        this.ownerSearchQuery = this.petData.owner.name || '';
    }

    // Set existing photo
    if (this.petData.pet_photo_url) {
        this.photoPreview = this.getPetImage(this.petData.pet_photo_url);
    } else {
        this.photoPreview = null;
    }

    // Calculate age and size after form data is set
    this.$nextTick(() => {
        this.calculateAge();
        this.calculateSize();
    });
},

        resetForm() {
            this.formData = {
                name: '',
                type: '',
                breed: '',
                gender: '',
                birth_date: '',
                weight: '',
                size: '',
                user_id: null
            };
            this.calculatedAge = '';
            this.calculatedSize = '';
            this.selectedPhoto = null;
            this.photoPreview = null;
            this.ownerSearchQuery = '';
            this.ownerSearchResults = [];
            this.selectedOwner = null;
            this.searchingOwners = false;
            this.submitting = false;

            if (this.$refs.fileInput) {
                this.$refs.fileInput.value = '';
            }
        },

        getPetImage(imagePath) {
            if (!imagePath) return null;
            return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
        },

        triggerFileInput() {
            this.$refs.fileInput.click();
        },

        handlePhotoUpload(event) {
            const file = event.target.files[0];
            if (file) {
                // Check file size (5MB limit)
                if (file.size > 5 * 1024 * 1024) {
                    Swal.fire({
                        icon: 'error',
                        title: 'File Too Large',
                        text: 'Photo size must be less than 5MB',
                        confirmButtonColor: this.primaryColor
                    });
                    return;
                }

                // Check file type
                if (!file.type.startsWith('image/')) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Invalid File Type',
                        text: 'Please select a valid image file',
                        confirmButtonColor: this.primaryColor
                    });
                    return;
                }

                this.selectedPhoto = file;
                
                // Create preview
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.photoPreview = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        },

        calculateAge() {
            if (!this.formData.birth_date) {
                this.calculatedAge = '';
                return;
            }

            const birthDate = new Date(this.formData.birth_date);
            const today = new Date();
            
            let years = today.getFullYear() - birthDate.getFullYear();
            let months = today.getMonth() - birthDate.getMonth();
            
            if (months < 0) {
                years--;
                months += 12;
            }
            
            if (years >= 1) {
                this.calculatedAge = `${years} ${years === 1 ? 'year' : 'years'}`;
                if (months > 0) {
                    this.calculatedAge += `, ${months} ${months === 1 ? 'month' : 'months'}`;
                }
            } else if (months >= 1) {
                this.calculatedAge = `${months} ${months === 1 ? 'month' : 'months'}`;
            } else {
                const days = Math.floor((today - birthDate) / (1000 * 60 * 60 * 24));
                this.calculatedAge = `${days} ${days === 1 ? 'day' : 'days'}`;
            }
        },

        calculateSize() {
            const weight = parseFloat(this.formData.weight);
            if (!weight || isNaN(weight)) {
                this.calculatedSize = '';
                this.formData.size = '';
                return;
            }

            let size = '';
            if (weight < 2) {
                size = 'XS';
            } else if (weight >= 2 && weight < 10) {
                size = 'Small';
            } else if (weight >= 10 && weight < 25) {
                size = 'Medium';
            } else if (weight >= 25 && weight < 45) {
                size = 'Large';
            } else if (weight >= 45 && weight < 70) {
                size = 'XL';
            } else {
                size = 'XXL';
            }

            this.calculatedSize = size;
            this.formData.size = size;
        },

        searchOwners() {
            // Clear previous timeout
            if (this.searchTimeout) {
                clearTimeout(this.searchTimeout);
            }

            // Clear results if query is too short
            if (this.ownerSearchQuery.length < 2) {
                this.ownerSearchResults = [];
                return;
            }

            // Don't search if owner is already selected and query matches
            if (this.selectedOwner && this.ownerSearchQuery === this.selectedOwner.name) {
                return;
            }

            // Clear selected owner if query doesn't match
            if (this.selectedOwner && this.ownerSearchQuery !== this.selectedOwner.name) {
                this.selectedOwner = null;
                this.formData.user_id = null;
            }

            // Debounce search
            this.searchTimeout = setTimeout(async () => {
                try {
                    this.searchingOwners = true;
                    const token = localStorage.getItem('authToken');
                    
                    const response = await axios.get(`http://localhost:3000/api/staff/pet-records/search-pet-owners`, {
                        params: { q: this.ownerSearchQuery },
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    this.ownerSearchResults = response.data.owners || [];
                } catch (error) {
                    console.error('Owner search error:', error);
                    this.ownerSearchResults = [];
                    
                    if (error.response?.status === 403) {
                        Swal.fire({
                            icon: 'error',
                            title: 'Access Denied',
                            text: 'You do not have permission to search for pet owners',
                            confirmButtonColor: this.primaryColor
                        });
                    }
                } finally {
                    this.searchingOwners = false;
                }
            }, 300);
        },

        selectOwner(owner) {
            this.selectedOwner = owner;
            this.formData.user_id = owner.id;
            this.ownerSearchQuery = owner.name;
            this.ownerSearchResults = [];
        },

        clearSelectedOwner() {
            this.selectedOwner = null;
            this.formData.user_id = null;
            this.ownerSearchQuery = '';
            this.ownerSearchResults = [];
        },

        async submitForm() {
            try {
                this.submitting = true;

                // Validate required fields
                if (!this.formData.name || !this.formData.type || !this.formData.gender || !this.selectedOwner) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Missing Information',
                        text: 'Please fill in all required fields and select an owner',
                        confirmButtonColor: '#dc3545'
                    });
                    return;
                }

                // Create FormData for file upload
                const formData = new FormData();
                formData.append('name', this.formData.name);
                formData.append('type', this.formData.type);
                formData.append('gender', this.formData.gender);
                formData.append('user_id', this.formData.user_id);

                // Optional fields
                if (this.formData.breed) formData.append('breed', this.formData.breed);
                if (this.formData.birth_date) formData.append('birth_date', this.formData.birth_date);
                if (this.formData.weight) formData.append('weight', this.formData.weight);
                if (this.formData.size) formData.append('size', this.formData.size);
                if (this.selectedPhoto) formData.append('photo', this.selectedPhoto);

                const token = localStorage.getItem('authToken');
                
                const response = await axios.put(`http://localhost:3000/api/staff/pet-records/${this.petData.pet_id}`, formData, {

                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                if (response.data.success) {
                    this.showSuccessToast(response.data.message || 'Pet updated successfully!');
                    
                    this.$emit('success', { 
                        message: response.data.message || 'Pet updated successfully!',
                        pet: response.data.pet 
                    });
                    
                    this.closeModal();
                } else {
                    throw new Error(response.data.message || 'Failed to update pet');
                }

            } catch (error) {
                console.error('Update pet error:', error);
                
                let errorMessage = 'Failed to update pet. Please try again.';
                if (error.response?.status === 403) {
                    errorMessage = 'You do not have permission to update pets';
                } else if (error.response?.status === 400) {
                    errorMessage = error.response.data.message || 'Invalid data provided';
                } else if (error.response?.data?.message) {
                    errorMessage = error.response.data.message;
                } else if (error.message) {
                    errorMessage = error.message;
                }

                Swal.fire({
                    icon: 'error',
                    title: 'Error Updating Pet',
                    text: errorMessage,
                    confirmButtonColor: this.primaryColor
                });
            } finally {
                this.submitting = false;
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
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1200;
    padding: 1rem;
    box-sizing: border-box;
}

.modal-content {
    background: white;
    border-radius: 12px;
    width: 100%;
    max-width: 650px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
    animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
    from {
        opacity: 0;
        transform: translateY(-20px) scale(0.95);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

.modal-header {
    padding: 1.5rem 1.5rem 1rem;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-header h2 {
    margin: 0;
    color: var(--primary, #623669);
    font-size: 1.5rem;
    font-weight: 600;
}

.close-btn {
    background: none;
    border: none;
    font-size: 1.2rem;
    color: #6c757d;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 50%;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
}

.close-btn:hover {
    background: #f8f9fa;
    color: var(--primary, #623669);
}

.modal-body {
    padding: 1.5rem;
}

.form-group {
    margin-bottom: 1.5rem;
    position: relative;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
}

.form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #495057;
    font-size: 0.9rem;
}

.required {
    color: #dc3545;
}

.form-input, .form-select {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.9rem;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    box-sizing: border-box;
}

.form-input:focus, .form-select:focus {
    outline: none;
    border-color: var(--primary, #623669);
    box-shadow: 0 0 0 3px rgba(98, 54, 105, 0.1);
}

.form-select {
    background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    cursor: pointer;
}

.search-container {
    position: relative;
}

.search-icon {
    position: absolute;
    right: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: #6c757d;
    pointer-events: none;
}

.search-results {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #d1d5db;
    border-top: none;
    border-radius: 0 0 8px 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 100;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.search-result-item {
    padding: 0.75rem;
    cursor: pointer;
    border-bottom: 1px solid #f0f0f0;
    transition: background-color 0.2s ease;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.search-result-item:hover {
    background: #f8f9fa;
}

.search-result-item:last-child {
    border-bottom: none;
}

.owner-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.owner-email {
    font-size: 0.8rem;
    color: #6c757d;
}

.owner-contact {
    font-size: 0.8rem;
    color: #495057;
}

.no-results, .searching {
    padding: 0.75rem;
    text-align: center;
    color: #6c757d;
    font-size: 0.9rem;
    background: white;
    border: 1px solid #d1d5db;
    border-top: none;
    border-radius: 0 0 8px 8px;
}

.selected-owner {
    margin-top: 0.5rem;
    background: #f6f0f8;   
    border: 1px solid #623669; 
    border-radius: 8px;
    padding: 0.75rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.selected-owner-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.selected-owner-info i {
    color: #10b981;
}

.owner-details {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.owner-details span {
    font-size: 0.8rem;
    color: #6b7280;
}

.clear-selection {
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 4px;
    transition: all 0.2s ease;
}

.clear-selection:hover {
    background: rgba(107, 114, 128, 0.2);
    color: #374151;
}

.gender-options {
    display: flex;
    gap: 1.5rem;
    align-items: center;
    margin-top: 0.5rem;
}

.radio-option {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    font-size: 0.9rem;
    position: relative;
}

.radio-option input[type="radio"] {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
}

.radio-custom {
    width: 18px;
    height: 18px;
    border: 2px solid #d1d5db;
    border-radius: 50%;
    position: relative;
    transition: all 0.3s ease;
    flex-shrink: 0;
    display: inline-block;
}

.radio-option:hover .radio-custom {
    border-color: var(--primary, #623669);
}

.radio-option input[type="radio"]:checked + .radio-custom {
    border-color: var(--primary, #623669);
    background-color: var(--primary, #623669);
}

.radio-option input[type="radio"]:checked + .radio-custom::after {
    content: '';
    width: 6px;
    height: 6px;
    background: white;
    border-radius: 50%;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

.photo-upload-container {
    width: 100%;
    text-align: center;
}

.photo-preview {
    width: 100%;
    height: 180px;
    border: 2px dashed #d1d5db;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 0.3s ease;
    overflow: hidden;
    background: #f8f9fa;
    position: relative;
}

.photo-preview:hover {
    border-color: var(--primary, #623669);
}

.preview-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
}

.photo-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    color: #9ca3af;
}

.photo-placeholder i {
    font-size: 2rem;
    color: var(--primary, #623669);
}

.photo-placeholder small {
    color: #9ca3af;
    font-size: 0.75rem;
}

.hidden-file-input {
    display: none;
}

.modal-footer {
    padding: 1rem 1.5rem 1.5rem;
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    border-top: 1px solid #e9ecef;
}

.cancel-btn, .submit-btn {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
}

.cancel-btn {
    background: #f8f9fa;
    color: #495057;
    border: 1px solid #dee2e6;
}

.cancel-btn:hover:not(:disabled) {
    background: #e9ecef;
}

.submit-btn {
    background: var(--primary, #623669);
    color: white;
}

.submit-btn:hover:not(:disabled) {
    background: var(--primary-hover, #502d56);
    transform: translateY(-1px);
}

.submit-btn:disabled, .cancel-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}

/* Custom SweetAlert2 styles */
:deep(.staff-toast-container) {
    z-index: 10001 !important;
}

:deep(.swal2-container.swal2-top-end) {
    z-index: 10001 !important;
}

:deep(.staff-toast-popup) {
    border-radius: 8px !important;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .modal-overlay {
        padding: 0.5rem;
    }

    .modal-content {
        max-height: 95vh;
    }

    .modal-header {
        padding: 1rem;
    }

    .modal-body {
        padding: 1rem;
    }

    .form-row {
        grid-template-columns: 1fr;
        gap: 0.75rem;
    }

    .modal-footer {
        padding: 1rem;
        flex-direction: row;
        gap: 0.75rem;
    }

    .cancel-btn, .submit-btn {
        flex: 1;
        justify-content: center;
    }

    .gender-options {
        justify-content: flex-start;
    }

    .photo-preview {
        height: 150px;
    }

    .search-results {
        position: fixed;
        top: auto;
        bottom: 0;
        left: 0;
        right: 0;
        max-height: 40vh;
        border-radius: 8px 8px 0 0;
        border: 1px solid #d1d5db;
    }
}

@media (max-width: 480px) {
    .modal-overlay {
        padding: 0.25rem;
    }

    .modal-header h2 {
        font-size: 1.25rem;
    }

    .form-group {
        margin-bottom: 1rem;
    }

    .photo-preview {
        height: 120px;
    }

    .gender-options {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.75rem;
    }
}
</style>