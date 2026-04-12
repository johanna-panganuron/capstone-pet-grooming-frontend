<template>
    <div v-if="show" class="modal-overlay" @click="closeModal">
        <div class="modal-container" @click.stop>
            <!-- Modal Header -->
            <div class="modal-header">
                <div class="pet-info">
                    <div class="pet-avatar">
                        <img :src="getPetImage(selectedPet?.pet_photo_url)" :alt="selectedPet?.pet_name">
                    </div>
                    <div>
                        <h2 class="modal-title">{{ selectedPet?.pet_name }}'s Grooming History</h2>
                        <p class="pet-details">{{ selectedPet?.breed }} • {{ selectedPet?.species }}</p>
                    </div>
                </div>
                <button @click="closeModal" class="close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <!-- Loading State -->
            <div v-if="loading" class="loading-container">
                <div class="loading-spinner"></div>
                <p>Loading grooming history...</p>
            </div>

            <!-- Modal Body -->
            <div v-else class="modal-body">
                <!-- Statistics Summary -->
                <div v-if="stats" class="stats-section">
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-value">{{ stats.total_sessions || 0 }}</div>
                            <div class="stat-label">Total Visits</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">{{ stats.completed_sessions || 0 }}</div>
                            <div class="stat-label">Completed</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">₱{{ formatAmount(stats.total_spent) }}</div>
                            <div class="stat-label">Total Spent</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">{{ formatLastGroomed(stats.last_visit) }}</div>
                            <div class="stat-label">Last Visit</div>
                        </div>
                    </div>
                </div>

                <!-- Favorite Services Section -->
                <div v-if="stats && Object.keys(stats.favorite_services).length > 0" class="favorite-services-section">
                    <h4 class="favorite-title">
                        <i class="fas fa-heart"></i>
                        Favorite Services
                    </h4>

                    <div class="favorite-services-grid">
                        <div v-for="(service, serviceName) in stats.favorite_services" :key="serviceName"
                            class="favorite-service-card">

                            <!-- Service Image -->
                            <div class="service-image-container">
                                <img :src="getServiceImage(service.image_url)" :alt="serviceName" class="service-image">
                            </div>

                            <!-- Service Content -->
                            <div class="service-content">
                                <div class="service-header">
                                    <span class="service-name">{{ serviceName }}</span>
                                    <span class="service-category">{{ service.category }}</span>
                                </div>
                                <div class="service-count">
                                    <span class="count-number">{{ service.count }}</span>
                                    <span class="count-label">{{ service.count === 1 ? 'session' : 'sessions' }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- History List -->
                <div class="history-section">
                    <!-- Filter Controls -->
                    <div class="section-header">
                        <h3>Grooming History ({{ filteredHistory.length }})</h3>
                        <button v-if="statusFilter || bookingTypeFilter || searchQuery" @click="clearFilters"
                            class="clear-filters-btn">
                            <i class="fas fa-times"></i> Clear Filters
                        </button>
                    </div>

                    <!-- Search and Filters Row -->
                    <div class="filters-row">
                        <!-- Search -->
                        <div class="search-container">
                            <i class="fas fa-search search-icon"></i>
                            <input type="text" v-model="searchQuery" placeholder="Search services, groomer, category..."
                                class="search-input">
                        </div>

                        <!-- Booking Type Filter -->
                        <div class="filter-group">
                            <label class="filter-label">Type:</label>
                            <select v-model="bookingTypeFilter" class="filter-select">
                                <option value="">All Types</option>
                                <option value="appointment">Appointment</option>
                                <option value="walk_in">Walk-in</option>
                            </select>
                        </div>

                        <!-- Status Filter -->
                        <div class="filter-group">
                            <label class="filter-label">Status:</label>
                            <select v-model="statusFilter" class="filter-select">
                                <option value="">All Status</option>
                                <option v-for="status in uniqueStatuses" :key="status" :value="status">
                                    {{ capitalizeStatus(status) }}
                                </option>
                            </select>
                        </div>
                    </div>

                    <!-- Empty State -->
                    <div v-if="!filteredHistory.length" class="empty-state">
                        <img src="/search-empty.png" alt="No history" class="empty-icon">
                        <h3>No Grooming History</h3>
                        <p>{{ statusFilter ? 'No records match the selected filter.' : 'This pet hasn\'t been groomed yet.'
                        }}</p>
                    </div>

                    <!-- History Cards -->
                    <div v-else class="history-list">
                        <div v-for="record in paginatedHistory" :key="`${record.booking_type}-${record.id}`"
                            class="history-card" :class="record.status">

                            <!-- Card Header -->
                            <div class="card-header">
                                <div class="service-info">
                                    <h4 class="service-name">{{ record.all_services || record.service_name }}</h4>
                                    <span class="booking-type" :class="record.booking_type">
                                        {{ record.booking_type === 'walk_in' ? 'Walk-in' : 'Appointment' }}
                                    </span>
                                </div>
                                <div class="status-badge" :class="record.status">
                                    {{ capitalizeStatus(record.status) }}
                                </div>
                            </div>

                            <!-- Card Body -->
                            <div class="card-body">
                                <div class="detail-row">
                                    <span class="label">Date:</span>
                                    <span class="value">{{ formatDate(record.service_date) }}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="label">Time:</span>
                                    <span class="value">{{ formatTime(record.service_time) || 'Not specified' }}</span>
                                </div>

                                <div class="detail-row">
                                    <span class="label">Groomer:</span>
                                    <span class="value">{{ record.groomer.name }}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="label">Amount:</span>
                                    <span class="value amount">₱{{ formatAmount(record.total_amount) }}</span>
                                </div>
                                <div class="detail-row" v-if="record.payment_status">
                                    <span class="label">Payment:</span>
                                    <span class="value payment-status" :class="record.payment_status">
                                        {{ capitalizeStatus(record.payment_status) }}
                                    </span>
                                </div>
                            </div>

                            <!-- Special Notes -->
                            <div v-if="record.special_notes" class="card-notes">
                                <div class="notes-header">
                                    <i class="fas fa-sticky-note"></i>
                                    <span>Notes:</span>
                                </div>
                                <p>{{ record.special_notes }}</p>
                            </div>

                            <!-- Images Section -->
                            <div v-if="record.has_images && (record.before_image || record.after_image)"
                                class="card-images">
                                <div class="images-header">
                                    <i class="fas fa-images"></i>
                                    <span>Before & After Photos</span>
                                </div>
                                <div class="images-grid">
                                    <div v-if="record.before_image" class="image-container">
                                        <img :src="getFullImageUrl(record.before_image)" alt="Before grooming"
                                            class="grooming-image">
                                        <span class="image-label">Before</span>
                                    </div>
                                    <div v-if="record.after_image" class="image-container">
                                        <img :src="getFullImageUrl(record.after_image)" alt="After grooming"
                                            class="grooming-image">
                                        <span class="image-label">After</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Rating Section -->
                            <div v-if="record.rating" class="card-rating">
                                <div class="rating-header">
                                    <i class="fas fa-star"></i>
                                    <span>The Rating:</span>
                                </div>
                                <div class="rating-display">
                                    <div class="stars">
                                        <i v-for="n in 5" :key="n"
                                            :class="['fas fa-star', { 'active': n <= record.rating }]">
                                        </i>
                                    </div>
                                    <span class="rating-value">({{ record.rating }}/5)</span>
                                </div>
                                <p v-if="record.review" class="rating-review">{{ record.review }}</p>
                            </div>
                        </div>
                    </div>

                    <!-- Pagination -->
                    <div class="pagination-wrapper" v-if="totalPages > 1">
                        <div class="pagination-info">
                            <span>
                                Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to
                                {{ Math.min(currentPage * itemsPerPage, filteredHistory.length) }}
                                of {{ filteredHistory.length }} records
                            </span>
                        </div>
                        <div class="pagination-controls">
                            <button @click="handlePageChange(currentPage - 1)" :disabled="currentPage <= 1"
                                class="pagination-btn">
                                <i class="fas fa-chevron-left"></i>
                            </button>

                            <template v-for="page in totalPages" :key="page">
                                <button v-if="page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1"
                                    @click="handlePageChange(page)"
                                    :class="['pagination-btn', { active: page === currentPage }]">
                                    {{ page }}
                                </button>
                                <span v-else-if="Math.abs(page - currentPage) === 2" class="pagination-dots">...</span>
                            </template>

                            <button @click="handlePageChange(currentPage + 1)" :disabled="currentPage >= totalPages"
                                class="pagination-btn">
                                <i class="fas fa-chevron-right"></i>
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

export default {
    name: 'PetGroomingHistory',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        selectedPet: {
            type: Object,
            default: null
        }
    },
    emits: ['close'],
    data() {
        return {
            loading: false,
            history: [],
            stats: null,
            statusFilter: '',
            bookingTypeFilter: '',
            searchQuery: '',
            currentPage: 1,
            itemsPerPage: 5,
            allPossibleStatuses: [
                'pending',
                'confirmed',
                'waiting',
                'in_progress',
                'completed',
                'cancelled',
                'no_show'
            ]
        };
    },
    computed: {
        filteredHistory() {
            let filtered = this.history;

            // Filter by search query
            if (this.searchQuery) {
                const query = this.searchQuery.toLowerCase();
                filtered = filtered.filter(record =>
                    record.service_name?.toLowerCase().includes(query) ||
                    record.groomer.name?.toLowerCase().includes(query) ||
                    record.service_category?.toLowerCase().includes(query) ||
                    record.status?.toLowerCase().includes(query)
                );
            }

            // Filter by booking type
            if (this.bookingTypeFilter) {
                filtered = filtered.filter(record => record.booking_type === this.bookingTypeFilter);
            }

            // Filter by status
            if (this.statusFilter) {
                filtered = filtered.filter(record => record.status === this.statusFilter);
            }

            return filtered;
        },

        paginatedHistory() {
            const start = (this.currentPage - 1) * this.itemsPerPage;
            const end = start + this.itemsPerPage;
            return this.filteredHistory.slice(start, end);
        },

        totalPages() {
            return Math.ceil(this.filteredHistory.length / this.itemsPerPage);
        },

        uniqueStatuses() {
            // Return all possible statuses, not just ones that exist in current data
            return this.allPossibleStatuses;
        },

        // Compute last completed visit from history
        lastCompletedVisit() {
            if (!this.history || this.history.length === 0) return null;

            // Filter only completed sessions and sort by date descending
            const completedSessions = this.history
                .filter(record => record.status === 'completed')
                .sort((a, b) => new Date(b.service_date) - new Date(a.service_date));

            return completedSessions.length > 0 ? completedSessions[0].service_date : null;
        }
    },
    watch: {
        show(newVal) {
            if (newVal && this.selectedPet) {
                this.fetchGroomingHistory();
            } else if (!newVal) {
                this.resetFilters();
            }
        },
        selectedPet(newVal) {
            if (newVal && this.show) {
                this.fetchGroomingHistory();
            }
        },
        filteredHistory() {
            // Reset to first page when filters change
            if (this.currentPage > this.totalPages && this.totalPages > 0) {
                this.currentPage = 1;
            }
        }
    },
    methods: {

        async fetchGroomingHistory() {
            if (!this.selectedPet?.pet_id) return;

            try {
                this.loading = true;
                const token = localStorage.getItem('authToken');

                const response = await axios.get(
                    `http://localhost:3000/api/owner/pet-records/${this.selectedPet.pet_id}/history`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                if (response.data.success) {
                    this.history = response.data.history || [];
                    this.stats = response.data.stats || null;

                    // Use the last completed visit instead of whatever comes from stats
                    if (this.stats) {
                        this.stats.last_visit = this.lastCompletedVisit;
                    }
                } else {
                    throw new Error(response.data.message || 'Failed to fetch grooming history');
                }

            } catch (error) {
                console.error('Fetch grooming history error:', error);
                this.$emit('error', {
                    message: error.response?.data?.message || 'Failed to load grooming history'
                });
                this.history = [];
                this.stats = null;
            } finally {
                this.loading = false;
            }
        },

        closeModal() {
            this.$emit('close');
            this.resetFilters();
        },

        resetFilters() {
            this.history = [];
            this.stats = null;
            this.statusFilter = '';
            this.bookingTypeFilter = '';
            this.searchQuery = '';
            this.currentPage = 1;
        },

        handlePageChange(page) {
            this.currentPage = page;
        },

        clearFilters() {
            this.statusFilter = '';
            this.bookingTypeFilter = '';
            this.searchQuery = '';
            this.currentPage = 1;
        },

        getPetImage(imagePath) {
            if (!imagePath) return '/default-pet.png';
            return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
        },
        getFullImageUrl(imagePath) {
            if (!imagePath) return '/default-grooming.png';

            // Convert backslashes to forward slashes for URLs
            const normalizedPath = imagePath.replace(/\\/g, '/');

            // If the path doesn't start with 'uploads/', check if it's a walk-in photo
            if (!normalizedPath.startsWith('uploads/')) {

                if (normalizedPath.includes('grooming') || normalizedPath.includes('after_photo') || normalizedPath.includes('before_photo')) {
                    return `http://localhost:3000/uploads/grooming-photos/${normalizedPath}`;
                } else {
                    return `http://localhost:3000/uploads/appointments/${normalizedPath}`;
                }
            }

            return normalizedPath.startsWith('http')
                ? normalizedPath
                : `http://localhost:3000/${normalizedPath}`;
        },
        getServiceImage(imageUrl) {
            if (!imageUrl) return '/default-service.png';
            return imageUrl.startsWith('http') ? imageUrl : `http://localhost:3000${imageUrl}`;
        },
        formatDate(dateString) {
            if (!dateString) return 'N/A';
            try {
                const date = new Date(dateString);
                return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            } catch (error) {
                return 'Invalid Date';
            }
        },
        formatTime(timeString) {
            if (!timeString) return '';

            // If already formatted with AM/PM, just return as-is
            if (/AM|PM/i.test(timeString)) {
                return timeString;
            }

            try {
                let [hourStr, minuteStr] = timeString.split(':');
                let hours = parseInt(hourStr, 10);
                let minutes = minuteStr || '00';
                let period = hours >= 12 ? 'PM' : 'AM';

                hours = hours % 12;
                hours = hours ? hours : 12;

                return `${hours}:${minutes.padStart(2, '0')} ${period}`;
            } catch (error) {
                console.error('Error formatting time:', error);
                return timeString;
            }
        },
        formatAmount(amount) {
            if (!amount) return '0.00';
            return parseFloat(amount).toFixed(2);
        },

        capitalizeStatus(status) {
            if (!status) return '';
            return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        },

        // ADD THIS: Same method as in PetRecords.vue
        formatLastGroomed(lastGroomedDate) {
            if (!lastGroomedDate) {
                return 'hasn\'t been groomed yet.';
            }

            try {
                const groomedDate = new Date(lastGroomedDate);

                // Format as "January 15, 2025"
                return groomedDate.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });

            } catch (error) {
                console.error('Error formatting last groomed date:', error);
                return 'Invalid date';
            }
        }
    }
};
</script>
  
<style scoped>
@import "@/assets/css/owner/components/pet-grooming-history.css";
</style>