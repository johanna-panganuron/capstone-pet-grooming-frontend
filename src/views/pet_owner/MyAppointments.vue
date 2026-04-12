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
              <!-- <div class="stat-item">
                <span class="stat-label">In Session:</span>
                <span class="stat-number in_session">{{ activeInProgressCount }} </span>
              </div> -->
              <div class="stat-item">
                <span class="stat-label">Total Spent:</span>
                <span class="stat-number total-spent">{{ formatPrice(totalSpent) }}</span>
              </div>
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
                  <option value="waiting">Waiting</option>
                  <option value="in_progress">In Session</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no_show">No Show</option>
                </select>
              </div>
              <!-- <button @click="showBookModal = true" class="add-appointment-btn">-->
              <button @click="$router.push('/book-appointment')" class="add-appointment-btn">
                <i class="fas fa-plus-circle"></i>
                <span class="btn-text">Book Appointment</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Error State -->
        <div v-if="hasError" class="empty-state">
          <div class="empty-state-content">
            <i class="fas fa-exclamation-circle" style="font-size: 4rem; color: #ef4444; margin-bottom: 1rem;"></i>
            <h2 class="title">Failed to Load Appointments</h2>
            <p class="subtitle">{{ errorMessage }}</p>
            <button @click="fetchInitialData" class="secondary-btn" style="margin-top: 1rem;">
              <i class="fas fa-redo"></i> Retry
            </button>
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
              <i class="fas fa-list"></i> All ({{ filteredAppointments.length }})
            </button>
          </div>

          <!-- Show appointments if current tab has appointments -->
          <div v-if="currentTabAppointments.length > 0">
            <div class="appointments-grid">
              <!-- Your existing appointment cards go here -->
              <div v-for="appointment in paginatedAppointments" :key="appointment.id" class="appointment-card"
                :class="appointment.status">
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
                  <button v-if="appointment.status === 'pending' || appointment.status === 'confirmed'"
                    @click="editAppointment(appointment.id)" class="action-btn edit-btn">
                    <i class="fas fa-edit"></i>
                    <span class="btn-text">Edit</span>
                  </button>

                  <!-- Reschedule Button - Only for pending status -->
                  <button v-if="appointment.status === 'pending'" @click="openRescheduleModal(appointment)"
                    class="action-btn reschedule-btn">
                    <i class="fas fa-calendar-alt"></i>
                    <span class="btn-text">Reschedule</span>
                  </button>
                  <button v-if="canCancelAppointment(appointment)" @click="openCancellationModal(appointment)"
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

                  <!-- Always show Details button -->
                  <button @click="viewAppointmentDetails(appointment.id)" class="action-btn view-btn">
                    <i class="fas fa-eye"></i>
                    <span class="btn-text">Details</span>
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
              <div v-if="!isLoading && !hasError && appointments.length === 0">
                <img src="/empty-calendar-paw.png" alt="No Appointments" class="empty-icon" />
                <h2 class="title">No Appointments Yet</h2>
                <p class="subtitle">
                  You haven't booked any appointments yet. Book your first appointment to get started!
                </p>
                <button @click="$router.push('/book-appointment')" class="primary-btn">
                  <i class="fas fa-plus"></i> Book Your First Appointment
                </button>
              </div>
              <!-- Show empty state message for current tab -->

              <!-- Tab-specific empty states (user has appointments, but none in current tab) -->
              <div v-else-if="!isLoading && activeTab === 'today'">
                <img src="/empty-calendar-paw.png" alt="No Appointments Today" class="empty-icon" />
                <h2 class="title">No Appointments Today</h2>
                <p class="subtitle">
                  You don't have any appointments scheduled for today. Check your upcoming appointments or book a new one.
                </p>
                <div class="action-buttons">
                  <button @click="changeTab('upcoming')" class="secondary-btn">
                    <i class="fas fa-calendar-plus"></i> Upcoming
                  </button>
                  <button @click="$router.push('/book-appointment')" class="primary-btn">
                    <!-- <button @click="showBookModal = true" class="primary-btn"> -->
                    <i class="fas fa-plus"></i> Book Appointment
                  </button>
                </div>
              </div>

              <!-- Upcoming tab empty -->
              <div v-else-if="!isLoading && activeTab === 'upcoming'">
                <img src="/empty-calendar-paw.png" alt="No Upcoming Appointments" class="empty-icon" />
                <h2 class="title">No Upcoming Appointments</h2>
                <p class="subtitle">
                  You don't have any upcoming appointments scheduled. Book a new appointment to get started.
                </p>
                <div class="action-buttons">
                  <button @click="changeTab('all')" class="secondary-btn">
                    <i class="fas fa-list"></i> All
                  </button>
                  <button @click="showBookModal = true" class="primary-btn">
                    <i class="fas fa-plus"></i> Book Appointment
                  </button>
                </div>
              </div>

              <!-- History/Completed tab empty -->
              <div v-else-if="!isLoading && activeTab === 'history'">
                <img src="/empty-calendar-paw.png" alt="No Completed Appointments" class="empty-icon" />
                <h2 class="title">No Completed Appointments</h2>
                <p class="subtitle">
                  You don't have any completed appointments yet. Once you complete appointments, they'll appear here.
                </p>
                <div class="action-buttons">
                  <button @click="changeTab('upcoming')" class="secondary-btn">
                    <i class="fas fa-calendar-plus"></i> Upcoming
                  </button>
                  <button @click="showBookModal = true" class="primary-btn">
                    <i class="fas fa-plus"></i> Book Appointment
                  </button>
                </div>
              </div>

              <!-- All tab with search/filter results empty -->
              <div v-else-if="!isLoading">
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
      <!-- Reschedule Appointment Modal -->
      <AppointmentRescheduleModal :show="showRescheduleModal" :appointment="selectedAppointment"
        @close="closeRescheduleModal" @appointment-updated="handleAppointmentUpdated" />
      <!-- Cancellation Modal -->
      <AppointmentCancellationModal :show="showCancellationModal" :appointment="selectedAppointment"
        @close="closeCancellationModal" @cancelled="handleAppointmentCancelled" />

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
import AppointmentRescheduleModal from '@/components/pet_owner/AppointmentRescheduleModal.vue';
import AppointmentCancellationModal from '@/components/pet_owner/AppointmentCancellationModal.vue';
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
    AppointmentRescheduleModal,
    AppointmentCancellationModal,
    RatingModal,
    Pagination
  },
  data() {
    return {
      // Loading and modal states
      user: null,
      isLoading: true,
      hasError: false,
      errorMessage: '',
      showDetailsModal: false,
      showEditModal: false,
      showRescheduleModal: false,
      showCancellationModal: false,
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
      isProcessingPayment: false,
      paymentCompletedHandled: false,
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

    this.boundHandlePaymentCompleted = this.handlePaymentCompleted.bind(this);
    window.removeEventListener('paymentCompleted', this.boundHandlePaymentCompleted);
    window.addEventListener('paymentCompleted', this.boundHandlePaymentCompleted, { once: true });
  },
  beforeDestroy() {
    // Clean up event listeners
    if (this.boundHandlePaymentCompleted) {
      window.removeEventListener('paymentCompleted', this.boundHandlePaymentCompleted);
    }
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

      // Clear search and filters when switching to specific tabs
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
        console.log('Closing book modal');
        this.showBookModal = false;

        // Clear any modal state
        this.$nextTick(() => {
          console.log('Book modal closed completely');

          // Reset any pending states that might cause issues
          if (this.isRefreshing) {
            console.log('Clearing stuck refresh state');
            this.isRefreshing = false;
          }
        });
      }
    },
    openRescheduleModal(appointment) {
      this.selectedAppointment = appointment;
      this.showRescheduleModal = true;
    },

    closeRescheduleModal() {
      this.showRescheduleModal = false;
      this.selectedAppointment = null;
    },
    openCancellationModal(appointment) {
      this.selectedAppointment = appointment;
      this.showCancellationModal = true;
    },

    closeCancellationModal() {
      this.showCancellationModal = false;
      this.selectedAppointment = null;
    },

    async handleAppointmentCancelled() {
      this.showCancellationModal = false;

      // Refresh appointments list
      await this.fetchAppointments();
      await this.fetchSpendingStats();
      this.calculateStats();
      this.filterAppointments();

      this.selectedAppointment = null;
    },
    async refreshAppointmentsList() {
      if (this.isRefreshing) {
        console.log('Already refreshing appointments');
        return;
      }

      this.isRefreshing = true;

      try {
        console.log('Manually refreshing appointments...');
        await this.fetchAppointments();
        this.calculateStats();
        console.log('Manual refresh completed');
      } catch (error) {
        console.error('Error during manual refresh:', error);
        this.showErrorMessage('Failed to refresh appointments');
      } finally {
        this.isRefreshing = false;
      }
    },
    async handleAppointmentBooked(appointmentData) {
      console.log('MyAppointments: handleAppointmentBooked called', appointmentData);

      if (this.isRefreshing) {
        console.log('Already refreshing, ignoring duplicate call');
        return;
      }

      const appointmentId = appointmentData.appointment?.id;

      if (appointmentId && (
        this.lastBookedAppointmentId === appointmentId ||
        this.appointmentIds.has(appointmentId) ||
        this.appointments.some(apt => apt.id === appointmentId)
      )) {
        console.log('Appointment already exists:', appointmentId);
        return;
      }

      this.isRefreshing = true;
      this.lastBookedAppointmentId = appointmentId;

      try {
        this.closeBookModal();

        console.log('Doing full refresh to prevent duplicates');
        await this.fetchAppointments();
        await this.fetchSpendingStats(); // Refresh spending stats too
        this.calculateStats();
        this.filterAppointments();

        this.currentPage = 1;
        console.log('Appointments refreshed successfully');

      } catch (error) {
        console.error('Error handling appointment booked:', error);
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
        console.log('Page became visible, checking for updates');
        // Optional: refresh appointments when user returns to tab
        // this.fetchAppointments();
      }
    },
    handleUpdateAppointment(updatedAppointment) {
      // Update the appointment in the appointments array
      const index = this.appointments.findIndex(apt => apt.id === updatedAppointment.id);
      if (index !== -1) {
        this.appointments.splice(index, 1, updatedAppointment);
      }

      // CRITICAL: Also update the selectedAppointment for the modal
      if (this.selectedAppointment && this.selectedAppointment.id === updatedAppointment.id) {
        this.selectedAppointment = updatedAppointment;
        console.log('Updated selectedAppointment with rating data:', updatedAppointment.rating_data);
      }

      // Refresh filtered appointments
      this.filterAppointments();
    },
    async handlePaymentCompleted(event) {
      if (this.isProcessingPayment || this.paymentCompletedHandled) {
        return;
      }

      this.isProcessingPayment = true;
      this.paymentCompletedHandled = true;

      try {
        // Just refresh data silently - NO POPUP HERE
        await this.fetchAppointments();
        await this.fetchSpendingStats();
        this.calculateStats();
        this.filterAppointments();

        console.log('Appointments refreshed after payment');
      } catch (error) {
        console.error('Error refreshing after payment:', error);
      } finally {
        this.isProcessingPayment = false;
        setTimeout(() => {
          this.paymentCompletedHandled = false;
        }, 5000);
      }
    },
    async fetchInitialData() {
      this.isLoading = true;
      this.hasError = false;
      this.errorMessage = '';
      try {
        await this.fetchAppointments();
        await this.fetchSpendingStats();
        this.calculateStats();
      } catch (error) {
        console.error('Error fetching initial data:', error);
        this.hasError = true;
        this.errorMessage = error.response?.data?.message || 'Unable to load appointments. Please check your connection and try again.';
      } finally {
        this.isLoading = false;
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

    // Check if time is already in 12-hour format before converting
    formatTime12Hour(timeStr) {
      if (!timeStr) return 'Not set';


      // If already in 12-hour format (contains AM/PM), return as-is
      if (timeStr.includes('AM') || timeStr.includes('PM')) {
        console.log('Already 12-hour format:', timeStr);
        return timeStr;
      }

      // Handle 24-hour format conversion (like "13:00:00" or "13:00")
      if (timeStr.includes(':')) {
        const timeParts = timeStr.split(':');
        const hours = parseInt(timeParts[0]);
        const minutes = timeParts[1] || '00';


        // Validate hours
        if (isNaN(hours) || hours < 0 || hours > 23) {
          console.error('Invalid hours:', hours);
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
          console.log('Parsed as Date object:', { input: timeStr, output: result });
          return result;
        }
      } catch (error) {
        console.error('Error parsing time as Date:', error);
      }

      // If all else fails, return the original string
      console.log('Returning original time string:', timeStr);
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
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/appointments/stats/spending', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          this.spendingStats = response.data.data;
          this.totalSpent = response.data.data.total_spent;
        }
      } catch (error) {
        console.error('Error fetching spending stats:', error);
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
    // this method to calculate from local data
    calculateTotalSpentFromLocalData() {
      console.log('Calculating total spent from local data...');
      this.totalSpent = this.appointments
        .filter(appointment =>
          appointment.status === 'completed' &&
          (appointment.payment_status === 'paid' || !appointment.payment_status)
        )
        .reduce((total, appointment) => total + parseFloat(appointment.total_amount || 0), 0);

    },
    calculateStats() {

      this.totalAppointments = this.appointments.length;

      // Debug: Check all appointment statuses
      const statusCounts = {};
      this.appointments.forEach(appt => {
        statusCounts[appt.status] = (statusCounts[appt.status] || 0) + 1;
      });

      // Calculate upcoming count (pending + confirmed + in_progress + waiting)
      this.upcomingCount = this.appointments.filter(appointment =>
        ['pending', 'confirmed', 'in_progress', 'waiting'].includes(appointment.status)
      ).length;

      // Calculate active in_progress count - use the exact value from database
      this.activeInProgressCount = this.appointments.filter(appointment =>
        appointment.status === 'in_progress'
      ).length;


      // If spending stats API failed, calculate from local data
      if (this.totalSpent === 0) {
        this.calculateTotalSpentFromLocalData();
      }
    },


    async fetchAppointments() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/appointments', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const fetchedAppointments = response.data.data || [];

        // Filter out unpaid appointments
        const paidAppointments = fetchedAppointments.filter(appointment =>
          appointment.payment_status === 'paid' || appointment.payment_status === 'refunded'
        );


        // Enhanced deduplication
        const uniqueAppointments = [];
        const seenIds = new Set();
        const duplicates = [];

        paidAppointments.forEach(appointment => {
          if (!seenIds.has(appointment.id)) {
            seenIds.add(appointment.id);
            uniqueAppointments.push(appointment);
          } else {
            duplicates.push(appointment.id);
            console.warn('Duplicate appointment found:', appointment.id);
          }
        });

        if (duplicates.length > 0) {
          console.warn('Duplicates removed:', duplicates);
        }

        // Sort by creation date and preferred date
        uniqueAppointments.sort((a, b) => {
          const dateA = new Date(a.created_at || a.preferred_date);
          const dateB = new Date(b.created_at || b.preferred_date);
          return dateB - dateA;
        });

        this.appointments = uniqueAppointments;
        this.appointmentIds = new Set(uniqueAppointments.map(a => a.id));
        this.filteredAppointments = [...this.appointments];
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

    // Formatting methods 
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
      const appointment = this.appointments.find(a => a.id === appointmentId);

      if (!appointment) {
        this.showErrorMessage('Appointment not found');
        return;
      }

      // Determine refund eligibility
      const isPaid = appointment.payment_status === 'paid';
      const isPending = appointment.status === 'pending';
      const isConfirmed = appointment.status === 'confirmed';

      let warningText = 'Are you sure you want to cancel this appointment? This action cannot be undone.';

      if (isPaid && isPending) {
        warningText = 'This appointment will be cancelled and a full refund will be processed within 3-5 business days.';
      } else if (isPaid && isConfirmed) {
        warningText = 'This appointment has been confirmed. Cancelling now will NOT result in a refund as per our policy.';
      }

      const result = await Swal.fire({
        title: 'Cancel Appointment?',
        html: `<p>${warningText}</p><p style="margin-top: 10px; font-size: 0.9em; color: #666;">Please provide a reason for cancellation.</p>`,
        icon: 'warning',
        input: 'textarea',
        inputPlaceholder: 'Reason for cancellation...',
        inputAttributes: {
          'aria-label': 'Reason for cancellation',
          'maxlength': '500'
        },
        showCancelButton: true,
        confirmButtonColor: isPaid && isConfirmed ? '#dc2626' : '#ef4444',
        cancelButtonColor: 'var(--primary)',
        confirmButtonText: 'Yes, Cancel It',
        cancelButtonText: 'Keep Appointment',
        inputValidator: (value) => {
          if (!value || value.trim() === '') {
            return 'Please provide a reason for cancellation';
          }
          if (value.length > 500) {
            return 'Reason must be 500 characters or less';
          }
        }
      });

      if (result.isConfirmed && result.value) {
        try {
          const token = localStorage.getItem('authToken');
          const response = await axios.patch(
            `http://localhost:3000/api/appointments/${appointmentId}/cancel`,
            {
              reason: result.value.trim()
            },
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );

          await this.fetchAppointments();
          await this.fetchSpendingStats();
          this.calculateStats();

          // Show success message with refund info
          let successMessage = 'Your appointment has been successfully cancelled.';

          if (response.data.data?.refund_eligible) {
            successMessage += ' A refund will be processed within 3-5 business days.';
          } else if (response.data.data?.refund_status === 'not_refunded') {
            successMessage += ' Please note: This appointment is non-refundable.';
          }

          Swal.fire({
            icon: 'success',
            title: 'Appointment Cancelled',
            text: successMessage,
            timer: 4000,
            showConfirmButton: true,
            confirmButtonColor: 'var(--primary)'
          });
        } catch (error) {
          console.error('Error cancelling appointment:', error);
          const errorMessage = error.response?.data?.message || 'Failed to cancel appointment';
          this.showErrorMessage(errorMessage);
        }
      }
    },
    hasExistingRating(appointment) {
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
      this.closeRescheduleModal();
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
@import "@/assets/css/pet_owner/views/my-appointments.css";
</style>