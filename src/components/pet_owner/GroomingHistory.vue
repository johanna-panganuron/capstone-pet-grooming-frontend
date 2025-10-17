<!-- src\components\pet_owner\GroomingHistory.vue -->
<template>
    <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
        <div class="modal-container">
            <div class="modal-header">
    <h2 class="modal-title">
        <div class="pet-photo-wrapper">
            <img 
                v-if="pet?.photo_url" 
                :src="`http://localhost:3000${pet.photo_url}`" 
                :alt="pet.name"
                class="pet-photo-header"
                @error="handlePetPhotoError"
            />
            <i v-else class="fas fa-paw default-pet-icon"></i>
        </div>
        {{ pet?.name }}'s Grooming History
    </h2>
    <button class="close-btn" @click="$emit('close')">
        <i class="fas fa-times"></i>
    </button>
</div>

            <div class="modal-body">
                <!-- Loading State -->
                <div v-if="loading" class="loading-state">
                    <div class="spinner"></div>
                    <p>Loading grooming history...</p>
                </div>

                <!-- Content -->
                <div v-else>
                    <!-- Stats Summary -->
                    <div v-if="stats" class="stats-summary">
    <div class="stat-card">
        <div class="stat-icon">
            <i class="fas fa-calendar-check"></i>
        </div>
        <div class="stat-content">
            <span class="stat-number">{{ stats.total_sessions }}</span>
            <span class="stat-label">Total Sessions</span>
        </div>
    </div>

    <div class="stat-card">
        <div class="stat-icon">
            <i class="fas fa-check-circle"></i>
        </div>
        <div class="stat-content">
            <span class="stat-number">{{ stats.completed_sessions }}</span>
            <span class="stat-label">Completed</span>
        </div>
    </div>

    <div class="stat-card">
        <div class="stat-icon">
            <i class="fa-solid fa-money-bill-wave"></i>
        </div>
        <div class="stat-content">
            <span class="stat-number">₱{{ formatCurrency(stats.total_spent) }}</span>
            <span class="stat-label">Total Spent</span>
        </div>
    </div>

    <div class="stat-card">
        <div class="stat-icon">
            <i class="fas fa-clock"></i>
        </div>
        <div class="stat-content">
            <span class="stat-number">{{ formatLastVisit(stats.last_visit) }}</span>
            <span class="stat-label">Last Groomed</span>
        </div>
    </div>
</div>

<div v-if="stats && (stats.favorite_services?.length > 0 || stats.most_frequent_service !== 'None')" class="favorites-section">
    <div class="favorites-header">
        <i class="fas fa-heart"></i>
        <h3>Favorite Service(s)</h3>
    </div>
    <div class="favorites-grid">
        <!-- Show multiple services if available -->
        <div 
            v-if="stats.favorite_services && stats.favorite_services.length > 0"
            v-for="service in stats.favorite_services" 
            :key="service.id"
            class="favorite-service-card"
        >
            <div class="service-image" v-if="service.image_url">
                <img 
                    :src="service.image_url ? `http://localhost:3000${service.image_url}` : '/default-service.jpg'" 
                    :alt="service.name"
                    @error="$event.target.src = '/default-service.jpg'"
                />
            </div>
            <div class="service-details">
                <h4 class="service-name">{{ service.name }}</h4>
                <p class="service-category" v-if="service.category">{{ service.category }}</p>
                <div class="service-sessions">
                    <i class="fas fa-redo"></i>
                    <span>{{ service.session_count }} session{{ service.session_count > 1 ? 's' : '' }}</span>
                </div>
            </div>
        </div>
        
        <!-- Fallback: show single service if no array available -->
        <div 
            v-else-if="stats.most_frequent_service && stats.most_frequent_service !== 'None'"
            class="favorite-service-card"
        >
            <div class="service-details">
                <h4 class="service-name">{{ stats.most_frequent_service }}</h4>
                <div class="service-sessions">
                    <i class="fas fa-redo"></i>
                    <span>{{ stats.most_frequent_service_count }} session{{ stats.most_frequent_service_count > 1 ? 's' : '' }}</span>
                </div>
            </div>
        </div>
    </div>
