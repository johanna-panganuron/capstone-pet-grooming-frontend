<!-- src\views\pet_owner\MyAppointments.vue -->
<template>
  <div class="appointments-layout">
    <PetOwnerSidebar />
    <div class="main-area">

      <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

      <div class="main-content">
        <div v-if="appointments.length > 0" class="appointments-header">
          <h1>My Appointments</h1>
          <div class="header-controls">
            <div class="stats-info">
              <div class="stat-item">
                <span class="stat-label">In Session:</span>
                <span class="stat-number in_session">{{ activeInProgressCount }} </span>
              </div>
              <!-- <div class="stat-item">
                <span class="stat-label">Total Spent:</span>
                <span class="stat-number total-spent">{{ formatPrice(totalSpent) }}</span>
              </div> -->
            </div>

            <div class="search-container">
              <i class="fas fa-search search-icon"></i>
              <input type="text" v-model="searchTerm" @input="handleSearchInput" placeholder="Search appointments..."
                class="search-input" />
            </div>

            <div class="filter-add-row">
              <div class="filter-container">
                <select v-model="selectedStatusFilter" @change="handleFilterChange" class="filter-select">
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="in_progress">In Session</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no_show">No Show</option>
                </select>
              </div>
              <!-- <button @click="showBookModal = true" class="add-appointment-btn">-->
              <button @click="$router.push('/pet-owner/book-appointment')" class="add-appointment-btn">
                <i class="fas fa-plus-circle"></i>
                <span class="btn-text">Book Appointment</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="loading-state">
          <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading appointments...</p>
          </div>
        </div>

        <!-- Appointments Section -->
        <div class="appointments-section" v-else>
          <!-- Only show tabs if user has appointments -->
          <div v-if="appointments.length > 0" class="section-tabs">
            <button @click="changeTab('today')" :class="['tab-btn', { active: activeTab === 'today' }]">
              <i class="fas fa-calendar-day"></i> Today ({{ todayAppointments.length }})
            </button>
            <button @click="changeTab('upcoming')" :class="['tab-btn', { active: activeTab === 'upcoming' }]">
              <i class="fas fa-calendar-plus"></i> Upcoming ({{ upcomingAppointments.length }})
            </button>
            <button @click="changeTab('history')" :class="['tab-btn', { active: activeTab === 'history' }]">
              <i class="fa-solid fa-calendar-check"></i> Completed ({{ completedAppointments.length }})
            </button>
            <button @click="changeTab('all')" :class="['tab-btn', { active: activeTab === 'all' }]">
              <i class="fas fa-list"></i> All Appointments ({{ filteredAppointments.length }})
            </button>
          </div>

          <!-- Show appointments if current tab has appointments -->
          <div v-if="currentTabAppointments.length > 0">
            <div class="appointments-grid">
              <!-- Your existing appointment cards go here -->
              <div v-for="appointment in paginatedAppointments" :key="appointment.id" class="appointment-card"
                :class="appointment.status">
                <!-- Card Header -->
                <!-- Card Header -->
                <div class="card-header">
                  <div class="id-queue-container">
                    <div class="appointment-id">#{{ appointment.id }}</div>
                    <!-- Only show queue number for non-completed appointments -->
                    <div v-if="appointment.daily_queue_number && appointment.status !== 'completed'" class="queue-number">
                      Queue #{{ appointment.daily_queue_number }}
                    </div>
                  </div>
                  <span class="status-badge" :class="appointment.status">
                    {{ formatStatus(appointment.status) }}
                  </span>
                </div>
                <!-- Pet Profile Section -->
                <div class="pet-profile" v-if="appointment.pet">
                  <div class="pet-avatar">
                    <img v-if="appointment.pet.photo_url || appointment.pet.photo"
                      :src="getPhotoUrl(appointment.pet.photo_url || appointment.pet.photo)" :alt="appointment.pet.name"
                      class="pet-photo" @error="handleImageError" />
                    <div class="pet-placeholder"
                      :style="{ display: (appointment.pet.photo_url || appointment.pet.photo) ? 'none' : 'flex' }">
                      <i class="fas fa-paw"></i>
                    </div>
                  </div>

                  <div class="pet-details">
                    <h4 class="pet-name">{{ appointment.pet.name || 'Unknown Pet' }}</h4>
                    <div class="pet-info-row">
                      <span class="pet-species" v-if="appointment.pet.species || appointment.pet.type">
                        {{ formatPetSpecies(appointment.pet.species || appointment.pet.type) }}
                      </span>
                      <span class="separator"
                        v-if="(appointment.pet.species || appointment.pet.type) && appointment.pet.breed">•</span>
                      <span class="pet-breed" v-if="appointment.pet.breed">{{ appointment.pet.breed }}</span>
                    </div>
                    <span class="pet-size-badge" v-if="appointment.pet.size">{{ formatPetSize(appointment.pet.size)
                    }}</span>
                  </div>
                </div>
                <!-- Appointment Details -->
                <div class="card-content">
                  <div class="appointment-info">
                    <div class="service-info">
                      <i class="fas fa-cut"></i>
                      <span class="service-name" v-html="getFullServiceName(appointment)"></span>
                    </div>

                    <div class="datetime-info">
                      <div class="date-item">
                        <i class="fas fa-calendar-day"></i>
                        <span>{{ formatDate(appointment.actual_date || appointment.preferred_date) }}</span>
                      </div>
                      <div class="time-item">
                        <i class="fas fa-clock"></i>
                        <span>{{ formatTime12Hour(appointment.actual_time || appointment.preferred_time) }}</span>
                      </div>
                      <div class="total-amount">
                        Total = <span class="total-amount">{{ formatPrice(appointment.total_amount) }}</span>
                      </div>

                    </div>

                    <div v-if="appointment.special_notes" class="special-notes">
                      <i class="fas fa-sticky-note"></i>
                      <span>{{ appointment.special_notes }}</span>
                    </div>

                    <!-- Update the session info display in your template -->
                    <span
                      v-if="appointment.session_data && appointment.session_data.start_time && !appointment.session_data.end_time"
                      class="session-info">
                      <i class="fas fa-play-circle"></i>
                      <span>Session started: {{ formatTimeOnlyForSession(appointment.session_data.start_time) }}</span>
                    </span>
                    <!-- <div v-if="appointment.matted_coat_fee && appointment.matted_coat_fee > 0" class="fee-info"> 
                    <i class="fas fa-dollar-sign"></i>
                    <span>+ Matted Coat Fee: ₱{{ appointment.matted_coat_fee }}</span>
                  </div> -->
                  </div>
                </div>

                <!-- Rating Display (for completed appointments with ratings) -->
                <div v-if="appointment.status === 'completed' && hasExistingRating(appointment)"
                  class="rating-display-horizontal">
                  <div class="rating-info">
                    <!-- <i class="fas fa-star rating-icon"></i> -->
                    <span class="rating-score">{{ appointment.rating_score || appointment.rating }}</span>
                    <span class="rating-max">/ 5</span>
                    <div class="stars-horizontal">
                      <i v-for="star in 5" :key="star" class="fas fa-star star-small"
                        :class="{ 'filled': star <= (appointment.rating_score || appointment.rating) }"></i>
                    </div>
                  </div>
                  <span class="rating-label">Your Rating</span>
                </div>

                <!-- Existing Card Actions -->
                <div class="card-actions">
                  <button v-if="canModifyAppointment(appointment)" @click="editAppointment(appointment.id)"
                    class="action-btn edit-btn">
                    <i class="fas fa-edit"></i>
                    <span class="btn-text">Edit</span>
                  </button>

                  <button v-if="canCancelAppointment(appointment)" @click="cancelAppointment(appointment.id)"
                    class="action-btn cancel-btn">
                    <i class="fa-solid fa-xmark"></i>
                    <span class="btn-text">Cancel</span>
                  </button>

                  <!-- Rating button - only show for completed appointments without existing rating -->
                  <button v-if="appointment.status === 'completed' && !hasExistingRating(appointment)"
                    @click="openRatingModal(appointment)" class="action-btn rate-btn">
                    <i class="fas fa-star"></i>
                    <span class="btn-text">Rate</span>
                  </button>

                  <!-- Always show View Details button -->
                  <button @click="viewAppointmentDetails(appointment.id)" class="action-btn view-btn">
                    <i class="fas fa-eye"></i>
                    <span class="btn-text">View Details</span>
                  </button>
                </div>
              </div>
            </div>
            <!-- Pagination Component -->
            <Pagination v-if="currentTabAppointments.length > itemsPerPage" :totalItems="currentTabAppointments.length"
              :itemsPerPage="itemsPerPage" :currentPage="currentPage" itemLabel="Appointments"
              @page-changed="changePage" />
          </div>
          <div v-else class="empty-state">
            <div class="empty-state-content">
              <!-- No appointments at all (new user) -->
              <div v-if="appointments.length === 0">
                <img src="/empty-calendar-paw.png" alt="No Appointments" class="empty-icon" />
                <h2 class="title">No Appointments Yet</h2>
                <p class="subtitle">
                  You haven't booked any appointments yet. Book your first appointment to get started!
                </p>
                <button @click="$router.push('/pet-owner/book-appointment')" class="primary-btn">
                  <i class="fas fa-plus"></i> Book Your First Appointment
                </button>
              </div>
              <!-- Show empty state message for current tab -->

              <!-- Tab-specific empty states (user has appointments, but none in current tab) -->
              <div v-else-if="activeTab === 'today'">
                <img src="/empty-calendar-paw.png" alt="No Appointments Today" class="empty-icon" />
                <h2 class="title">No Appointments Today</h2>
                <p class="subtitle">
                  You don't have any appointments scheduled for today. Check your upcoming appointments or book a new one.
                </p>
                <div class="action-buttons">
                  <button @click="changeTab('upcoming')" class="secondary-btn">
                    <i class="fas fa-calendar-plus"></i> View Upcoming
                  </button>
                  <button @click="$router.push('/pet-owner/book-appointment')" class="primary-btn">
                    <!-- <button @click="showBookModal = true" class="primary-btn"> -->
                    <i class="fas fa-plus"></i> Book Appointment
                  </button>
                </div>
              </div>

              <!-- Upcoming tab empty -->
              <div v-else-if="activeTab === 'upcoming'">
                <img src="/empty-calendar-paw.png" alt="No Upcoming Appointments" class="empty-icon" />
                <h2 class="title">No Upcoming Appointments</h2>
                <p class="subtitle">
                  You don't have any upcoming appointments scheduled. Book a new appointment to get started.
                </p>
                <div class="action-buttons">
                  <button @click="changeTab('all')" class="secondary-btn">
                    <i class="fas fa-list"></i> View All
                  </button>
                  <button @click="showBookModal = true" class="primary-btn">
                    <i class="fas fa-plus"></i> Book Appointment
                  </button>
                </div>
              </div>

              <!-- History/Completed tab empty -->
              <div v-else-if="activeTab === 'history'">
                <img src="/empty-calendar-paw.png" alt="No Completed Appointments" class="empty-icon" />
                <h2 class="title">No Completed Appointments</h2>
                <p class="subtitle">
                  You don't have any completed appointments yet. Once you complete appointments, they'll appear here.
                </p>
                <div class="action-buttons">
                  <button @click="changeTab('upcoming')" class="secondary-btn">
                    <i class="fas fa-calendar-plus"></i> View Upcoming
                  </button>
                  <button @click="showBookModal = true" class="primary-btn">
                    <i class="fas fa-plus"></i> Book Appointment
                  </button>
                </div>
              </div>

              <!-- All tab with search/filter results empty -->
              <div v-else>
                <img src="/empty-calendar-paw.png" alt="No Appointments Found" class="empty-icon" />
                <h2 class="title">No Appointments Found</h2>
                <p class="subtitle">
                  Try adjusting your search or filters, or book a new appointment.
                </p>
                <div class="action-buttons">
                  <button @click="clearSearchAndFilters" class="secondary-btn">
                    <i class="fas fa-times"></i> Clear Search
                  </button>
                  <button @click="showBookModal = true" class="primary-btn">
                    <i class="fas fa-plus"></i> Book Appointment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Appointment Details Modal -->
      <AppointmentDetailsModal :show="showDetailsModal" :appointment="selectedAppointment" @close="closeDetailsModal"
        @update-appointment="handleUpdateAppointment" @show-rating-modal="openRatingModal" />

      <!-- Edit Appointment Modal -->
      <EditAppointmentModal :show="showEditModal" :appointment="selectedAppointment" @close="closeEditModal"
        @appointment-updated="handleAppointmentUpdated" />

      <!-- Rating Modal -->
      <RatingModal :show="showRatingModal" :appointment="selectedAppointment" @close="closeRatingModal"
        @rating-submitted="handleRatingSubmitted" />

    </div>
  </div>
