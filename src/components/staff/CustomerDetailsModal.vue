<!-- src/components/staff/CustomerDetailsModal.vue -->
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

/* Customer Details Grid */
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

/* Mobile Responsive */
@media (max-width: 900px) {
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

    .edit-btn {
        padding: 0.4rem 0.8rem;
        font-size: 0.8rem;
        flex: 1;
        min-width: 80px;
    }
}

@media (max-width: 600px) {
    .modal-content {
        margin: 1rem;
        max-width: calc(100% - 2rem);
    }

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
        grid-template-columns: 1fr auto;
        gap: 0.5rem;
        align-items: center;
    }

    .close-btn {
        grid-column: 2;
        justify-self: end;
    }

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
}
</style>