</div>

                    <!-- Filter Controls -->
                    <div class="filter-controls" v-if="history.length > 0">
                        <div class="filter-group">
                            <!-- Update the filter options to show the new display names -->
                            <select v-model="selectedStatus" class="filter-select">
                                <option value="">All Status</option>
                                <option value="pending">{{ formatStatus('pending') }}</option>
                                <option value="confirmed">{{ formatStatus('confirmed') }}</option>
                                <option value="waiting">{{ formatStatus('waiting') }}</option>
                                <option value="in_progress">{{ formatStatus('in_progress') }}</option>
                                <option value="completed">{{ formatStatus('completed') }}</option>
                                <option value="cancelled">{{ formatStatus('cancelled') }}</option>
                                <option value="no_show">{{ formatStatus('no_show') }}</option>
                            </select>
                        </div>

                        <div class="filter-group">
                            <label>Filter by Type:</label>
                            <select v-model="selectedType" class="filter-select">
                                <option value="">All Types</option>
                                <option value="appointment">Appointment</option>
                                <option value="walk_in">Walk-in</option>
                            </select>
                        </div>

                        <div class="search-group">
                            <input v-model="searchQuery" type="text" placeholder="Search services..." class="search-input">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>

                    <!-- History Records -->
                    <div class="history-content">
                        <div v-if="filteredHistory.length === 0 && !loading" class="empty-state">
                            <!-- <img src="/no-history.png" alt="No History" class="empty-icon" /> -->
                            <h3>No Grooming History Found</h3>
                            <p v-if="hasFilters">Try adjusting your filters to see more results.</p>
                            <p v-else>{{ pet?.name }} hasn't had any grooming sessions yet.</p>
                            <button v-if="hasFilters" @click="clearFilters" class="clear-filters-btn">
                                <i class="fas fa-times"></i> Clear Filters
                            </button>
                        </div>

                        <div v-else class="history-list">
                            <div v-for="record in paginatedHistory" :key="`${record.service_type}-${record.id}`"
                                class="history-record" :class="record.status">
                                <div class="record-header">
                                    <div class="service-info">
                                        <h4 class="service-name">{{ record.service_name }}</h4>
                                        <div class="service-meta">
                                            <span class="service-type" :class="record.service_type">
                                                <i
                                                    :class="record.service_type === 'appointment' ? 'fas fa-calendar' : 'fas fa-walking'"></i>
                                                {{ record.service_type === 'appointment' ? 'Appointment' : 'Walk-in' }}
                                            </span>
                                            <span class="service-date">
                                                <i class="fas fa-calendar-alt"></i>
                                                {{ formatDate(record.service_date) }}
                                            </span>
                                            <span v-if="record.service_time" class="service-time">
                                                <i class="fas fa-clock"></i>
                                                {{ formatTime(record.service_time) }}
                                            </span>

                                        </div>
                                    </div>

                                    <div class="record-status">
                                        <span class="status-badge" :class="record.status">
                                            <i :class="getStatusIcon(record.status)"></i>
                                            {{ formatStatus(record.status, record.service_type) }}
                                        </span>
                                    </div>
                                </div>

                                <div class="record-details">
                                    <div class="detail-row">
                                        <div class="detail-group">
                                            <label>Amount:</label>
                                            <span class="amount">₱{{ formatCurrency(record.total_amount) }}</span>
                                        </div>

                                        <div v-if="record.payment_method" class="detail-group">
                                            <label>Payment:</label>
                                            <span class="payment-method">{{ record.payment_method }}</span>
                                        </div>

                                        <div v-if="record.groomer_name" class="detail-group">
                                            <label>Groomer:</label>
                                            <span class="groomer-name">{{ record.groomer_name }}</span>
                                        </div>
                                    </div>

                                    <!-- Rating and Review -->
                                    <div v-if="record.rating || record.review" class="rating-section">
                                        <div v-if="record.rating" class="rating">
                                            <label>Rating:</label>
                                            <div class="stars">
                                                <i v-for="star in 5" :key="star" class="fas fa-star"
                                                    :class="{ 'filled': star <= record.rating }"></i>
                                                <span class="rating-value">({{ record.rating }}/5)</span>
                                            </div>
                                        </div>

                                        <div v-if="record.review" class="review">
                                            <label>Review:</label>
                                            <p class="review-text">{{ record.review }}</p>
                                        </div>
                                    </div>

                                    <!-- Special Notes -->
                                    <div v-if="record.special_notes" class="notes-section">
                                        <label>Special Notes:</label>
                                        <p class="notes-text">{{ record.special_notes }}</p>
                                    </div>

                                    <!-- Photos -->
                                    <div v-if="record.before_photo || record.after_photo" class="photos-section">
                                        <label>Photos:</label>
                                        <div class="photos-grid">
                                            <div v-if="record.before_photo" class="photo-item">
                                                <img :src="getPhotoUrl(record.before_photo, record.service_type)"
                                                    alt="Before Photo" class="record-photo"
                                                    @click="showPhotoModal(getPhotoUrl(record.before_photo, record.service_type), 'Before')"
                                                    @error="handleImageError($event, 'before', record)" />
                                                <span class="photo-label">Before</span>
                                            </div>
                                            <div v-if="record.after_photo" class="photo-item">
                                                <img :src="getPhotoUrl(record.after_photo, record.service_type)"
                                                    alt="After Photo" class="record-photo"
                                                    @click="showPhotoModal(getPhotoUrl(record.after_photo, record.service_type), 'After')"
                                                    @error="handleImageError($event, 'after', record)" />
                                                <span class="photo-label">After</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Pagination -->
                            <div v-if="filteredHistory.length > itemsPerPage" class="pagination-wrapper">
                                <div class="pagination-info">
                                    Showing {{ ((currentPage - 1) * itemsPerPage) + 1 }} to
                                    {{ Math.min(currentPage * itemsPerPage, filteredHistory.length) }}
                                    of {{ filteredHistory.length }} records
                                </div>
                                <div class="pagination-controls">
                                    <button @click="currentPage--" :disabled="currentPage === 1" class="pagination-btn">
                                        <i class="fas fa-chevron-left"></i>
                                    </button>

                                    <span class="page-info">
                                        Page {{ currentPage }} of {{ totalPages }}
                                    </span>

                                    <button @click="currentPage++" :disabled="currentPage === totalPages"
                                        class="pagination-btn">
                                        <i class="fas fa-chevron-right"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Photo Modal -->
            <div v-if="showPhoto" class="photo-modal-overlay" @click="showPhoto = false">
                <div class="photo-modal" @click.stop>
                    <div class="photo-modal-header">
                        <h3>{{ photoTitle }}</h3>
                        <button @click="showPhoto = false" class="photo-close-btn">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="photo-modal-body">
                        <img :src="selectedPhoto" :alt="photoTitle" class="full-photo" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
  
