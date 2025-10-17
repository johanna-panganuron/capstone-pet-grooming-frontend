<!-- src\views\pet_owner\MyWalk-Ins.vue -->
<template>
    <div class="walk-ins-layout">
        <PetOwnerSidebar />
        <div class="main-area">
            <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

            <div class="main-content">
                <div v-if="walkInBookings.length > 0" class="walk-ins-header">
                    <h1>My Walk-In Bookings</h1>
                    <div class="header-controls">
                        <div class="stats-info">

                            <div class="stat-item">
                                <span class="stat-label">In Session:</span>
                                <span class="stat-number active">{{ activeCount }}</span>
                            </div>
                            <!-- <div class="stat-item">
                                <span class="stat-label">Total Spent:</span>
                                <span class="stat-number total">
                                    {{ walkInStats ? formatPrice(walkInStats.total_spent) : '₱0.00' }}
                                </span>
                            </div> -->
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

                <!-- Loading State -->
                <div v-if="isLoading" class="loading-state">
                    <div class="loading-spinner">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>Loading walk-in bookings...</p>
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
                            <i class="fas fa-list"></i> All Walk-Ins ({{ allBookings.length }})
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
                <div v-else-if="!isLoading" class="empty-state">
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

            // Walk Ins Details modal state
            showDetailsModal: false,

            // Rating modal state
            showRatingModal: false, // Add this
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
            const today = new Date().toISOString().split('T')[0];
            let todayBookings = this.walkInBookings.filter(booking =>
                booking.booking_date === today || this.formatDate(booking.created_at, 'YYYY-MM-DD') === today
            );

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

            // No status filter needed since we only have completed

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
            try {
                await this.fetchWalkInBookings();
                await this.fetchWalkInStats();
                this.calculateStats();
            } catch (error) {
                console.error('Error fetching initial data:', error);
                this.showErrorMessage('Failed to load walk-in bookings data');
            } finally {
                this.isLoading = false;
            }
        },

        async fetchWalkInBookings() {
            try {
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

                console.log('✅ Walk-in bookings loaded:', this.walkInBookings.length);
            } catch (error) {
                console.error('Error fetching walk-in bookings:', error);
                this.walkInBookings = [];
                this.filteredBookings = [];
            }
        },

        calculateStats() {
            this.totalBookings = this.walkInBookings.length;

            const today = new Date().toISOString().split('T')[0];
            this.todayCount = this.walkInBookings.filter(booking =>
                booking.booking_date === today || this.formatDate(booking.created_at, 'YYYY-MM-DD') === today
            ).length;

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
                'bird': 'Bird',
                'rabbit': 'Rabbit',
                'hamster': 'Hamster',
                'guinea_pig': 'Guinea Pig',
                'ferret': 'Ferret'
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
        // In your Vue component's methods section
        async fetchWalkInStats() {
            try {
                const token = localStorage.getItem('authToken');
                const response = await axios.get('http://localhost:3000/api/walk-ins/my-stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.walkInStats = response.data.data;
                console.log('Walk-in stats loaded:', this.walkInStats);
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
/* Inherit all styles from MyAppointments.vue */
.walk-ins-layout {
    display: grid;
    grid-template-columns: 250px 1fr;
    height: 100vh;
    background-color: #f9f7f4;
}

.main-area {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    background: #fff;
}

.main-content {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
    margin-bottom: 20px;
    box-sizing: border-box;
}

.walk-ins-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
}

.walk-ins-header h1 {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0;
}

.header-controls {
    display: flex;
    gap: 1rem;
    align-items: center;
    flex: 1;
    justify-content: flex-end;
}

.stats-info {
    display: flex;
    gap: 1rem;
}

.stat-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    border-radius: 25px;
}

.stat-label {
    font-size: 0.9rem;
    color: #6b7280;
}

.stat-number {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--primary);
}

.stat-number.total {
    color: var(--primary);
}

.stat-number.active {
    color: #10b981;
}

.search-container {
    position: relative;
    min-width: 280px;
}

.search-container .search-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
}

