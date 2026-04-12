<template>
    <div class="walk-ins-layout">
        <PetOwnerSidebar />
        <div class="main-area">
            <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

            <div class="main-content">
                <div v-if="walkInBookings.length > 0" class="walk-ins-header">
                    <h1>My Walk-Ins</h1>
                    <div class="header-controls">
                        <div class="stats-info">

                            <!-- <div class="stat-item">
                                <span class="stat-label">In Session:</span>
                                <span class="stat-number active">{{ activeCount }}</span>
                            </div> -->
                            <div class="stat-item">
                                <span class="stat-label">Total Spent:</span>
                                <span class="stat-number total">
                                    {{ walkInStats ? formatPrice(walkInStats.total_spent) : '₱0.00' }}
                                </span>
                            </div>
                        </div>

                        <div class="search-container">
                            <i class="fas fa-search search-icon"></i>
                            <input type="text" v-model="searchTerm" @input="handleSearchInput"
                                placeholder="Search walk-ins..." class="search-input" />
                        </div>

                        <div class="filter-add-row">
                            <div class="filter-container">
                                <select v-model="selectedStatusFilter" @change="handleFilterChange" class="filter-select">
                                    <option value="">All Status</option>
                                    <option value="pending">Waiting</option>
                                    <option value="in_progress">In Session</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

               <!-- Error State -->
<div v-if="hasError" class="empty-state">
    <div class="empty-state-content">
        <i class="fas fa-exclamation-circle" style="font-size: 4rem; color: #ef4444; margin-bottom: 1rem;"></i>
        <h2 class="title">Failed to Load Walk-In Bookings</h2>
        <p class="subtitle">{{ errorMessage }}</p>
        <button @click="fetchInitialData" class="secondary-btn" style="margin-top: 1rem;">
            <i class="fas fa-redo"></i> Retry
        </button>
    </div>
