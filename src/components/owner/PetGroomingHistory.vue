<!-- src/components/owner/PetGroomingHistory.vue -->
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
    <div v-for="(service, serviceName) in stats.favorite_services" 
         :key="serviceName" 
         class="favorite-service-card">
      
      <!-- Service Image -->
      <div class="service-image-container">
        <img :src="getServiceImage(service.image_url)" 
             :alt="serviceName" 
             class="service-image">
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
                                    <span>Your Rating:</span>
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
            // ADD THIS: Define all possible statuses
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

        // ADD THIS: Compute last completed visit from history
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
                    
                    // OVERRIDE: Use the last completed visit instead of whatever comes from stats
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
        // Add this method to your methods object:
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
    padding: 1rem;
}

.modal-container {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 1000px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    /* box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); */
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid #e5e7eb;
    background: var(--primary);
    color: white;
}

.pet-info {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.pet-avatar img {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    object-fit: cover;
    /* border: 3px solid rgba(255, 255, 255, 0.3); */
}

.modal-title {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 600;
}

.pet-details {
    margin: 0.25rem 0 0 0;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.9rem;
}

.close-btn {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: white;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
}

.close-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.05);
}

.modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 0;
}

.loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem;
}

.loading-spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

.stats-section {
    padding: 2rem;
    background: #f8fafc;
    border-bottom: 1px solid #e5e7eb;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 1rem;
}

.stat-card {
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    text-align: center;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid #e5e7eb;
}

.stat-value {
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 0.25rem;
}

.stat-label {
    color: #6b7280;
    font-size: 0.875rem;
    font-weight: 500;
}

.history-section {
    padding: 2rem;
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
}

.section-header h3 {
    margin: 0;
    color: var(--primary);
    font-size: 1.25rem;
    font-weight: 600;
}

.clear-filters-btn {
    padding: 0.5rem 1rem;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    background: #f9fafb;
    color: #6b7280;
    font-size: 0.875rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s ease;
}

.clear-filters-btn:hover {
    background: #f3f4f6;
    color: #374151;
}

.filters-row {
    display: grid;
    grid-template-columns: 1.5fr 1fr 1fr;
    gap: 1.5rem;
    margin-bottom: 1.5rem;
    padding: 1.5rem;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    align-items: end;
}

.search-container {
    position: relative;
}

.search-icon {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
    font-size: 0.875rem;
}

.search-input {
    width: 100%;
    padding: 0.875rem 0.875rem 0.875rem 2.75rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.875rem;
    background: white;
    transition: border-color 0.3s ease;
    height: 44px;
    box-sizing: border-box;
}

.search-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.filter-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    /* Reduced gap between label and select */
}

.filter-label {
    font-size: 0.875rem;
    font-weight: 600;
    color: #374151;
    margin-bottom: 0;
    line-height: 1.2;
    /* Ensures consistent line height */
}

.filter-select {
    width: 100%;
    /* Ensure full width */
    padding: 0.75rem 2.5rem 0.75rem 1rem;
    /* Adjusted padding */
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: white;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.3s ease;
    height: 44px;
    box-sizing: border-box;

    /* Custom dropdown arrow */
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
    background-position: right 0.75rem center;
    background-repeat: no-repeat;
    background-size: 16px 16px;

    /* Prevent text overflow */
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.filter-select:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.pagination-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 0;
    border-top: 1px solid #e5e7eb;
    margin-top: 1.5rem;
    background: #f8fafc;
    margin-left: -2rem;
    margin-right: -2rem;
    padding-left: 2rem;
    padding-right: 2rem;
}

.pagination-info {
    color: #6b7280;
    font-size: 0.875rem;
    font-weight: 500;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.pagination-btn {
    padding: 0.625rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: white;
    color: #374151;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    height: 40px;
}

.pagination-btn:hover:not(:disabled) {
    background: #f3f4f6;
    border-color: #9ca3af;
    transform: translateY(-1px);
}

.pagination-btn.active {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
    box-shadow: 0 2px 4px rgba(107, 70, 193, 0.2);
}

.pagination-btn:disabled {
    background: #f9fafb;
    color: #d1d5db;
    cursor: not-allowed;
    border-color: #f3f4f6;
}

.pagination-dots {
    padding: 0.625rem;
    color: #9ca3af;
    font-weight: 500;
}

.empty-state {
    text-align: center;
    padding: 3rem 1rem;
}

.empty-icon {
    width: 100px;
    height: 100px;
    margin: 0 auto 1rem;
    opacity: 0.5;
}

.empty-state h3 {
    color: #4b5563;
    margin-bottom: 0.5rem;
}

.empty-state p {
    color: #6b7280;
    margin: 0;
}

.history-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.history-card {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    overflow: hidden;
    transition: all 0.3s ease;
}

.history-card:hover {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
}

.history-card.completed {
    border-left: 4px solid var(--primary);
}

.history-card.pending {
    border-left: 4px solid #f59e0b;
}

.history-card.waiting {
    border-left: 4px solid #f59e0b;
}

.history-card.confirmed {
    border-left: 4px solid #f59e0b;
}

.history-card.in_progress {
    border-left: 4px solid #10b981;
}

.history-card.cancelled {
    border-left: 4px solid #ef4444;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 1.5rem 1.5rem 1rem;
}

.service-info {
    flex: 1;
}

.service-name {
    margin: 0 0 0.5rem 0;
    color: var(--primary);
    font-size: 1.1rem;
    font-weight: 600;
}

.booking-type {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.booking-type.appointment {
    background: #1976d2;
    color: #fff;
}

.booking-type.walk_in {
    background: #ea580c;
    color: #fff;
}

.status-badge {
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.status-badge.completed {
    background: #EADDF0;
    color: var(--primary);
}

.status-badge.in_progress {
    background: #d1fae5;
    color: #047857;
}

.status-badge.cancelled {
    background: #fee2e2;
    color: #dc2626;
}

.status-badge.pending {
    background: #fffbeb;
    color: #f59e0b;
}

.status-badge.confirmed {
    background: #eff6ff;
    color: #3b82f6;
}

.status-badge.waiting {
    background: #fdf4ff;
    color: #a855f7;
}

.status-badge.no_show {
    background: #f1f5f9;
    color: #64748b;
}

.card-body {
    padding: 0 1.5rem 1rem;
}

.detail-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
}

.detail-row:last-child {
    margin-bottom: 0;
}

.label {
    color: #6b7280;
    font-size: 0.875rem;
    font-weight: 500;
}

.value {
    color: var(--primary);
    font-size: 0.875rem;
    font-weight: 500;
}

.value.amount {
    color: var(--primary);
    font-weight: 600;
}

.payment-status.paid {
    color: #10b981;
}

.payment-status.pending {
    color: #f59e0b;
}

.payment-status.failed {
    color: #ef4444;
}

.card-notes,
.card-images,
.card-rating {
    padding: 1rem 1.5rem;
    border-top: 1px solid #f3f4f6;
    background: #f9fafb;
}

.notes-header,
.images-header,
.rating-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    color: #4b5563;
    font-size: 0.875rem;
    font-weight: 500;
}

.card-notes p {
    margin: 0;
    color: #6b7280;
    font-size: 0.875rem;
    line-height: 1.5;
}

.images-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
}