<script>
export default {
    name: 'GroomingHistory',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        pet: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            loading: false,
            history: [],
            stats: null,
            selectedStatus: '',
            selectedType: '',
            searchQuery: '',
            currentPage: 1,
            itemsPerPage: 5,
            showPhoto: false,
            selectedPhoto: '',
            photoTitle: ''
        }
    },
    computed: {
        hasFilters() {
            return this.selectedStatus || this.selectedType || this.searchQuery;
        },

        filteredHistory() {
            let filtered = [...this.history];

            if (this.selectedStatus) {
                filtered = filtered.filter(record => record.status === this.selectedStatus);
            }

            if (this.selectedType) {
                filtered = filtered.filter(record => record.service_type === this.selectedType);
            }

            if (this.searchQuery) {
                const query = this.searchQuery.toLowerCase();
                filtered = filtered.filter(record =>
                    record.service_name.toLowerCase().includes(query) ||
                    (record.groomer_name && record.groomer_name.toLowerCase().includes(query)) ||
                    (record.special_notes && record.special_notes.toLowerCase().includes(query))
                );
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
        }
    },
    watch: {
        show(newVal) {
            if (newVal && this.pet) {
                this.fetchGroomingHistory();
                this.fetchGroomingStats();
            }
        },

        filteredHistory() {
            // Reset to first page when filters change
            this.currentPage = 1;
        }
    },
    methods: {
        handlePetPhotoError(event) {
    // Hide the broken image and show the fallback icon
    event.target.style.display = 'none';
    const wrapper = event.target.parentElement;
    const icon = wrapper.querySelector('.default-pet-icon');
    if (icon) {
        icon.style.display = 'block';
    }
},
        formatTime(timeString) {
            if (!timeString) return 'N/A';

            // Ensure we always have HH:mm:ss format
            let parts = timeString.split(':');
            if (parts.length === 2) {
                parts.push('00'); // add seconds if missing
            }

            const [hours, minutes, seconds] = parts.map(p => parseInt(p, 10));
            if (isNaN(hours) || isNaN(minutes)) return timeString; // fallback if parsing fails

            const date = new Date();
            date.setHours(hours, minutes, seconds || 0);

            return date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
        }
        ,

        async fetchGroomingHistory() {
            if (!this.pet?.id) return;

            this.loading = true;
            try {
                const token = localStorage.getItem('authToken');
                const response = await fetch(
                    `http://localhost:3000/api/pets/${this.pet.id}/grooming-history`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch grooming history');
                }

                this.history = await response.json();
            } catch (error) {
                console.error('Error fetching grooming history:', error);
                this.$emit('error', 'Failed to load grooming history');
            } finally {
                this.loading = false;
            }
        },

        async fetchGroomingStats() {
            if (!this.pet?.id) return;

            try {
                const token = localStorage.getItem('authToken');
                const response = await fetch(
                    `http://localhost:3000/api/pets/${this.pet.id}/grooming-history/stats`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch grooming stats');
                }

                const data = await response.json();
                console.log('Stats data received:', data); // Add this line
                this.stats = data;
            } catch (error) {
                console.error('Error fetching grooming stats:', error);
            }
        },

        clearFilters() {
            this.selectedStatus = '';
            this.selectedType = '';
            this.searchQuery = '';
        },

        formatDate(dateString) {
            if (!dateString) return 'N/A';
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },

        formatCurrency(amount) {
            if (!amount) return '0.00';
            return parseFloat(amount).toFixed(2);
        },
        formatLastVisit(lastVisitDate) {
    if (!lastVisitDate) return 'Never';
    
    const date = new Date(lastVisitDate);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
},
        formatStatus(status, serviceType = null) {
            // Handle walk-in specific display
            if (serviceType === 'walk_in') {
                if (status === 'pending') return 'Waiting';
                if (status === 'in_progress') return 'In Session';
            }

            // Handle appointment specific display
            if (serviceType === 'appointment') {
                if (status === 'in_progress') return 'In Session';
            }

            // Default formatting for other statuses (for filter dropdown)
            const statusMap = {
                pending: 'Pending',
                confirmed: 'Confirmed',
                waiting: 'Waiting',
                in_progress: 'In Session',
                completed: 'Completed',
                cancelled: 'Cancelled',
                no_show: 'No Show'
            };

            return statusMap[status] || status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
        },
        getStatusIcon(status) {
            const icons = {
                pending: 'fas fa-clock',
                confirmed: 'fas fa-check-circle',
                waiting: 'fas fa-user-clock',
                in_progress: 'fas fa-spinner',
                completed: 'fas fa-check-circle',
                cancelled: 'fas fa-times-circle',
                no_show: 'fas fa-user-slash'
            };
            return icons[status] || 'fas fa-question-circle';
        },


        getPhotoUrl(photoPath, serviceType = '') {
            if (!photoPath) {
                console.log('No photo path provided');
                return '';
            }

            console.log('Processing photo path for', serviceType, ':', photoPath);

            // Handle different path formats
            let normalized = photoPath;

            // If it's a full URL, return as-is
            if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
                console.log('Full URL detected, returning as-is');
                return normalized;
            }

            // Normalize ALL slashes (both forward and backward)
            normalized = normalized.replace(/[\\/]+/g, '/');

            // Remove any leading slashes
            normalized = normalized.replace(/^\/+/, '');

            // For appointment photos that already have full path
            if (normalized.startsWith('uploads/')) {
                console.log('Already has full upload path');
                const finalUrl = `http://localhost:3000/${normalized}`;
                console.log('Final URL:', finalUrl);
                return finalUrl;
            }

            // For walk-in photos - they need to be in a specific subfolder
            if (serviceType === 'walk_in') {
                console.log('Walk-in photo detected, adding walk_in subfolder');
                const finalUrl = `http://localhost:3000/uploads/grooming-photos/${normalized}`;
                console.log('Final URL:', finalUrl);
                return finalUrl;
            }

            // Default case (shouldn't happen but just in case)
            console.log('Adding uploads/ prefix');
            const finalUrl = `http://localhost:3000/uploads/${normalized}`;
            console.log('Final URL:', finalUrl);

            return finalUrl;
        },

        showPhotoModal(photoUrl, title) {
            this.selectedPhoto = photoUrl;
            this.photoTitle = title;
            this.showPhoto = true;
        }
    }
}
</script>
  