.search-input {
    width: 100%;
    padding: 0.75rem 0.9rem 0.75rem 2.8rem;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    font-size: 0.9rem;
    transition: all 0.3s ease;
    background: white;
}

.search-input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    outline: none;
}

.filter-add-row {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.filter-container {
    min-width: 150px;
}

.filter-select {
    padding: 0.6rem 2rem 0.6rem 1rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.9rem;
    background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    cursor: pointer;
    height: 45px;
    width: 100%;
    box-sizing: border-box;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.filter-select:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    outline: none;
}

/* Loading State */
.loading-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 800px;
}

.loading-spinner {
    text-align: center;
    color: var(--primary);
}

.loading-spinner i {
    font-size: 2rem;
    margin-bottom: 1rem;
}

/* Section Tabs */
.section-tabs {
    display: flex;
    gap: 2rem;
    margin-bottom: 2rem;
    border-bottom: 1px solid #e5e7eb;
}

.tab-btn {
    padding: 1rem 0;
    border: none;
    background: transparent;
    color: #6b7280;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
}

.tab-btn:hover {
    color: var(--primary);
}

.tab-btn.active {
    color: var(--primary);
    border-bottom: 2px solid var(--primary);
}

/* Walk-Ins Grid */
.walk-ins-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 1.5rem;
}

.walk-in-card {
    background: white;
    border-radius: 16px;
    padding: 1.5rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    border-left: 4px solid #e9ecef;
    display: flex;
    flex-direction: column;
    height: fit-content;
}

.walk-in-card:hover {
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
    transform: translateY(-4px);
}

.walk-in-card.pending {
    border-left-color: #facc15;
}

.walk-in-card.in_progress {
    border-left-color: #10b981;
}

.walk-in-card.completed {
    border-left-color: var(--primary);
}

.walk-in-card.cancelled {
    border-left-color: #ef4444;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1rem;
}

.booking-id-row {
    display: flex;
    align-items: center;
    gap: 0.7rem;
}

.booking-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    align-items: flex-start;
}

.booking-id {
    background: var(--primary);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
    display: inline-block;
    width: fit-content;
}

.queue-number {
    background: #d1fae5;
    color: #047857;
    padding: 0.25rem 0.5rem;
    border-radius: 50px;
    font-size: 0.75rem;
    font-weight: 500;
    display: inline-block;
    width: fit-content;
    text-align: center;
    /* margin-top: 0.25rem; */
}

.status-badge {
    padding: 0.375rem 0.75rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.status-badge.pending {
    background: #fef3c7;
    color: #d97706;
}

.status-badge.in_progress {
    background: #d1fae5;
    color: #047857;
}

.status-badge.completed {
    background: #EADDF0;
    color: #623669;
}

.status-badge.cancelled {
    background: #fee2e2;
    color: #dc2626;
}

/* Pet Profile Section */
.pet-profile {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 0.75rem;
    padding: 0.5rem 0;
    background: transparent;
    border-radius: 12px;
    border: none;
}

.pet-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    overflow: hidden;
    border: none;
    box-shadow: none;
    position: relative;
    flex-shrink: 0;
}

.pet-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    position: absolute;
    top: 0;
    left: 0;
}

.pet-placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, var(--primary), #8b5cf6);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 50%;
}

.pet-details {
    flex: 1;
    min-width: 0;
    /* padding: 0.25rem 0; */
}

.pet-name {
    font-size: 1.1rem;
    color: var(--primary);
    margin: 0 0 0.4rem 0;
    font-weight: 600;
    line-height: 1.2;
}

.pet-info-row {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    margin-bottom: 0.5rem;
    flex-wrap: nowrap;
    line-height: 1.3;
    height: auto;
}

.pet-species {
    color: #6b7280;
    font-size: 0.85rem;
    font-weight: 600;
    text-transform: capitalize;
}

.separator {
    color: #9ca3af;
    font-weight: 500;
    margin: 0 0.1rem;
}

.pet-breed {
    color: #6b7280;
    font-size: 0.85rem;
}

.pet-size-badge {
    display: inline-block;
    color: var(--primary);
    background: #f3e5f5;
    padding: 0.3rem 0.8rem;
    border-radius: 50px;
    font-size: 0.75rem;
    font-weight: 500;
}