.image-container {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
}

.grooming-image {
    width: 100%;
    height: 120px;
    object-fit: cover;
    display: block;
}

.image-label {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    padding: 0.5rem;
    text-align: center;
    font-size: 0.75rem;
    font-weight: 500;
}

.rating-display {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
}

.stars {
    display: flex;
    gap: 0.125rem;
}

.stars .fa-star {
    color: #d1d5db;
    font-size: 0.875rem;
}

.stars .fa-star.active {
    color: #fbbf24;
}

.rating-value {
    color: #6b7280;
    font-size: 0.875rem;
}

.rating-review {
    margin: 0;
    color: #4b5563;
    font-size: 0.875rem;
    line-height: 1.5;
    font-style: italic;
}

.favorite-services-section {
    padding: 1.5rem 2rem;
    background: #fef7ff;
    border-bottom: 1px solid #e5e7eb;
    border-left: 4px solid var(--primary);
}

.favorite-title {
    margin: 0 0 1rem 0;
    color: var(--primary);
    font-size: 1.1rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.favorite-services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1rem;
}

.favorite-service-card {
  background: white;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 1rem;
  overflow: hidden;
  min-height: 100px; /* Set minimum height */
  height: auto; /* Allow flexible height */
}

.favorite-service-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.service-header {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    /* margin-bottom: 0.75rem; */
}

.service-name {
    font-weight: 600;
    color: var(--primary);
    font-size: 0.9rem;
    line-height: 1;
}

.service-category {
    font-size: 0.75rem;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.service-count {
    display: flex;
    align-items: baseline;
    gap: 0.25rem;
}

.count-number {
    /* font-size: 1.25rem; */
    font-weight: 700;
    color: var(--primary);
    font-size: 0.8rem;
}

.count-label {
    font-size: 0.8rem;
    color: #6b7280;
    font-weight: 500;
}

.services-list {
    font-size: 0.875rem;
    /* line-height: 1.4; */
    color: #374151;
}
.favorite-service-card {
  background: white;
  /* padding: 1rem; */
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 1rem;
  overflow: hidden;
}

.service-image-container {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
}

.service-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px 0 0 6px;
}

.service-content {
  flex: 1;
  /* padding: 1rem 1rem 1rem 0; */
}
/* Mobile Responsive */
@media (max-width: 768px) {
    .modal-overlay {
        padding: 0.5rem;
    }

    .modal-header {
        padding: 1rem;
        flex-direction: column;
        gap: 1rem;
        text-align: center;
    }

    .pet-info {
        justify-content: center;
    }

    .modal-title {
        font-size: 1.25rem;
    }

    .close-btn {
        position: absolute;
        top: 1rem;
        right: 1rem;
    }

    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
    }

    .stat-card {
        padding: 1rem;
    }

    .stat-value {
        font-size: 1.25rem;
    }

    .history-section,
    .stats-section {
        padding: 1rem;
    }

    .section-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
    }

    .filters-row {
        grid-template-columns: 1fr;
        gap: 1rem;
        padding: 1rem;
    }

    .pagination-wrapper {
        flex-direction: column;
        gap: 1rem;
        align-items: center;
    }

    .pagination-controls {
        flex-wrap: wrap;
        justify-content: center;
    }

    .card-header {
        padding: 1rem;
        flex-direction: column;
        gap: 0.75rem;
        align-items: flex-start;
    }

    .card-body {
        padding: 0 1rem 1rem;
    }

    .card-notes,
    .card-images,
    .card-rating {
        padding: 1rem;
    }

    .images-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 480px) {
    .stats-grid {
        grid-template-columns: 1fr;
    }

    .filters-row {
        padding: 0.75rem;
    }

    .pagination-btn {
        padding: 0.375rem 0.5rem;
        min-width: 32px;
        font-size: 0.8125rem;
    }
}</style>