</div>

                <!-- Walk-In Bookings Section - Show when there are ANY bookings (even if filtered out) -->
                <div v-else-if="walkInBookings.length > 0" class="walk-ins-section">
                    <div class="section-tabs">
                        <button @click="changeTab('today')" :class="['tab-btn', { active: activeTab === 'today' }]">
                            <i class="fas fa-calendar-day"></i> Today ({{ todayBookings.length }})
                        </button>
                        <button @click="changeTab('history')" :class="['tab-btn', { active: activeTab === 'history' }]">
                            <i class="fa-solid fa-calendar-check"></i> Completed ({{ historyBookings.length }})
                        </button>
                        <button @click="changeTab('all')" :class="['tab-btn', { active: activeTab === 'all' }]">
                            <i class="fas fa-list"></i> All ({{ allBookings.length }})
                        </button>
                    </div>

                    <!-- Content area that shows either bookings or empty state -->
                    <div class="tab-content">
                        <!-- Show bookings if current tab has content -->
                        <template v-if="currentTabBookings.length > 0">
                            <div class="walk-ins-grid">
                                <div v-for="booking in paginatedBookings" :key="booking.id" class="walk-in-card"
                                    :class="booking.status">
                                    <!-- Card Header -->
                                    <div class="card-header">
                                        <div class="booking-info">
                                            <div class="booking-id-row">
                                                <div class="booking-id">#{{ booking.id }}</div>
                                                <div class="queue-number"
                                                    v-if="booking.queue_number && (booking.status === 'pending' || booking.status === 'in_progress')">
                                                    Queue: {{ booking.queue_number }}
                                                </div>
                                            </div>
                                        </div>
                                        <span class="status-badge" :class="booking.status">
                                            {{ formatStatus(booking.status) }}
                                        </span>
                                    </div>

                                    <!-- Pet Profile Section -->
                                    <div class="pet-profile" v-if="booking.pet_name">
                                        <div class="pet-avatar">
                                            <img v-if="booking.pet_photo_url" :src="getPhotoUrl(booking.pet_photo_url)"
                                                :alt="booking.pet_name" class="pet-photo" @error="handleImageError" />
                                            <div class="pet-placeholder"
                                                :style="{ display: booking.pet_photo_url ? 'none' : 'flex' }">
                                                <i class="fas fa-paw"></i>
                                            </div>
                                        </div>

                                        <div class="pet-details">
                                            <h4 class="pet-name">{{ booking.pet_name }}</h4>
                                            <div class="pet-info-row">
                                                <span class="pet-species" v-if="booking.type">
                                                    {{ formatPetSpecies(booking.type) }}
                                                </span>
                                                <span class="separator" v-if="booking.type && booking.breed">•</span>
                                                <span class="pet-breed" v-if="booking.breed">{{ booking.breed }}</span>
                                            </div>
                                            <span class="pet-size-badge" v-if="booking.size">{{ formatPetSize(booking.size)
                                            }}</span>
                                        </div>
                                    </div>

                                    <!-- Booking Details -->
                                    <div class="card-content">
                                        <div class="booking-info">
                                            <div class="service-info">
                                                <i class="fas fa-cut"></i>
                                                <span class="service-name">
                                                    <template v-for="(service, index) in booking.services"
                                                        :key="service.id">
                                                        {{ service.name }}
                                                        <span v-if="index < booking.services.length - 1"
                                                            class="plus-green">+
                                                        </span>
                                                    </template>
                                                </span>
                                            </div>

                                            <!-- In the datetime-info section of your template -->
                                            <div class="datetime-info">
                                                <div class="date-item">
                                                    <i class="fas fa-calendar-day"></i>
                                                    <span>{{ formatDate(booking.created_at) }}</span>
                                                </div>
                                                <div class="time-item" v-if="booking.time_slot">
                                                    <i class="fas fa-clock"></i>
                                                    <span>{{ formatTimeSlot(booking.time_slot) }}</span>
                                                </div>
                                            </div>

                                            <div v-if="booking.total_amount" class="price-info">
                                                <span class="price-info">Total = {{ formatPrice(booking.total_amount)
                                                }}</span>
                                            </div>

                                            <!-- Special Notes -->
                                            <div v-if="booking.special_notes" class="special-notes">
                                                <i class="fas fa-sticky-note"></i>
                                                <span>{{ booking.special_notes }}</span>
                                            </div>
                                            <!-- Session Status for In-Progress Bookings -->
                                            <div v-if="booking.status === 'in_progress' && booking.active_session"
                                                class="session-info">
                                                <i class="fas fa-play-circle"></i>
                                                <span>Session started: {{
                                                    formatTime12Hour(booking.active_session.start_time)
                                                }}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <!-- Rating Display (for completed bookings with ratings) -->
                                    <div v-if="booking.status === 'completed' && booking.has_rating"
                                        class="rating-display-horizontal">
                                        <div class="rating-info">
                                            <span class="rating-score">{{ booking.rating || 0 }}</span>
                                            <span class="rating-max">/ 5</span>
                                            <div class="stars-horizontal">
                                                <i v-for="star in 5" :key="star" class="fas fa-star star-small"
                                                    :class="{ 'filled': star <= (booking.rating || 0) }"></i>
                                            </div>
                                        </div>
                                        <span class="rating-label">Your Rating</span>
                                    </div>
                                    <!-- Card Actions -->
                                    <div class="card-actions">
                                        <!-- Show Rate button only for completed bookings without rating -->
                                        <button v-if="booking.status === 'completed' && !booking.has_rating"
                                            @click="openRatingModal(booking)" class="action-btn rate-btn">
                                            <i class="fas fa-star"></i>
                                            <span class="btn-text">Rate</span>
                                        </button>
                                        <!-- Always show View Details button -->
                                        <button @click="viewBookingDetails(booking.id)" class="action-btn view-btn">
                                            <i class="fas fa-eye"></i>
                                            <span class="btn-text">View Details</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Pagination Component -->
                            <Pagination v-if="currentTabBookings.length > itemsPerPage"
                                :totalItems="currentTabBookings.length" :itemsPerPage="itemsPerPage"
                                :currentPage="currentPage" itemLabel="Walk-In Bookings" @page-changed="changePage" />
                        </template>

                        <!-- Empty state when current tab has no bookings -->
                        <template v-else>
                            <div class="empty-state">
                                <div class="empty-state-content">
                                    <!-- Today tab empty -->
                                    <div v-if="activeTab === 'today'">
                                        <img src="/empty-calendar-paw.png" alt="No Today's Bookings" class="empty-icon" />
                                        <h2 class="title">No Bookings Today</h2>
                                        <p class="subtitle">
                                            <span v-if="searchTerm || selectedStatusFilter">
                                                No today's bookings match your search or filter criteria.
                                            </span>
                                            <span v-else>
                                                You don't have any walk-in bookings scheduled for today.
                                            </span>
                                        </p>
                                    </div>

                                    <!-- History tab empty -->
                                    <div v-else-if="activeTab === 'history'">
                                        <img src="/empty-calendar-paw.png" alt="No History" class="empty-icon" />
                                        <h2 class="title">No Completed Bookings</h2>
                                        <p class="subtitle">
                                            <span v-if="searchTerm || selectedStatusFilter">
                                                No completed bookings match your search or filter criteria.
                                            </span>
                                            <span v-else>
                                                You don't have any completed walk-in bookings yet.
                                            </span>
                                        </p>
                                    </div>

                                    <!-- All tab empty -->
                                    <div v-else>
                                        <img src="/empty-calendar-paw.png" alt="No Bookings Found" class="empty-icon" />
                                        <h2 class="title">No Bookings Found</h2>
                                        <p class="subtitle">
                                            <span v-if="searchTerm || selectedStatusFilter">
                                                No bookings match your current search or filter criteria.
                                            </span>
                                            <span v-else>
                                                No bookings available in this section.
                                            </span>
                                        </p>
                                    </div>

                                    <!-- Clear filters button -->
                                    <div class="action-buttons" v-if="searchTerm || selectedStatusFilter">
                                        <button @click="clearSearchAndFilters" class="secondary-btn">
                                            <i class="fas fa-times"></i> Clear Filters
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </template>
                    </div>
                </div>