/* Card Content */
.card-content {
    flex: 1;
    margin-bottom: 0.7rem;
}


/* Special Notes Styling */
.special-notes {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 0.75rem;
    background: #f0f9ff;
    border-radius: 8px;
    border-left: 3px solid #3b82f6;
    margin-bottom: 0.5rem;
    width: 100%;
    box-sizing: border-box;
}

.special-notes i {
    color: #3b82f6;
    font-size: 0.8rem;
    /* margin-top: 0.1rem; */
    flex-shrink: 0;
}

.special-notes span {
    color: #374151;
    font-size: 0.8rem;
    line-height: 1.4;
    font-style: italic;
    word-wrap: break-word;
    flex: 1;
}

.price-info {
    /* margin-bottom: 0.5rem; */
    margin-top: 0.1rem;
    font-weight: 700;
}

.service-info,
.groomer-info,
.price-info,
.session-info,
.photos-info {
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 500;
    color: var(--primary);
}

.service-info i,
.groomer-info i,
.price-info i,
.session-info i,
.photos-info i {
    font-size: 0.8rem;
    width: 16px;
    color: #6b7280;
}

.datetime-info {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.date-item,
.time-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #374151;
    font-size: 0.86rem;
}

.date-item i,
.time-item i {
    color: #6b7280;
    width: 16px;
}

.session-info {
    width: 100%;
    max-width: 100%;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    background: #d1fae5;
    padding: 0.5rem 0.75rem;
    border-radius: 8px;
    border-left: 3px solid #10b981;
}


/* Card Actions */
.card-actions {
    display: flex;
    gap: 0.5rem;
    margin-top: auto;
}

.action-btn {
    flex: 1;
    min-width: max-content;
    padding: 0.6rem 0.75rem;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.8rem;
    font-weight: 600;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    text-align: center;
    white-space: nowrap;
}

.view-btn {
    background: var(--primary);
    color: white;
}

.view-btn:hover {
    background: var(--primary-hover);
}

.action-btn.rate-btn {
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    border: 1px solid #f59e0b;
    color: #ea580c;
    transition: all 0.2s ease;
    cursor: pointer;
}

.action-btn.rate-btn:hover {
    background: linear-gradient(135deg, #fde68a 0%, #fcd34d 100%);
    border-color: #d97706;
    color: #c2410c;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

/* Horizontal Rating Display */
.rating-display-horizontal {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem;
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    border: 1px solid #f59e0b;
    border-radius: 8px;
    margin-bottom: 1rem;
    box-shadow: 0 2px 4px rgba(245, 158, 11, 0.1);
}

.rating-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.rating-score {
    font-size: 1.25rem;
    font-weight: 700;
    color: #92400e;
}

.rating-max {
    font-size: 1rem;
    color: #78716c;
    font-weight: 500;
}

.stars-horizontal {
    display: flex;
    gap: 0.15rem;
    margin-left: 0.5rem;
}

.star-small {
    font-size: 0.85rem;
    color: #d1d5db;
    transition: color 0.2s ease;
}

.star-small.filled {
    color: #fbbf24;
}

.rating-label {
    font-size: 0.85rem;
    color: #92400e;
    font-weight: 500;
    font-style: italic;
}

/* Empty State */
.empty-state {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 750px;
    padding: 3rem 2rem;
}

.empty-state-content {
    text-align: center;
    max-width: 550px;
}

.empty-icon {
    width: 160px;
    height: 160px;
    filter: grayscale(20%);
    margin-bottom: 0.3rem;
}

.empty-state-content .title {
    font-size: 1.5rem;
    color: var(--primary);
    margin-bottom: 0.3rem;
    font-weight: 600;
}

.empty-state-content .subtitle {
    color: #636e72;
    margin-bottom: 1rem;
    line-height: 1.5;
}

.primary-btn {
    background-color: #623669;
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s ease;
    text-decoration: none;
    display: inline-block;
    font-size: 0.9rem;
}

.primary-btn:hover {
    background-color: #502d56;
}

.secondary-btn {
    border: 1px solid #623669;
    color: #623669;
    background-color: #fff;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s ease;
    text-decoration: none;
    display: inline-block;
}

.secondary-btn:hover {
    background-color: #f0e6f3;
}

.action-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
}

.plus-green {
    color: #10b981;
    /* Tailwind emerald-500 / green */
    /* font-weight: bold; */
    margin: 0 4px;
}

/* Mobile Responsive */
@media (max-width: 900px) {
    .walk-ins-layout {
        grid-template-columns: 1fr;
    }

    .main-content {
        padding: 16px;
    }

    .walk-ins-header {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
    }

    .walk-ins-header h1 {
        text-align: center;
        margin-bottom: 0;
    }

    .header-controls {
        flex-direction: column;
        gap: 12px;
        width: 100%;
    }

    .stats-info {
        justify-content: center;
    }

    .search-container {
        width: 100%;
        min-width: auto;
    }

    .search-input {
        width: 100%;
    }

    .filter-add-row {
        flex-direction: row;
        gap: 12px;
        width: 100%;
    }

    .filter-container {
        flex: 1;
        min-width: auto;
    }

    .filter-select {
        width: 100%;
    }

    .section-tabs {
        gap: 1.5rem;
        /* justify-content: flex-start;  */
        /* overflow-x: auto; */
    }

    .walk-ins-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
    }

    .action-buttons {
        flex-direction: column;
        align-items: center;
    }

    .primary-btn,
    .secondary-btn {
        width: 100%;
        max-width: 280px;
    }
}

