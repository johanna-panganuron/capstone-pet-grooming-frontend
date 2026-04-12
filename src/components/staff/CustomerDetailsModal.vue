<template>
    <div v-if="show" class="modal-overlay">
        <div class="modal-content large-modal">
            <div class="modal-header">
                <h3>Customer Details</h3>
                <div class="header-buttons">
                    <button @click="editCustomer" class="edit-btn" title="Edit Customer">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button @click="closeModal" class="close-btn">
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
                            <img :src="getImageUrl(customerDetails.customer.profile_photo_url)" alt="Customer Profile"
                                class="large-profile-img">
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
                <button @click="closeModal" class="cancel-btn">
                    <i class="fas fa-times"></i> Close
                </button>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'CustomerDetailsModal',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        customerDetails: {
            type: Object,
            default: null
        }
    },
    emits: ['close', 'edit-customer'],
    methods: {
        closeModal() {
            this.$emit('close');
        },

        editCustomer() {
            this.$emit('edit-customer', this.customerDetails.customer);
        },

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
        // Add this method to CustomerDetailsModal.vue:
        formatCurrency(amount) {
            if (!amount) return '0.00';
            return parseFloat(amount).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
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
        }
    }
};
</script>

<style scoped>
@import "@/assets/css/staff/components/customer-details.css";
</style>