<style scoped>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal-container {
    background: white;
    border-radius: 12px;
    width: 95%;
    max-width: 1000px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
    padding: 20px;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: var(--primary);
    color: white;
}

.modal-title {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 1.3rem;
}

.pet-photo-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.1);
    flex-shrink: 0;
}

.pet-photo-header {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.default-pet-icon {
    color: white;
    font-size: 1.2rem;
}
.close-btn {
    background: none;
    border: none;
    color: white;
    font-size: 1.5rem;
    cursor: pointer;
    padding: 5px;
    border-radius: 50%;
    transition: background-color 0.2s;
}

.close-btn:hover {
    background-color: rgba(255, 255, 255, 0.1);
}

.modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 0;
}

.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    color: #666;
}

.spinner {
    width: 40px;
    height: 40px;
    border: 3px solid #f3f3f3;
    border-top: 3px solid var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

.stats-summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    padding: 20px;
    background: #f8f9fa;
    border-bottom: 1px solid #e9ecef;
}

.stat-card {
    background: white;
    padding: 20px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 16px;
}

.stat-icon i {
    color: white;
    font-size: 1.2rem;
}

.stat-content {
    display: flex;
    flex-direction: column;
}

.stat-number {
    font-size: 1rem;
    font-weight: 700;
    color: var(--primary);
    line-height: 1;
}