@media (max-width: 768px) {
    .main-content {
        padding: 16px;
    }

    .walk-ins-header h1 {
        font-size: 1.4rem;
    }

    .stats-info {
        gap: 0.75rem;
    }

    .stat-item {
        padding: 0.6rem 0.8rem;
        flex: 1;
        max-width: 140px;
        justify-content: center;
    }

    .stat-label {
        font-size: 0.85rem;
    }

    .stat-number {
        font-size: 1rem;
    }

    .pet-profile {
        padding: 0.5rem 0;
    }

    .pet-avatar {
        width: 50px;
        height: 50px;
    }

    .pet-name {
        font-size: 1rem;
        margin-bottom: 0.3rem;
    }

    .pet-info-row {
        margin-bottom: 0.4rem;
        gap: 0.3rem;
    }

    .pet-size-badge {
        padding: 0.25rem 0.6rem;
        margin-top: 0.05rem;
    }

    .empty-state {
        min-height: 60vh;
        padding: 2rem 1rem;
    }

    .empty-icon {
        width: 140px;
        height: 140px;
    }

    .empty-state-content .title {
        font-size: 1.3rem;
    }

    .empty-state-content .subtitle {
        font-size: 0.9rem;
    }

    .action-btn {
        padding: 0.5rem 0.6rem;
        font-size: 0.75rem;
    }
}

@media (max-width: 480px) {
    .main-content {
        padding: 12px;
    }

    .walk-ins-header h1 {
        font-size: 1.3rem;
    }

    .stats-info {
        gap: 0.5rem;
    }

    .stat-item {
        padding: 0.5rem 0.6rem;
        max-width: 120px;
    }

    .stat-label {
        font-size: 0.8rem;
    }

    .stat-number {
        font-size: 0.95rem;
    }

    .search-input,
    .filter-select {
        padding: 0.6rem 0.8rem;
        font-size: 0.85rem;
    }

    .search-input {
        padding-left: 2.5rem;
    }

    .tab-btn {
        font-size: 0.8rem;
        gap: 0.375rem;
    }

    .tab-btn i {
        font-size: 0.8rem;
    }

    .walk-in-card {
        padding: 1.25rem;
    }

    .booking-id {
        padding: 0.4rem 0.8rem;
        font-size: 0.8rem;
    }

    .status-badge {
        padding: 0.3rem 0.6rem;
        font-size: 0.7rem;
    }

    .pet-profile {
        gap: 0.75rem;
        padding: 0.4rem 0;
    }

    .pet-avatar {
        width: 45px;
        height: 45px;
    }

    .pet-name {
        font-size: 0.95rem;
        margin-bottom: 0.25rem;
    }

    .pet-info-row {
        gap: 0.25rem;
        margin-bottom: 0.35rem;
    }

    .separator {
        margin: 0 0.05rem;
    }

    .pet-species,
    .pet-breed {
        font-size: 0.8rem;
    }

    .pet-size-badge {
        padding: 0.2rem 0.5rem;
        font-size: 0.7rem;
        margin-top: 0;
    }

    .service-info,
    .groomer-info,
    .price-info {
        font-size: 0.9rem;
    }

    .date-item,
    .time-item {
        font-size: 0.85rem;
    }

    .action-btn {
        padding: 0.45rem 0.4rem;
        font-size: 0.7rem;
        gap: 0.25rem;
    }

    .action-btn i {
        font-size: 0.9rem;
    }

    .empty-state {
        min-height: 50vh;
        padding: 1.5rem 1rem;
    }

    .empty-icon {
        width: 120px;
        height: 120px;
    }

    .empty-state-content .title {
        font-size: 1.2rem;
    }

    .empty-state-content .subtitle {
        font-size: 0.85rem;
    }

    .primary-btn,
    .secondary-btn {
        padding: 0.8rem 1.5rem;
        font-size: 0.9rem;
        width: 100%;
    }

    .action-buttons {
        gap: 0.75rem;
    }
}