<!-- Empty State for no bookings at all -->
<div v-else-if="!isLoading && !hasError && walkInBookings.length === 0" class="empty-state">
    <div class="empty-state-content">
        <img src="/empty-calendar-paw.png" alt="No Walk-In Bookings" class="empty-icon" />
        <h2 class="title">No Walk-In Bookings Yet</h2>
        <p class="subtitle">
            You haven't made any walk-in bookings yet. Visit our shop for walk-in grooming services!
        </p>
    </div>
</div>
            </div>

            <!-- Booking Details Modal -->
            <WalkInDetailsModal :show="showDetailsModal" :booking="selectedBooking" @close="closeDetailsModal"
                @show-rating-modal="handleShowRatingModal" />

            <!-- Rating Modal -->
            <WalkInRatingModal :show="showRatingModal" :booking="selectedRatingBooking" @close="closeRatingModal"
                @rating-submitted="handleRatingSubmitted" />

        </div>
    </div>
</template>


<script>
import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue';
import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue';
import WalkInDetailsModal from '@/components/pet_owner/Walk-InDetails.vue';
import WalkInRatingModal from '@/components/pet_owner/Walk-InRatingModal.vue';
import Pagination from '@/components/Pagination.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    name: 'MyWalkIns',
    components: {
        PetOwnerNavbar,
        PetOwnerSidebar,
        WalkInDetailsModal,
        WalkInRatingModal,
        Pagination
    },
    data() {
        return {
            // Loading and modal states
            user: null,
            isLoading: true,
            hasError: false,
            errorMessage: '',

            // Walk Ins Details modal state
            showDetailsModal: false,

            // Rating modal state
            showRatingModal: false, 
            selectedRatingBooking: null,

            // Data states
            walkInBookings: [],
            filteredBookings: [],
            selectedBooking: null,

            // Filter and search states
            searchTerm: '',
            selectedStatusFilter: '',
            activeTab: 'today',

            // Pagination states
            currentPage: 1,
            itemsPerPage: 8,

            // Stats
            totalBookings: 0,
            todayCount: 0,
            activeCount: 0,
            walkInStats: null,
        };
    },
    computed: {
        todayBookings() {
    // Get today's date in Philippine Time (UTC+8)
    const now = new Date();
    const phOffset = 8 * 60 * 60 * 1000; // 8 hours in milliseconds
    const phDate = new Date(now.getTime() + phOffset);
    const today = phDate.toISOString().split('T')[0];
    
    let todayBookings = this.walkInBookings.filter(booking => {
        // Get the booking date in Philippine Time
        if (!booking.created_at) return false;
        
        const bookingDate = new Date(booking.created_at);
        const bookingDatePH = new Date(bookingDate.getTime() + phOffset);
        const bookingDateStr = bookingDatePH.toISOString().split('T')[0];
        
        return bookingDateStr === today;
    });

    // Apply search filter
    if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        todayBookings = todayBookings.filter(booking =>
            (booking.pet_name && booking.pet_name.toLowerCase().includes(searchLower)) ||
            (booking.groomer_name && booking.groomer_name.toLowerCase().includes(searchLower)) ||
            (booking.owner_name && booking.owner_name.toLowerCase().includes(searchLower)) ||
            booking.id.toString().includes(searchLower) ||
            booking.queue_number?.toString().includes(searchLower)
        );
    }

    // Apply status filter
    if (this.selectedStatusFilter) {
        todayBookings = todayBookings.filter(booking =>
            booking.status === this.selectedStatusFilter
        );
    }

    return todayBookings;
},
        historyBookings() {
            // ONLY completed bookings - no cancelled
            let historyBookings = this.walkInBookings.filter(booking =>
                booking.status === 'completed'
            );

            // Apply search filter
            if (this.searchTerm.trim()) {
                const searchLower = this.searchTerm.toLowerCase();
                historyBookings = historyBookings.filter(booking =>
                    (booking.pet_name && booking.pet_name.toLowerCase().includes(searchLower)) ||
                    (booking.groomer_name && booking.groomer_name.toLowerCase().includes(searchLower)) ||
                    (booking.owner_name && booking.owner_name.toLowerCase().includes(searchLower)) ||
                    booking.id.toString().includes(searchLower) ||
                    booking.queue_number?.toString().includes(searchLower)
                );
            }
            return historyBookings;
        },
        allBookings() {
            let allBookings = [...this.walkInBookings]; // All statuses included

            // Apply search filter only
            if (this.searchTerm.trim()) {
                const searchLower = this.searchTerm.toLowerCase();
                allBookings = allBookings.filter(booking =>
                    (booking.pet_name && booking.pet_name.toLowerCase().includes(searchLower)) ||
                    (booking.groomer_name && booking.groomer_name.toLowerCase().includes(searchLower)) ||
                    (booking.owner_name && booking.owner_name.toLowerCase().includes(searchLower)) ||
                    booking.id.toString().includes(searchLower) ||
                    booking.queue_number?.toString().includes(searchLower)
                );
            }

            // Apply status filter for all bookings
            if (this.selectedStatusFilter) {
                allBookings = allBookings.filter(booking =>
                    booking.status === this.selectedStatusFilter
                );
            }

            return allBookings;
        },
        currentTabBookings() {
            switch (this.activeTab) {
                case 'today':
                    return this.todayBookings;
                case 'history':
                    return this.historyBookings;
                case 'all':
                    return this.allBookings;
                default:
                    return this.allBookings;
            }
        },

        paginatedBookings() {
            const start = (this.currentPage - 1) * this.itemsPerPage;
            const end = start + this.itemsPerPage;
            return this.currentTabBookings.slice(start, end);
        }
    },
    totalSpent() {
        return this.walkInBookings
            .filter(booking => booking.status === 'completed')
            .reduce((total, booking) => {
                return total + (parseFloat(booking.total_amount) || 0);
            }, 0);
    },
    async created() {
        this.checkAuthAndLoadUser();
        await this.fetchInitialData();
    },
    methods: {

        checkAuthAndLoadUser() {
            const userJson = localStorage.getItem('user');
            if (!userJson) {
                this.$router.push('/login');
                return;
            }

            try {
                this.user = JSON.parse(userJson);
            } catch (error) {
                console.error('Error loading user:', error);
                this.$router.push('/login');
            }
        },

        async refreshUser() {
            try {
                if (!this.user?.id) return;

                const token = localStorage.getItem('authToken');
                const response = await axios.get(`http://localhost:3000/api/users/${this.user.id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.user = response.data;
                localStorage.setItem('user', JSON.stringify(this.user));
            } catch (error) {
                console.error('Error refreshing user:', error);
            }
        },

        handleUserUpdated(updatedUser) {
            this.user = updatedUser;
        },

        // Pagination methods
        changePage(page) {
            this.currentPage = page;
        },

        changeTab(tab) {
            this.activeTab = tab;
            this.currentPage = 1; // Reset to first page when switching tabs
        },

        // Filter methods
        handleSearchInput() {
            this.currentPage = 1;
            this.filterBookings();
        },

        handleFilterChange() {
            this.currentPage = 1;
            this.filterBookings();
        },

        async fetchInitialData() {
    this.isLoading = true;
    this.hasError = false;
    this.errorMessage = '';
    try {
        await this.fetchWalkInBookings();
        await this.fetchWalkInStats();
        this.calculateStats();
    } catch (error) {
        console.error('Error fetching initial data:', error);
        this.hasError = true;
        this.errorMessage = error.response?.data?.message || 'Unable to load walk-in bookings. Please check your connection and try again.';
    } finally {
        this.isLoading = false;
    }
},

async fetchWalkInBookings() {
    const token = localStorage.getItem('authToken');
    const response = await axios.get('http://localhost:3000/api/walk-ins/my-bookings', {
        headers: { Authorization: `Bearer ${token}` }
    });

    const fetchedBookings = response.data.data || [];

    // Sort by creation date (most recent first)
    fetchedBookings.sort((a, b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return dateB - dateA;
    });

    this.walkInBookings = fetchedBookings;
    this.filteredBookings = [...this.walkInBookings];
},

calculateStats() {
    this.totalBookings = this.walkInBookings.length;

    // Get today's date in Philippine Time (UTC+8)
    const now = new Date();
    const phOffset = 8 * 60 * 60 * 1000;
    const phDate = new Date(now.getTime() + phOffset);
    const today = phDate.toISOString().split('T')[0];

    this.todayCount = this.walkInBookings.filter(booking => {
        if (!booking.created_at) return false;
        
        const bookingDate = new Date(booking.created_at);
        const bookingDatePH = new Date(bookingDate.getTime() + phOffset);
        const bookingDateStr = bookingDatePH.toISOString().split('T')[0];
        
        return bookingDateStr === today;
    }).length;

    this.activeCount = this.walkInBookings.filter(booking =>
        ['pending', 'in_progress'].includes(booking.status)
    ).length;
},

        // Filter and search methods
        filterBookings() {
            // Don't filter anything - just copy the original array
            this.filteredBookings = [...this.walkInBookings];

            console.log('filterBookings called - filteredBookings length:', this.filteredBookings.length);
        },

        // Clear search and filters
        clearSearchAndFilters() {
            this.searchTerm = '';
            this.selectedStatusFilter = '';
            this.currentPage = 1;
            this.filterBookings();
        },

        // Formatting methods
        formatStatus(status) {
            const statusMap = {
                'pending': 'Waiting',
                'in_progress': 'In Session',
                'completed': 'Completed',
                'cancelled': 'Cancelled'
            };
            return statusMap[status] || status;
        },

        formatDate(dateStr, format = 'display') {
            if (!dateStr) return 'Not set';
            const date = new Date(dateStr);

            if (format === 'YYYY-MM-DD') {
                return date.toISOString().split('T')[0];
            }

            return date.toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },

        formatTime12Hour(timeStr) {
            if (!timeStr) return 'Not set';

            try {
                // Handle both time strings and datetime strings
                let timeToFormat = timeStr;
                if (timeStr.includes('T')) {
                    // It's a datetime string, extract time
                    timeToFormat = new Date(timeStr).toTimeString().split(' ')[0];
                }

                const timeParts = timeToFormat.split(':');
                let hours = parseInt(timeParts[0]);
                const minutes = timeParts[1] || '00';

                const ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                hours = hours ? hours : 12;

                return `${hours}:${minutes} ${ampm}`;
            } catch (error) {
                console.error('Error formatting time:', error);
                return timeStr;
            }
        },

        formatPetSpecies(species) {
            if (!species) return '';
            const speciesMap = {
                'dog': 'Dog',
                'cat': 'Cat',
            };
            return speciesMap[species.toLowerCase()] || species.charAt(0).toUpperCase() + species.slice(1).toLowerCase();
        },

        formatPetSize(size) {
            if (!size) return '';
            const sizeMap = {
                'xs': 'XS',
                'small': 'Small',
                'medium': 'Medium',
                'large': 'Large',
                'xl': 'XL',
                'xxl': 'XXL'
            };
            return sizeMap[size] || size.toUpperCase();
        },

        formatPrice(amount) {
            if (!amount) return '₱0.00';
            return '₱' + parseFloat(amount)
                .toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                .replace(/,/g, ', ');
        }
        ,
        getServiceNames(booking) {
            if (!booking.services || booking.services.length === 0) {
                return booking.service_name || 'No services';
            }

            return booking.services.map(service => service.name).join(' + ');
        },
        formatTimeSlot(timeSlot) {
            if (!timeSlot) return 'Not set';

            // If timeSlot is already in 12-hour format (contains AM/PM)
            if (timeSlot.includes('AM') || timeSlot.includes('PM')) {
                return timeSlot;
            }

            // If timeSlot is in 24-hour format (HH:MM)
            if (timeSlot.includes(':')) {
                const [hours, minutes] = timeSlot.split(':');
                const hour = parseInt(hours, 10);
                const ampm = hour >= 12 ? 'PM' : 'AM';
                const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                return `${displayHour}:${minutes} ${ampm}`;
            }

            return timeSlot; // Return as-is if format is unknown
        },
        getPhotoUrl(photoPath) {
            if (!photoPath) return '';

            if (photoPath.startsWith('/uploads/')) {
                return `http://localhost:3000${photoPath}`;
            }

            if (!photoPath.startsWith('http')) {
                return `http://localhost:3000/uploads/${photoPath}`;
            }

            return photoPath;
        },

        // Action methods
        async viewBookingDetails(bookingId) {
            try {
                const token = localStorage.getItem('authToken');
                const response = await axios.get(`http://localhost:3000/api/walk-ins/my-bookings/${bookingId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.selectedBooking = response.data.data;
                this.showDetailsModal = true;
            } catch (error) {
                console.error('Error fetching booking details:', error);
                this.showErrorMessage('Failed to load booking details');
            }
        },

        viewPhotos(booking) {
            this.selectedBooking = booking;
            this.showPhotosModal = true;
        },

        // Modal methods
        closeDetailsModal() {
            this.showDetailsModal = false;
            this.selectedBooking = null;
        },

        closePhotosModal() {
            this.showPhotosModal = false;
            this.selectedBooking = null;
        },
        openRatingModal(booking) {
            this.selectedRatingBooking = booking;
            this.showRatingModal = true;
        },

        closeRatingModal() {
            this.showRatingModal = false;
            this.selectedRatingBooking = null;
        },

        async fetchWalkInStats() {
            try {
                const token = localStorage.getItem('authToken');
                const response = await axios.get('http://localhost:3000/api/walk-ins/my-stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.walkInStats = response.data.data;
            } catch (error) {
                console.error('Error fetching walk-in stats:', error);
            }
        },

        handleRatingSubmitted(ratingData) {
            // Update the booking in the local array to show it's been rated
            const bookingIndex = this.walkInBookings.findIndex(b => b.id === ratingData.bookingId);
            if (bookingIndex !== -1) {
                this.walkInBookings[bookingIndex].has_rating = true;
                this.walkInBookings[bookingIndex].rating = ratingData.rating;
                // Add the complete rating data object
                this.walkInBookings[bookingIndex].rating_data = {
                    rating: ratingData.rating,
                    staff_rating: ratingData.staff_rating || 0,
                    service_rating: ratingData.service_rating || 0,
                    cleanliness_rating: ratingData.cleanliness_rating || 0,
                    value_rating: ratingData.value_rating || 0,
                    review: ratingData.review || '',
                    created_at: new Date().toISOString()
                };
            }

            // Re-filter to update the display
            this.filterBookings();

            this.closeRatingModal();
        },
        handleShowRatingModal(booking) {
            // DON'T close the details modal - keep it open
            // Just open the rating modal with the same booking
            this.selectedRatingBooking = booking;
            this.showRatingModal = true;
        },
        // Utility methods
        handleImageError(event) {
            event.target.style.display = 'none';
            event.target.nextElementSibling.style.display = 'flex';
        },

        showErrorMessage(message) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: message,
                confirmButtonColor: '#ef4444'
            });
        }
    }
};
</script>
  
<style scoped>
@import "@/assets/css/pet_owner/views/my-walk-ins.css";
</style>