</template>

<script>
import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue';
import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue';
import AppointmentDetailsModal from '@/components/pet_owner/AppointmentDetailsModal.vue';
import EditAppointmentModal from '@/components/pet_owner/AppointmentEditModal.vue';
import RatingModal from '@/components/pet_owner/AppointmentRatingModal.vue';
import Pagination from '@/components/Pagination.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'MyAppointments',
  components: {
    PetOwnerNavbar,
    PetOwnerSidebar,
    AppointmentDetailsModal,
    EditAppointmentModal,
    RatingModal,
    Pagination
  },
  data() {
    return {
      // Loading and modal states
      user: null,
      isLoading: true,
      showDetailsModal: false,
      showEditModal: false,
      showRatingModal: false,

      // Data states
      appointments: [],
      pets: [],
      filteredAppointments: [],
      selectedAppointment: null,

      // Filter and search states
      searchTerm: '',
      selectedStatusFilter: '',
      activeTab: 'today',

      // Pagination states
      currentPage: 1,
      itemsPerPage: 8,

      // Stats
      totalAppointments: 0,
      upcomingCount: 0,
      activeInProgressCount: 0,
      totalSpent: 0,
      spendingStats: null,

      isRefreshing: false,
      lastBookedAppointmentId: null, 
      appointmentIds: new Set() 
    };
  },
  computed: {
    upcomingAppointments() {
      return this.filteredAppointments.filter(appointment =>
        ['pending', 'confirmed', 'in_progress'].includes(appointment.status)
      );
    },

    completedAppointments() {
      return this.filteredAppointments.filter(appointment =>
        appointment.status === 'completed'
      );
    },
    getFullServiceName() {
      return (appointment) => {
        if (!appointment) return 'Service not available';

        const services = [];

        // Add primary service
        if (appointment.service_name) {
          services.push(appointment.service_name);
        }

        // Add additional services
        if (appointment.additional_services && appointment.additional_services.length > 0) {
          appointment.additional_services.forEach(service => {
            services.push(service.name);
          });
        }

        return services.length > 0
          ? services.join(' <span style="color: #10b981;">+</span> ')
          : 'Service not available';
      };
    },
    todayAppointments() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      return this.filteredAppointments.filter(appointment => {
        const appointmentDate = new Date(appointment.actual_date || appointment.preferred_date);
        appointmentDate.setHours(0, 0, 0, 0);
        return appointmentDate.getTime() === today.getTime();
      });
    },

    currentTabAppointments() {
      switch (this.activeTab) {
        case 'today':
          return this.todayAppointments;
        case 'upcoming':
          return this.upcomingAppointments;
        case 'history':
          return this.completedAppointments;
        default:
          return this.filteredAppointments;
      }
    },

    paginatedAppointments() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.currentTabAppointments.slice(start, end);
    }
  },
  async created() {
    this.checkAuthAndLoadUser();
    await this.fetchInitialData();

    // Listen for payment completion events
    window.addEventListener('paymentCompleted', this.handlePaymentCompleted);
  },

  beforeDestroy() {
    // Clean up event listeners
    window.removeEventListener('paymentCompleted', this.handlePaymentCompleted);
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

      // Clear search and filters when switching to specific tabs for better UX
      if (tab !== 'all') {
        this.searchTerm = '';
        this.selectedStatusFilter = '';
        this.filterAppointments();
      }
    },

    // Updated filter methods to reset pagination
    handleSearchInput() {
      this.currentPage = 1;
      this.filterAppointments();
    },

    handleFilterChange() {
      this.currentPage = 1;
      this.filterAppointments();
    },

    closeBookModal() {
      if (this.showBookModal) {
        console.log('📝 Closing book modal');
        this.showBookModal = false;

        // Clear any modal state
        this.$nextTick(() => {
          console.log('📝 Book modal closed completely');

          // Reset any pending states that might cause issues
          if (this.isRefreshing) {
            console.log('⚠️ Clearing stuck refresh state');
            this.isRefreshing = false;
          }
        });
      }
    },

    async refreshAppointmentsList() {
      if (this.isRefreshing) {
        console.log('⚠️ Already refreshing appointments');
        return;
      }

      this.isRefreshing = true;

      try {
        console.log('🔄 Manually refreshing appointments...');
        await this.fetchAppointments();
        this.calculateStats();
        console.log('✅ Manual refresh completed');
      } catch (error) {
        console.error('❌ Error during manual refresh:', error);
        this.showErrorMessage('Failed to refresh appointments');
      } finally {
        this.isRefreshing = false;
      }
    },
    async handleAppointmentBooked(appointmentData) {
      console.log('🏥 MyAppointments: handleAppointmentBooked called', appointmentData);

      if (this.isRefreshing) {
        console.log('⚠️ Already refreshing, ignoring duplicate call');
        return;
      }

      const appointmentId = appointmentData.appointment?.id;

      if (appointmentId && (
        this.lastBookedAppointmentId === appointmentId ||
        this.appointmentIds.has(appointmentId) ||
        this.appointments.some(apt => apt.id === appointmentId)
      )) {
        console.log('⚠️ Appointment already exists:', appointmentId);
        return;
      }

      this.isRefreshing = true;
      this.lastBookedAppointmentId = appointmentId;

      try {
        this.closeBookModal();

        console.log('🔄 Doing full refresh to prevent duplicates');
        await this.fetchAppointments();
        await this.fetchSpendingStats(); // Refresh spending stats too
        this.calculateStats();
        this.filterAppointments();

        this.currentPage = 1;
        console.log('✅ Appointments refreshed successfully');

      } catch (error) {
        console.error('❌ Error handling appointment booked:', error);
        this.showErrorMessage('Appointment created but failed to update the list. Please refresh the page.');
      } finally {
        this.isRefreshing = false;
        setTimeout(() => {
          this.lastBookedAppointmentId = null;
        }, 5000);
      }
    },
    handleVisibilityChange() {
      if (!document.hidden && !this.isRefreshing) {
        console.log('👁️ Page became visible, checking for updates');
        // Optional: refresh appointments when user returns to tab
        // this.fetchAppointments();
      }
    },
    // In MyAppointments.vue, update this method:
    handleUpdateAppointment(updatedAppointment) {
      // Update the appointment in the appointments array
      const index = this.appointments.findIndex(apt => apt.id === updatedAppointment.id);
      if (index !== -1) {
        this.appointments.splice(index, 1, updatedAppointment);
      }

      // ✅ CRITICAL: Also update the selectedAppointment for the modal
      if (this.selectedAppointment && this.selectedAppointment.id === updatedAppointment.id) {
        this.selectedAppointment = updatedAppointment;
        console.log('✅ Updated selectedAppointment with rating data:', updatedAppointment.rating_data);
      }

      // Refresh filtered appointments
      this.filterAppointments();
    },
    async handlePaymentCompleted(paymentData) {
      console.log('💳 Payment completed:', paymentData);

      // Wait a moment for backend to process
      setTimeout(async () => {
        try {
          await this.fetchAppointments();
          this.calculateStats();
          this.filterAppointments();

          Swal.fire({
            icon: 'success',
            title: 'Payment Successful!',
            text: 'Your payment has been processed and appointment confirmed.',
            timer: 3000,
            showConfirmButton: false
          });
        } catch (error) {
          console.error('Error refreshing after payment:', error);
        }
      }, 1000);
    },
    async fetchInitialData() {
      this.isLoading = true;
      try {
        await this.fetchAppointments(); // Fetch appointments first
        await this.fetchSpendingStats(); // Then fetch spending stats
        this.calculateStats(); // Calculate other stats
      } catch (error) {
        console.error('Error fetching initial data:', error);
        this.showErrorMessage('Failed to load appointments data');
      } finally {
        this.isLoading = false;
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
        'ferret': 'Ferret',

      };

      return speciesMap[species.toLowerCase()] || species.charAt(0).toUpperCase() + species.slice(1).toLowerCase();
    },

    // UPDATED METHOD: Check if time is already in 12-hour format before converting
    formatTime12Hour(timeStr) {
      if (!timeStr) return 'Not set';

      console.log('🕐 Formatting time input:', timeStr);

      // If already in 12-hour format (contains AM/PM), return as-is
      if (timeStr.includes('AM') || timeStr.includes('PM')) {
        console.log('✅ Already 12-hour format:', timeStr);
        return timeStr;
      }

      // Handle 24-hour format conversion (like "13:00:00" or "13:00")
      if (timeStr.includes(':')) {
        const timeParts = timeStr.split(':');
        const hours = parseInt(timeParts[0]);
        const minutes = timeParts[1] || '00';

        console.log('🔄 Converting 24-hour format:', {
          original: timeStr,
          hours: hours,
          minutes: minutes
        });

        // Validate hours
        if (isNaN(hours) || hours < 0 || hours > 23) {
          console.error('❌ Invalid hours:', hours);
          return timeStr; // Return original if invalid
        }

        // Convert to 12-hour format manually
        let displayHours = hours;
        let ampm = 'AM';

        if (hours === 0) {
          displayHours = 12; // 00:xx becomes 12:xx AM
        } else if (hours === 12) {
          displayHours = 12; // 12:xx stays 12:xx PM
          ampm = 'PM';
        } else if (hours > 12) {
          displayHours = hours - 12; // 13:xx becomes 1:xx PM
          ampm = 'PM';
        }
        // hours 1-11 stay the same with AM

        const formattedTime = `${displayHours}:${minutes} ${ampm}`;

        console.log('✅ Converted to 12-hour:', {
          input: timeStr,
          output: formattedTime,
          hours24: hours,
          hours12: displayHours,
          ampm: ampm
        });

        return formattedTime;
      }

      // Fallback: try to parse as Date if not in expected format
      try {
        const time = new Date(timeStr);
        if (!isNaN(time.getTime())) {
          const result = time.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          console.log('📅 Parsed as Date object:', { input: timeStr, output: result });
          return result;
        }
      } catch (error) {
        console.error('❌ Error parsing time as Date:', error);
      }

      // If all else fails, return the original string
      console.log('⚠️ Returning original time string:', timeStr);
      return timeStr;
    },
    // Add this method to format just the time portion
    formatTimeOnlyForSession(dateTimeStr) {
      if (!dateTimeStr) return 'Not recorded';

      try {
        const date = new Date(dateTimeStr);

        if (isNaN(date.getTime())) {
          return dateTimeStr;
        }

        return date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      } catch (error) {
        console.error('Error formatting session time:', error);
        return dateTimeStr;
      }
    },
    // In the fetchSpendingStats method
    async fetchSpendingStats() {
      try {
        console.log('💰 Fetching spending stats...');
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/appointments/stats/spending', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          this.spendingStats = response.data.data;
          this.totalSpent = response.data.data.total_spent;
          console.log('✅ Spending stats loaded:', this.spendingStats);
        }
      } catch (error) {
        console.error('❌ Error fetching spending stats:', error);
        // Fallback to calculating from local data if API fails
        this.calculateTotalSpentFromLocalData();
      }
    },
    formatPrice(amount) {
      if (!amount) return '₱0.00';
      return '₱' + parseFloat(amount)
        .toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        .replace(/,/g, ', ');
    },
    // Add this method to calculate from local data
    calculateTotalSpentFromLocalData() {
      console.log('🔄 Calculating total spent from local data...');
      this.totalSpent = this.appointments
        .filter(appointment =>
          appointment.status === 'completed' &&
          (appointment.payment_status === 'paid' || !appointment.payment_status)
        )
        .reduce((total, appointment) => total + parseFloat(appointment.total_amount || 0), 0);

      console.log('💵 Local total spent:', this.totalSpent);
    },
    // In your calculateStats method
    calculateStats() {
      console.log('📊 Calculating stats...');

      this.totalAppointments = this.appointments.length;

      // Debug: Check all appointment statuses
      const statusCounts = {};
      this.appointments.forEach(appt => {
        statusCounts[appt.status] = (statusCounts[appt.status] || 0) + 1;
      });
      console.log('📋 Appointment status counts:', statusCounts);

      // Calculate upcoming count (pending + confirmed + in_progress + waiting)
      this.upcomingCount = this.appointments.filter(appointment =>
        ['pending', 'confirmed', 'in_progress', 'waiting'].includes(appointment.status)
      ).length;

      // Calculate active in_progress count - use the exact value from database
      this.activeInProgressCount = this.appointments.filter(appointment =>
        appointment.status === 'in_progress'
      ).length;

      console.log('🔍 Active (in_progress) appointments found:', this.activeInProgressCount);

      // If spending stats API failed, calculate from local data
      if (this.totalSpent === 0) {
        this.calculateTotalSpentFromLocalData();
      }

      console.log('📈 Stats calculated:', {
        total: this.totalAppointments,
        upcoming: this.upcomingCount,
        active: this.activeInProgressCount,
        spent: this.totalSpent
      });
    },
    async fetchAppointments() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/appointments', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const fetchedAppointments = response.data.data || [];
        // DEBUG: Log the raw API response
        console.log('📦 Raw API response:', response.data);
        console.log('🔍 Fetched appointments count:', fetchedAppointments.length);

        // DEBUG: Check if any appointments have in_progress status
        const inProgressAppointments = fetchedAppointments.filter(a => a.status === 'in_progress');
        console.log('🔍 in_progress appointments from API:', inProgressAppointments);

        if (inProgressAppointments.length > 0) {
          console.log('✅ Found in_progress appointment:', inProgressAppointments[0]);
        } else {
          console.log('❌ No in_progress appointments found in API response');

          // Check what status values we actually got
          const statuses = [...new Set(fetchedAppointments.map(a => a.status))];
          console.log('📋 Available statuses in response:', statuses);
        }

        // DEBUG: Check for completed and paid appointments
        const completedPaid = fetchedAppointments.filter(apt =>
          apt.status === 'completed' && apt.payment_status === 'paid'
        );
        console.log('Completed + Paid appointments:', completedPaid);

        // DEBUG: Check for just completed appointments
        const justCompleted = fetchedAppointments.filter(apt => apt.status === 'completed');
        console.log('Just completed appointments:', justCompleted);

        // Enhanced deduplication with detailed logging
        const uniqueAppointments = [];
        const seenIds = new Set();
        const duplicates = [];

        fetchedAppointments.forEach(appointment => {
          if (!seenIds.has(appointment.id)) {
            seenIds.add(appointment.id);
            uniqueAppointments.push(appointment);
          } else {
            duplicates.push(appointment.id);
            console.warn('🔄 Duplicate appointment found:', appointment.id);
          }
        });

        console.log('📊 Fetched appointments:', fetchedAppointments.length);
        console.log('📊 After deduplication:', uniqueAppointments.length);
        if (duplicates.length > 0) {
          console.warn('⚠️ Duplicates removed:', duplicates);
        }

        // Sort by creation date and preferred date
        uniqueAppointments.sort((a, b) => {
          const dateA = new Date(a.created_at || a.preferred_date);
          const dateB = new Date(b.created_at || b.preferred_date);
          return dateB - dateA; // Most recent first
        });

        this.appointments = uniqueAppointments;
        this.appointmentIds = new Set(uniqueAppointments.map(a => a.id));
        this.filteredAppointments = [...this.appointments];

        console.log('✅ Final appointments loaded:', this.appointments.length);

      } catch (error) {
        console.error('Error fetching appointments:', error);
        this.appointments = [];
        this.filteredAppointments = [];
        this.appointmentIds = new Set();
      }
    },
    async fetchPets() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/pets', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.pets = response.data.data || [];
      } catch (error) {
        console.error('Error fetching pets:', error);
        this.pets = [];
      }
    },

    getPhotoUrl(photoPath) {
      if (!photoPath) return '';

      // If the path already starts with /uploads/, use it as is
      if (photoPath.startsWith('/uploads/')) {
        return `http://localhost:3000${photoPath}`;
      }

      // If it's just a filename, add the uploads path
      if (!photoPath.startsWith('http')) {
        return `http://localhost:3000/uploads/${photoPath}`;
      }

      // If it's already a full URL, use it as is
      return photoPath;
    },


    // Filter and search methods
    filterAppointments() {
      let filtered = [...this.appointments];

      // Filter by search term
      if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        filtered = filtered.filter(appointment =>
          (appointment.pet?.name && appointment.pet.name.toLowerCase().includes(searchLower)) ||
          (appointment.service_name && appointment.service_name.toLowerCase().includes(searchLower)) ||
          (appointment.special_notes && appointment.special_notes.toLowerCase().includes(searchLower)) ||
          appointment.id.toString().includes(searchLower)
        );
      }

      // Filter by status
      if (this.selectedStatusFilter) {
        filtered = filtered.filter(appointment =>
          appointment.status === this.selectedStatusFilter
        );
      }

      this.filteredAppointments = filtered;
    },

    // Clear search and filters
    clearSearchAndFilters() {
      this.searchTerm = '';
      this.selectedStatusFilter = '';
      this.currentPage = 1;
      this.filterAppointments();
    },

    // Formatting methods - FIXED: Change NO_SHOW to "No Show"
    formatStatus(status) {
      const statusMap = {
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'in_progress': 'In Session',
        'completed': 'Completed',
        'cancelled': 'Cancelled',
        'no_show': 'No Show'
      };
      return statusMap[status] || status;
    },

    formatDate(dateStr) {
      if (!dateStr) return 'Not set';
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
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

    // Permission methods
    canModifyAppointment(appointment) {
      return appointment.status === 'pending';
    },

    canCancelAppointment(appointment) {
      return ['pending', 'confirmed'].includes(appointment.status);
    },

    openRatingModal(appointment) {
      this.selectedAppointment = appointment;
      this.showRatingModal = true;
    },

    closeRatingModal() {
      this.showRatingModal = false;

    },

    async handleRatingSubmitted(ratingData) {
      console.log('Rating submitted:', ratingData);

      // Close rating modal first
      this.showRatingModal = false;

      // Refresh appointments to show updated rating status
      await this.fetchAppointments();
      await this.fetchSpendingStats();
      this.calculateStats();

      if (this.selectedAppointment && ratingData.appointment_id === this.selectedAppointment.id) {
        // Fetch fresh appointment data with rating
        try {
          const token = localStorage.getItem('authToken');
          const response = await axios.get(`http://localhost:3000/api/appointments/${this.selectedAppointment.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (response.data.success) {
            this.selectedAppointment = response.data.data;
          }
        } catch (error) {
          console.error('Error refreshing appointment after rating:', error);
        }
      }
    },

    // Action methods
    async viewAppointmentDetails(appointmentId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/appointments/${appointmentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.selectedAppointment = response.data.data;
        // Add pet data to selected appointment
        const pet = this.pets.find(p => p.id === this.selectedAppointment.pet_id);
        this.selectedAppointment.pet = pet || null;

        this.showDetailsModal = true;
      } catch (error) {
        console.error('Error fetching appointment details:', error);
        this.showErrorMessage('Failed to load appointment details');
      }
    },

    async editAppointment(appointmentId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/appointments/${appointmentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.selectedAppointment = response.data.data;
        this.showEditModal = true;
      } catch (error) {
        console.error('Error fetching appointment for edit:', error);
        this.showErrorMessage('Failed to load appointment data');
      }
    },

    async cancelAppointment(appointmentId) {
      const result = await Swal.fire({
        title: 'Cancel Appointment?',
        text: 'Are you sure you want to cancel this appointment? This action cannot be undone and there is no REFUND Payment.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: 'var(--primary)',
        confirmButtonText: 'Yes, Cancel It',
        cancelButtonText: 'Keep Appointment'
      });

      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem('authToken');
          await axios.patch(`http://localhost:3000/api/appointments/${appointmentId}/cancel`, {}, {
            headers: { Authorization: `Bearer ${token}` }
          });

          await this.fetchAppointments();
          this.calculateStats();

          Swal.fire({
            icon: 'success',
            title: 'Appointment Cancelled',
            text: 'Your appointment has been successfully cancelled.',
            timer: 3000,
            showConfirmButton: false
          });
        } catch (error) {
          console.error('Error cancelling appointment:', error);
          const errorMessage = error.response?.data?.message || 'Failed to cancel appointment';
          this.showErrorMessage(errorMessage);
        }
      }
    },

    hasExistingRating(appointment) {
      // Since your backend sets has_rating as Boolean, just check that
      return Boolean(appointment.has_rating);
    },
    // Modal methods
    closeDetailsModal() {
      this.showDetailsModal = false;
      this.selectedAppointment = null;
    },

    closeEditModal() {
      this.showEditModal = false;
      this.selectedAppointment = null;
    },

    async handleAppointmentUpdated() {
      await this.fetchAppointments();
      await this.fetchSpendingStats(); // Refresh spending stats
      this.calculateStats();
      this.closeEditModal();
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
/* Layout adjustments for navbar */
.appointments-layout {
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

.appointments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.appointments-header h1 {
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
  /* background: white; */
  padding: 0.75rem 1rem;
  border-radius: 25px;
  /* box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); */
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

.stat-number.in_session {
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
  /* font-size: 1rem; */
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

.search-input,
.filter-select,
.add-appointment-btn {
  height: 45px;
  box-sizing: border-box;
  /* Ensures padding is included in height */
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

.add-appointment-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.75rem 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  white-space: nowrap;
}

.add-appointment-btn:hover {
  background: var(--primary-hover);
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

/* Appointments Grid */
.appointments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

/* UPDATED: Cards now auto-adjust height based on content */
.appointment-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border-left: 4px solid #e9ecef;
  display: flex;
  flex-direction: column;
  min-height: auto;
  /* Changed from fixed 400px to auto */
  height: fit-content;
  /* Allow natural height based on content */
}

.appointment-card:hover {
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.appointment-card.pending {
  border-left-color: #f59e0b;
}

.appointment-card.confirmed {
  border-left-color: #3b82f6;
}

.appointment-card.waiting {
  border-left-color: #facc15;
}

.appointment-card.in_progress {
  border-left-color: #10b981;
}

.appointment-card.completed {
  border-left-color: var(--primary);
}

.appointment-card.cancelled {
  border-left-color: #ef4444;
}

.appointment-card.no_show {
  border-left-color: #f97316;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.id-queue-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.appointment-id {
  background: var(--primary);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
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
  background: #fff7ed;
  color: #ea580c;
}

.status-badge.confirmed {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-badge.waiting {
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

.status-badge.no_show {
  background: #fed7aa;
  color: #ea580c;
}

/* Pet Profile Section - FIXED: Removed border and background with improved spacing */
.pet-profile {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
  padding: 0.5rem 0;
  /* Reduced padding for cleaner look */
  background: transparent;
  /* Removed gray background */
  border-radius: 12px;
  border: none;
  /* Removed gray border */
}

.pet-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  border: none;
  /* Removed purple border */
  box-shadow: none;
  /* Removed shadow */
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
  padding: 0.25rem 0;
  /* Added subtle internal padding */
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
  /* Slightly increased vertical padding */
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
  /* margin-top: 0.1rem; Small top margin for better alignment */
}

/* Card Content */
.card-content {
  flex: 1;
  margin-bottom: 1rem;
}

.appointment-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.service-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  color: var(--primary);
  font-size: 0.9rem;
}

.service-info i {
  font-size: 0.9rem;
}

.datetime-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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

.session-info {
  width: 100%;
  max-width: 100%;
  font-size: 0.86rem;
  font-weight: 500;
  display: flex;
  gap: 0.5rem;
  align-items: center;
  box-sizing: border-box;
  background: #d1fae5;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  border-left: 3px solid #10b981;
  color: var(--primary);
}

.total-amount {
  color: var(--primary);
  font-size: 0.9rem;
  font-weight: 600;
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
.session-info i,
.time-item i {
  color: #6b7280;
  width: 16px;
}

.special-notes {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f0f9ff;
  border-radius: 8px;
  border-left: 3px solid #3b82f6;
}

.special-notes i {
  color: #3b82f6;
  font-size: 0.8rem;
  margin-top: 0.1rem;
  flex-shrink: 0;
}

.special-notes span {
  color: #374151;
  font-size: 0.8rem;
  line-height: 1.4;
  font-style: italic;
  word-wrap: break-word;
}

.fee-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #059669;
  font-weight: 500;
  font-size: 0.9rem;
}

.fee-info i {
  color: #10b981;
}

/* Card Actions */
.card-actions {
  display: flex;
  grid-template-columns: repeat(3, 1fr);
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
}

/* When there are 2 buttons, they share the row equally */
.card-actions:has(.action-btn:nth-child(2)):not(:has(.action-btn:nth-child(3))) .action-btn {
  flex-basis: calc(50% - 0.25rem);
}

/* When there are 3 buttons, adjust layout */
.card-actions:has(.action-btn:nth-child(3)):not(:has(.action-btn:nth-child(4))) .action-btn {
  flex-basis: calc(33.333% - 0.34rem);
}

/* When there are 4 buttons, create 2x2 grid */
.card-actions:has(.action-btn:nth-child(4)) .action-btn {
  flex-basis: calc(50% - 0.25rem);
}

.view-btn {
  background: var(--primary);
  color: white;
}

.view-btn:hover {
  background: var(--primary-hover);
}

.edit-btn {
  background: #f9fafb;
  color: #374151;
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;
}

.edit-btn:hover {
  background: #f3f4f6;
  color: #374151;
  border-color: #d1d5db;
}

.cancel-btn {
  background: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: #fee2e2;
  color: #991b1b;
  border-color: #fca5a5;
}

.rate-btn {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 1px solid #f59e0b;
  color: #ea580c;
  transition: all 0.2s ease;
  cursor: pointer;
}

.rate-btn:hover {
  background: linear-gradient(135deg, #fde68a 0%, #fcd34d 100%);
  border-color: #d97706;
  color: #c2410c;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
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

.rating-icon {
  color: #f59e0b;
  font-size: 1.1rem;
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

/* Alternative color schemes */
.rating-display-horizontal.excellent {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  border-color: #10b981;
}

.rating-display-horizontal.good {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  border-color: #3b82f6;
}

.rating-display-horizontal.fair {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-color: #f59e0b;
}

.rating-display-horizontal.poor {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  border-color: #ef4444;
}

/* Mobile Responsive Improvements - Match MyPets.vue patterns */
@media (max-width: 900px) {
  .appointments-layout {
    grid-template-columns: 1fr;
    /* Remove sidebar on mobile */
  }

  .main-content {
    padding: 16px;
    /* Match MyPets padding */
  }

  .appointments-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
    /* Consistent with MyPets */
  }

  .appointments-header h1 {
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

  .add-appointment-btn {
    flex-shrink: 0;
    white-space: nowrap;
  }

  .section-tabs {
    gap: 1.5rem;
    justify-content: center;
  }

  .appointments-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .appointment-card {
    min-height: auto;
    /* Allow auto height on mobile too */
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

  /* Mobile button adjustments */
  .card-actions {
    gap: 0.4rem;
  }

  .card-actions:has(.action-btn:nth-child(2)):not(:has(.action-btn:nth-child(3))) .action-btn {
    flex-basis: calc(50% - 0.2rem);
  }

  .card-actions:has(.action-btn:nth-child(3)):not(:has(.action-btn:nth-child(4))) .action-btn {
    flex-basis: calc(50% - 0.2rem);
  }

  .card-actions:has(.action-btn:nth-child(3)) .action-btn:nth-child(3) {
    flex-basis: 100%;
  }

  .card-actions:has(.action-btn:nth-child(4)) .action-btn {
    flex-basis: calc(50% - 0.2rem);
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 16px;
    /* Consistent padding */
  }

  .appointments-header h1 {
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

  /* .section-tabs {
    gap: 1rem;
    flex-wrap: wrap;
    justify-content: center;
  }

  .tab-btn {
    font-size: 0.85rem;
    padding: 0.75rem 1rem;
    flex: 1;
    min-width: 120px;
  } */

  .pet-profile {
    padding: 0.5rem 0;
    /* Adjusted for no background with better spacing */
  }

  .pet-avatar {
    width: 50px;
    height: 50px;
  }

  .pet-name {
    font-size: 1rem;
    margin-bottom: 0.3rem;
    /* Adjusted margin for mobile */
  }

  .pet-info-row {
    margin-bottom: 0.4rem;
    /* Adjusted for mobile spacing */
    gap: 0.3rem;
  }

  .pet-size-badge {
    padding: 0.25rem 0.6rem;
    /* Adjusted padding for mobile */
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

  /* Improved mobile card actions */
  .action-btn {
    padding: 0.5rem 0.6rem;
    font-size: 0.75rem;
  }
}

@media (max-width: 480px) {
  .main-content {
    padding: 12px;
    /* Even smaller padding for very small screens */
  }

  .appointments-header h1 {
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

  .add-appointment-btn {
    padding: 0.7rem 1rem;
    font-size: 0.85rem;
  }


  .tab-btn {
    font-size: 0.8rem;
    gap: 0.375rem;
  }

  .tab-btn i {
    font-size: 0.8rem;
  }

  .tab-btn:hover {
    color: var(--primary);
  }

  .tab-btn.active {
    color: var(--primary);
    border-bottom: 2px solid var(--primary);
    border-left: none;
  }

  .appointment-card {
    padding: 1.25rem;
    min-height: auto;
    /* Auto height for mobile too */
  }

  .appointment-id {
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
    /* Adjusted for better mobile spacing */
  }

  .pet-avatar {
    width: 45px;
    height: 45px;
  }

  .pet-name {
    font-size: 0.95rem;
    margin-bottom: 0.25rem;
    /* Tighter spacing for mobile */
  }

  .pet-info-row {
    flex-direction: row;
    align-items: baseline;
    gap: 0.25rem;
    /* Tighter gap for mobile */
    flex-wrap: nowrap;
    margin-bottom: 0.35rem;
  }

  .separator {
    display: inline;
    margin: 0 0.05rem;
    /* Smaller margin for mobile */
    /* Keep separator visible */
  }

  .pet-species,
  .pet-breed {
    font-size: 0.8rem;
  }

  .pet-size-badge {
    padding: 0.2rem 0.5rem;
    /* Smaller padding for mobile */
    font-size: 0.7rem;
    margin-top: 0;
  }

  .service-info {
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

/* Even smaller screens */
@media (max-width: 375px) {
  .main-content {
    padding: 8px;
  }

  .appointments-header h1 {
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

  .add-appointment-btn {
    padding: 0.6rem 0.8rem;
    font-size: 0.8rem;
  }

  .tab-btn {
    padding: 0.45rem 0.8rem;
    font-size: 0.75rem;
  }

  .appointment-card {
    padding: 1rem;
    min-height: auto;
    /* Auto height for smallest screens too */
  }

  .appointment-id {
    padding: 0.35rem 0.7rem;
    font-size: 0.75rem;
  }

  .status-badge {
    padding: 0.25rem 0.5rem;
    font-size: 0.65rem;
  }

  .pet-profile {
    gap: 0.6rem;
    padding: 0.3rem 0;
    /* Minimal padding for smallest screens */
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
    /* Very tight spacing for small screens */
  }

  .pet-info-row {
    gap: 0.2rem;
    /* Very tight gap */
    margin-bottom: 0.3rem;
  }

  .pet-species,
  .pet-breed {
    font-size: 0.75rem;
  }

  .separator {
    margin: 0;
    /* Remove margin on smallest screens */
  }

  .pet-size-badge {
    font-size: 0.7rem;
    padding: 0.15rem 0.4rem;
    /* Very compact padding */
    margin-top: 0;
  }

  .service-info {
    font-size: 0.85rem;
  }

  .date-item,
  .time-item {
    font-size: 0.8rem;
  }

  .special-notes {
    padding: 0.6rem;
  }

  .special-notes span {
    font-size: 0.8rem;
  }

  .fee-info {
    font-size: 0.85rem;
  }

  .card-actions {
    gap: 0.3rem;
  }

  .action-btn {
    padding: 0.4rem 0.3rem;
    font-size: 0.65rem;
    min-width: 80px;
    /* Minimum width for very small screens */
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