.stat-label {
    font-size: 0.875rem;
    color: #6c757d;
    margin-top: 4px;
}

.filter-controls {
    padding: 20px;
    background: white;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
    align-items: end;
}

.filter-group,
.search-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 150px;
}

.filter-group label {
    font-weight: 500;
    color: #495057;
    font-size: 0.875rem;
}

.filter-select {
    /* Custom dropdown arrow */
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
    background-position: right 0.75rem center;
    background-repeat: no-repeat;
    background-size: 16px 16px;

}

.filter-select,
.search-input {
    padding: 8px 12px;
    border: 1px solid #ced4da;
    border-radius: 6px;
    font-size: 0.875rem;

}

.search-group {
    position: relative;
    flex-grow: 1;
    max-width: 300px;
}

.search-group i {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #6c757d;
}

.history-content {
    padding: 20px;
}

.empty-state {
    text-align: center;
    padding: 40px;
    color: #6c757d;
}

.empty-icon {
    width: 64px;
    height: 64px;
    opacity: 0.5;
    margin-bottom: 16px;
}

.clear-filters-btn {
    margin-top: 16px;
    padding: 8px 16px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.clear-filters-btn:hover {
    background: #0056b3;
}

.history-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.history-record {
    border: 1px solid #e9ecef;
    border-radius: 8px;
    overflow: hidden;
    background: white;
    transition: box-shadow 0.2s;
}

.history-record:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.history-record.completed {
    border-left: 4px solid var(--primary);
}

.history-record.in_progress {
    border-left: 4px solid #10b981;
}

.history-record.cancelled {
    border-left: 4px solid #ef4444;
}

.record-header {
    padding: 16px;
    background: #f8f9fa;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
}

.service-info h4 {
    margin: 0 0 8px 0;
    font-size: 1rem;
    color: var(--primary);
}

.service-meta {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    font-size: 0.875rem;
    color: #6c757d;
}

.service-meta span {
    display: flex;
    align-items: center;
    gap: 4px;
}

.service-type {
    padding: 4px 8px;
    border-radius: 12px;
    color: white !important;
    font-weight: 500;
    font-size: x-small;
}

.service-type.appointment {
    background: #1976d2;
}

.service-type.walk_in {
    background: #ea580c;
}

.status-badge {
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    gap: 4px;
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

.record-details {
    padding: 16px;
}

.detail-row {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
    margin-bottom: 16px;
}

.detail-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.detail-group label {
    font-weight: 500;
    color: #495057;
    font-size: 0.8rem;
}

.amount {
    font-size: 1rem;
    font-weight: 600;
    color: var(--primary);
}

.payment-method {
    font-size: 1rem;
    font-weight: 600;
    color: #1976d2;
}

.groomer-name {
    font-size: 1rem;
    font-weight: 600;
    color: var(--primary);
}

.rating-section,
.notes-section,
.photos-section {
    font-size: 0.9rem;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #e9ecef;
}

.rating-section label,
.notes-section label,
.photos-section label {
    font-weight: 500;
    color: #495057;
    margin-bottom: 8px;
    display: block;
}

.stars {
    display: flex;
    align-items: center;
    gap: 4px;
}

.stars i {
    color: #ddd;
    font-size: 1rem;
}

.stars i.filled {
    color: #ffc107;
}

.rating-value {
    margin-left: 8px;
    font-size: 0.8rem;
    color: #6c757d;
}

.review-text,
.notes-text {
    margin: 0;
    color: #495057;
    line-height: 1.5;
}

.photos-grid {
    display: flex;
    gap: 16px;
}

.photo-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
}

.record-photo {
    width: 100px;
    height: 100px;
    object-fit: cover;
    border-radius: 8px;
    cursor: pointer;
    transition: transform 0.2s;
}

.record-photo:hover {
    transform: scale(1.05);
}

.photo-label {
    font-size: 0.75rem;
    color: #6c757d;
    font-weight: 500;
}

.pagination-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #e9ecef;
}