@media (max-width: 375px) {
    .main-content {
        padding: 8px;
    }

    .walk-ins-header h1 {
        font-size: 1.2rem;
    }

    .stat-item {
        padding: 0.45rem 0.5rem;
    }

    .stat-label {
        font-size: 0.75rem;
    }

    .stat-number {
        font-size: 0.9rem;
    }

    .search-input,
    .filter-select {
        padding: 0.55rem 0.7rem;
        font-size: 0.8rem;
    }

    .search-input {
        padding-left: 2.3rem;
    }

    .search-container .search-icon {
        left: 0.8rem;
        font-size: 0.9rem;
    }

    .tab-btn {
        padding: 0.45rem 0.8rem;
        font-size: 0.75rem;
    }

    .walk-in-card {
        padding: 1rem;
    }

    .booking-id {
        padding: 0.35rem 0.7rem;
        font-size: 0.75rem;
    }

    .queue-number {
        padding: 0.2rem 0.4rem;
        font-size: 0.7rem;
    }

    .status-badge {
        padding: 0.25rem 0.5rem;
        font-size: 0.65rem;
    }

    .pet-profile {
        gap: 0.6rem;
        padding: 0.3rem 0;
    }

    .pet-avatar {
        width: 40px;
        height: 40px;
    }

    .pet-placeholder i {
        font-size: 1.2rem;
    }

    .pet-name {
        font-size: 0.9rem;
        margin-bottom: 0.2rem;
    }

    .pet-info-row {
        gap: 0.2rem;
        margin-bottom: 0.3rem;
    }

    .pet-species,
    .pet-breed {
        font-size: 0.75rem;
    }

    .separator {
        margin: 0;
    }

    .pet-size-badge {
        font-size: 0.7rem;
        padding: 0.15rem 0.4rem;
        margin-top: 0;
    }

    .service-info,
    .groomer-info,
    .price-info {
        font-size: 0.85rem;
    }

    .date-item,
    .time-item {
        font-size: 0.8rem;
    }

    .session-info,
    .photos-info {
        padding: 0.4rem 0.6rem;
        font-size: 0.8rem;
    }

    .card-actions {
        gap: 0.3rem;
    }

    .action-btn {
        padding: 0.4rem 0.3rem;
        font-size: 0.65rem;
        min-width: 80px;
    }

    .action-btn i {
        font-size: 0.85rem;
    }

    .empty-icon {
        width: 100px;
        height: 100px;
    }

    .empty-state-content .title {
        font-size: 1.1rem;
    }

    .empty-state-content .subtitle {
        font-size: 0.8rem;
        line-height: 1.4;
    }

    .primary-btn,
    .secondary-btn {
        padding: 0.7rem 1.2rem;
        font-size: 0.85rem;
    }

    .action-buttons {
        gap: 0.5rem;
    }
}</style>