.pagination-info {
    font-size: 0.875rem;
    color: #6c757d;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 16px;
}

.pagination-btn {
    padding: 8px 12px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.pagination-btn:hover:not(:disabled) {
    background: var(--primary-hover);
}

.pagination-btn:disabled {
    background: #6c757d;
    cursor: not-allowed;
}

.page-info {
    font-weight: 500;
    color: #495057;
}

/* Photo Modal */
.photo-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.9);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2000;
}

.photo-modal {
    background: white;
    border-radius: 8px;
    max-width: 90vw;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

.photo-modal-header {
    padding: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #e9ecef;
}

.photo-modal-header h3 {
    margin: 0;
    color: var(--primary);
}

.photo-close-btn {
    background: none;
    border: none;
    font-size: 1.2rem;
    cursor: pointer;
    color: #6c757d;
}

.photo-modal-body {
    padding: 16px;
    display: flex;
    justify-content: center;
    align-items: center;
}

.full-photo {
    max-width: 100%;
    max-height: 70vh;
    object-fit: contain;
}

.favorites-section {
    padding: 20px;
    background: white;
    border-bottom: 1px solid #e9ecef;
}

.favorites-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
}

.favorites-header i {
    color: #e91e63;
    font-size: 1.2rem;
}

.favorites-header h3 {
    margin: 0;
    color: #495057;
    font-size: 1.1rem;
    font-weight: 600;
}

.favorites-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
}

.favorite-service-card {
    display: flex;
    background: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 12px;
    align-items: center;
    transition: all 0.2s ease;
}

.favorite-service-card:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
}

.service-image {
    width: 60px;
    height: 60px;
    margin-right: 12px;
    flex-shrink: 0;
}

.service-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 6px;
}

.service-details {
    flex: 1;
    min-width: 0;
}

.service-name {
    margin: 0 0 4px 0;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--primary);
    line-height: 1.2;
}

.service-category {
    margin: 0 0 6px 0;
    font-size: 0.75rem;
    color: #6c757d;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.service-sessions {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
    color: #495057;
}

.service-sessions i {
    color: var(--primary);
    font-size: 0.7rem;
}

/* Responsive Design */
@media (max-width: 768px) {
    .modal-container {
        width: 100%;
        height: 100%;
        border-radius: 0;
    }

    .filter-controls {
        flex-direction: column;
        align-items: stretch;
    }

    .filter-group,
    .search-group {
        min-width: unset;
    }

    .stats-summary {
        grid-template-columns: 1fr;
    }

    .record-header {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
    }

    .detail-row {
        flex-direction: column;
        gap: 12px;
    }

    .pagination-wrapper {
        flex-direction: column;
        gap: 12px;
        align-items: center;
    }
}
</style>