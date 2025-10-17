<!-- src/views/owner/Walk-In.vue -->
<template>
  <div class="walk-in-layout">
    <OwnerSidebar />
    <div class="content-wrapper">
            <OwnerNavbar />
    <div class="main-content">
      <div class="walk-in-header">
        <h1>Walk-In Service</h1>
        <div class="header-controls">
          <div class="queue-info">
            <span class="queue-label">Current Queues:</span>
            <span class="queue-number1">{{ currentQueueNumbers.join(', ') || '0' }}</span>
          </div>
          <div class="search-container">
            <i class="fas fa-search search-icon"></i>
            <input type="text" v-model="searchTerm" @input="filterBookings" placeholder="Search walk-in bookings..."
              class="search-input" />
          </div>
          <div class="filter-add-row">
            <!-- Service Filter -->
            <div class="filter-container">
              <select v-model="selectedServiceFilter" @change="filterBookings" class="filter-select">
                <option value="">All Services</option>
                <option v-for="service in availableServices" :key="service.id" :value="service.id">
                  {{ service.name }}
                </option>
              </select>
            </div>

            <!-- Status Filter -->
            <div class="filter-container">
              <select v-model="selectedStatusFilter" @change="filterBookings" class="filter-select">
                <option value="">All Status</option>
                <option value="pending">Waiting</option>
                <option value="in_progress">In Session</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <button @click="showAddModal = true" class="add-walkin-btn">
              <i class="fas fa-plus-circle"></i>
              <span class="btn-text">Walk-In</span>
            </button>
          </div>
        </div>
      </div>

      <div class="dashboard-stats-container">
        <div class="stats-grid">


          <!-- In Session Card -->
          <div class="stat-card in-session">
            <div class="stat-header">
              <div class="stat-icon">
                <i class="fas fa-clock"></i>
              </div>
            </div>
            <div class="stat-content">
              <h3 class="stat-number">{{ getInSessionCount() }}</h3>
              <p class="stat-label">In Session</p>
              <p class="stat-subtitle">{{ getPendingCount() }} waiting in queue</p>
            </div>
          </div>

          <!-- Cancel Walk-Ins Card -->
          <div class="stat-card cancel-walkins">
            <div class="stat-header">
              <div class="stat-icon">
                <i class="fa-solid fa-circle-xmark"></i>
              </div>

            </div>
            <div class="stat-content">
              <h3 class="stat-number">{{ getCancelledCount() }}</h3>
              <p class="stat-label">Today’s Cancellations</p>
              <p class="stat-subtitle">Number of cancellations today</p>
            </div>
          </div>
          
          <!-- Completed Today Card -->
          <div class="stat-card completed">
            <div class="stat-header">
              <div class="stat-icon">
                <i class="fas fa-check-circle"></i>
              </div>

            </div>
            <div class="stat-content">
              <h3 class="stat-number">{{ getCompletedCount() }}</h3>
              <p class="stat-label">Completed Today</p>
              <p class="stat-subtitle">Services finished</p>
            </div>
          </div>

          <!-- Today's Revenue Card -->
          <div class="stat-card revenue">
            <div class="stat-header">
              <div class="stat-icon">
                <i class="fas fa-money-bill-wave"></i>
              </div>

            </div>
            <div class="stat-content">
              <h3 class="stat-number">₱{{ getTodayRevenue().toFixed(2) }}</h3>
              <p class="stat-label">Today's Revenue</p>
              <p class="stat-subtitle">Walk-in earnings</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs Section -->
      <div class="tabs-container">
        <div class="tabs-header">
          <button @click="activeTab = 'today'" :class="['tab-btn', { active: activeTab === 'today' }]">
            <i class="fas fa-clock"></i>
            Today ({{ todaysBookings.length }})
          </button>
          <button @click="activeTab = 'yesterday'" :class="['tab-btn', { active: activeTab === 'yesterday' }]">
            <i class="fas fa-calendar-day"></i>
            Yesterday ({{ yesterdayBookings.length }})
          </button>
          <button @click="activeTab = 'history'" :class="['tab-btn', { active: activeTab === 'history' }]">
            <i class="fas fa-list"></i>
            All Walk-Ins ({{ historyBookings.length }})
          </button>
        </div>

        <!-- Tab Content -->
        <div class="tab-content">
          <!-- Today's Queue Tab -->
          <div v-if="activeTab === 'today'">
            <div v-if="filteredBookings.length > 0" class="queue-section">
              <div class="queue-grid">
                <div v-for="booking in paginatedBookings" :key="booking.id" class="queue-card" :class="booking.status">
                  <div class="card-header">
                    <div class="booking-header-left">
                      <div class="walk-in-booking-id">#{{ booking.id }}</div>
                      <!-- Only show queue number if booking is not completed -->
                      <div v-if="booking.status !== 'completed'" class="queue-number">Queue: {{ booking.queue_number }}
                      </div>
                    </div>
                    <span class="status-badge" :class="booking.status">
                      {{ formatStatus(booking.status) }}
                    </span>

                  </div>

                  <div class="card-content">
                    <div class="booking-info">
                      <h4>{{ booking.owner_name }}</h4>
                      <p class="pet-service"> <i class="fas fa-paw"></i> {{ booking.pet_name }} ({{ booking.breed }}, {{
                        booking.size }})</p>

                      <!-- Multiple services -->
                      <div class="services-list">
                        <div v-if="booking.services && booking.services.length > 0">
                          <div v-for="(service, index) in booking.services" :key="service.id" class="service-item">
                            <span class="service-name">
                              <i v-if="service.is_addon" class="fas fa-plus addon-indicator" title="Add-on service"></i>
                              {{ service.name }}
                            </span>
                            <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
                          </div>

                          <!-- Matted Coat Fee if applicable -->
                          <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                            <span class="service-name">Matted Coat Fee</span>
                            <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                          </div>

                          <!-- Total Amount -->
                          <div class="services-total">
                            <span>Total Amount:</span>
                            <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                          </div>
                        </div>
                        <div v-else class="service-item">
                          <span class="service-name">{{ booking.service_name }}</span>
                          <span class="service-price">₱{{ parseFloat(booking.base_price).toFixed(2) }}</span>

                          <!-- Matted Coat Fee if applicable -->
                          <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                            <span class="service-name">Matted Coat Fee</span>
                            <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                          </div>

                          <!-- Total Amount -->
                          <div class="services-total">
                            <span>Total Amount:</span>
                            <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                          </div>
                        </div>
                      </div>
                      <div v-if="booking.special_notes" class="special-notes">
                        <i class="fas fa-sticky-note"></i>
                        <span>{{ booking.special_notes }}</span>
                      </div>
                      <span class="groomer"><i class="fas fa-user"></i> Groomer: {{ booking.groomer_name }}</span>
                      <span class="time-slot">— {{ booking.time_slot }} —</span>

                    </div>
                  </div>

                  <div class="card-actions">
                    <!-- WAITING Status Buttons (6 buttons) -->
                    <template v-if="booking.status === 'pending'">
                      <button @click="startSession(booking)" class="action-btn start-btn">
                        <i class="fas fa-play"></i>
                        <span class="btn-text">Start</span>
                      </button>
                      <button @click="addOnService(booking.id)" class="action-btn addon-btn">
                        <i class="fas fa-plus"></i>
                        <span class="btn-text">Service</span>
                      </button>
                      <button @click="changeGroomer(booking)" class="action-btn change-groomer-btn">
                        <i class="fas fa-user-edit"></i>
                        <span class="btn-text">Change</span>
                      </button>
                      <button @click="rescheduleBooking(booking.id)" class="action-btn reschedule-btn">
                        <i class="fas fa-calendar-alt"></i>
                        <span class="btn-text">Reschedule</span>
                      </button>
                      <button @click="cancelBooking(booking.id)" class="action-btn cancel-btn">
                        <i class="fas fa-times"></i>
                        <span class="btn-text">Cancel</span>
                      </button>
                      <button @click="viewDetails(booking)" class="action-btn details-btn">
                        <i class="fas fa-eye"></i>
                        <span class="btn-text">Details</span>
                      </button>
                    </template>

                    <!-- CANCELLED Status Buttons (1 button) -->
                    <template v-if="booking.status === 'cancelled'">
                      <button @click="viewDetails(booking)" class="action-btn details-btn">
                        <i class="fas fa-eye"></i>
                        <span class="btn-text">View Details</span>
                      </button>
                    </template>

                    <!-- IN PROGRESS Status Buttons (2 buttons) -->
                    <template v-if="booking.status === 'in_progress'">
                      <button @click="endSession(booking.id)" class="action-btn complete-btn">
                        <i class="fa-solid fa-check-double"></i>
                        <span class="btn-text">End</span>
                      </button>
                      <div class="session-timer" v-if="booking.active_session">
                        <i class="fas fa-clock"></i>
                        {{ sessionDurations[booking.id] || getSessionDuration(booking.active_session.start_time) }}
                      </div>
                      <button @click="viewDetails(booking)" class="action-btn details-btn">
                        <i class="fas fa-eye"></i>
                        <span class="btn-text">Details</span>
                      </button>
                    </template>

                    <!-- FIRST COMPLETED Status Buttons (upload, details) -->
                    <template v-if="booking.status === 'completed' && !booking.has_photos">
                      <button @click="uploadPhotos(booking)" class="action-btn upload-btn">
                        <i class="fas fa-camera"></i>
                        <span class="btn-text">Upload</span>
                      </button>
                      <button @click="viewDetails(booking)" class="action-btn details-btn">
                        <i class="fas fa-eye"></i>
                        <span class="btn-text">Details</span>
                      </button>
                    </template>

                    <!-- SECOND COMPLETED Status Buttons (receipt, details) -->
                    <template v-if="booking.status === 'completed' && booking.has_photos">
                      <button @click="generateReceipt(booking.id)" class="action-btn receipt-btn">
                        <i class="fas fa-receipt"></i>
                        <span class="btn-text">Receipt</span>
                      </button>
                      <button @click="viewDetails(booking)" class="action-btn details-btn">
                        <i class="fas fa-eye"></i>
                        <span class="btn-text">Details</span>
                      </button>
                    </template>
                  </div>
                </div>
              </div>
              <Pagination :total-items="filteredBookings.length" :items-per-page="itemsPerPage"
                :current-page="currentPage" @page-changed="handlePageChange" item-label="Walk-In Bookings" />
            </div>

            <!-- Today's Empty State -->
            <div v-else class="empty-state">
              <div class="empty-state-content">
                <img src="/empty-calendar-paw.png" alt="No Walk-In Bookings" class="empty-icon" />
                <h2 class="title">No Walk-In Bookings Found</h2>
                <p class="subtitle">
                  {{ searchTerm || selectedServiceFilter || selectedStatusFilter ? 'Try adjusting your search or filter.'
                    : 'Ready for walk-in customers! Start your day by adding the first walk-in customer to the queue.' }}
                </p>
                <!-- Only show the button when there are no filters/search applied -->
                <button v-if="!searchTerm && !selectedServiceFilter && !selectedStatusFilter" @click="showAddModal = true"
                  class="primary-btn">
                  <i class="fas fa-plus"></i> Add First Walk-In Today
                </button>
              </div>
            </div>
          </div>

          <!-- Yesterday Tab -->
          <div v-if="activeTab === 'yesterday'">
            <div v-if="filteredYesterdayBookings.length > 0" class="queue-section">
              <div class="queue-grid">
                <div v-for="booking in paginatedYesterdayBookings" :key="booking.id" class="queue-card"
                  :class="booking.status">
                  <div class="card-header">
                    <div class="walk-in-booking-id">#{{ booking.id }}</div>
                    <!-- <div class="queue-number">Queue: {{ booking.queue_number }}</div> -->
                    <span class="status-badge" :class="booking.status">
                      {{ formatStatus(booking.status) }}
                    </span>
                  </div>

                  <div class="card-content">
                    <div class="booking-info">
                      <h4>{{ booking.owner_name }}</h4>
                      <p class="pet-service">
                        <i class="fas fa-paw"></i> {{ booking.pet_name }} ({{ booking.breed }}, {{ booking.size }})
                      </p>

                      <!-- Services list (same structure as today) -->

                      <div class="services-list">
                        <div v-if="booking.services && booking.services.length > 0">
                          <div v-for="service in booking.services" :key="service.id" class="service-item">
                            <span class="service-name">
                              <i v-if="service.is_addon" class="fas fa-plus addon-indicator" title="Add-on service"></i>
                              {{ service.name }}
                            </span>
                            <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
                          </div>

                          <!-- Matted Coat Fee if applicable -->
                          <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                            <span class="service-name">Matted Coat Fee</span>
                            <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                          </div>

                          <div class="services-total">
                            <span>Total Amount:</span>
                            <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                          </div>
                        </div>
                        <div v-else class="service-item">
                          <span class="service-name">{{ booking.service_name }}</span>
                          <span class="service-price">₱{{ parseFloat(booking.base_price).toFixed(2) }}</span>

                          <!-- Matted Coat Fee if applicable -->
                          <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                            <span class="service-name">Matted Coat Fee</span>
                            <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                          </div>

                          <!-- Total Amount -->
                          <div class="services-total">
                            <span>Total Amount:</span>
                            <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                          </div>
                        </div>
                      </div>

                      <span class="groomer">
                        <i class="fas fa-user"></i> Groomer: {{ booking.groomer_name }}
                      </span>
                      <span class="time-slot">— {{ booking.time_slot }} —</span>
                    </div>
                  </div>

                  <!-- Limited actions for yesterday -->
                  <div class="card-actions">
                    <button @click="viewDetails(booking)" class="action-btn details-btn">
                      <i class="fas fa-eye"></i>
                      <span class="btn-text">View Details</span>
                    </button>

                  </div>
                </div>
              </div>
              <Pagination :total-items="filteredYesterdayBookings.length" :items-per-page="itemsPerPage"
                :current-page="currentPageYesterday" @page-changed="handleYesterdayPageChange"
                item-label="Yesterday Bookings" />
            </div>

            <!-- Yesterday Empty State -->
            <div v-else class="empty-state">
              <div class="empty-state-content">
                <img src="/empty-calendar-paw.png" alt="No Yesterday Bookings" class="empty-icon" />
                <h2 class="title">No Yesterday Bookings</h2>
                <p class="subtitle">No walk-in bookings found for yesterday.</p>
              </div>
            </div>
          </div>

          <!-- History Tab -->
          <div v-if="activeTab === 'history'">
            <div v-if="filteredHistoryBookings.length > 0" class="queue-section">
              <div class="queue-grid">
                <div v-for="booking in paginatedHistoryBookings" :key="booking.id" class="queue-card"
                  :class="booking.status">
                  <div class="card-header">
                    <div class="walk-in-booking-id">#{{ booking.id }}</div>
                    <!-- <div class="queue-number">Queue: {{ booking.queue_number }}</div> -->
                    <span class="status-badge" :class="booking.status">
                      {{ formatStatus(booking.status) }}
                    </span>
                  </div>

                  <div class="card-content">
                    <div class="booking-info">
                      <h4>{{ booking.owner_name }}</h4>
                      <p class="pet-service">
                        <i class="fas fa-paw"></i> {{ booking.pet_name }} ({{ booking.breed }}, {{ booking.size }})
                      </p>

                      <!-- Services list -->
                      <div class="services-list">
                        <div v-if="booking.services && booking.services.length > 0">
                          <div v-for="service in booking.services" :key="service.id" class="service-item">
                            <span class="service-name">
                              <i v-if="service.is_addon" class="fas fa-plus addon-indicator" title="Add-on service"></i>
                              {{ service.name }}
                            </span>
                            <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
                          </div>

                          <!-- Matted Coat Fee if applicable -->
                          <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                            <span class="service-name">Matted Coat Fee</span>
                            <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                          </div>

                          <div class="services-total">
                            <span>Total Amount:</span>
                            <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                          </div>
                        </div>
                        <div v-else class="service-item">
                          <span class="service-name">{{ booking.service_name }}</span>
                          <span class="service-price">₱{{ parseFloat(booking.base_price).toFixed(2) }}</span>

                          <!-- Matted Coat Fee if applicable -->
                          <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                            <span class="service-name">Matted Coat Fee</span>
                            <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                          </div>

                          <!-- Total Amount -->
                          <div class="services-total">
                            <span>Total Amount:</span>
                            <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                          </div>
                        </div>
                      </div>

                      <span class="groomer">
                        <i class="fas fa-user"></i> Groomer: {{ booking.groomer_name }}
                      </span>
                      <span class="time-slot">— {{ booking.time_slot }} —</span>
                      <div class="booking-date">
                        <i class="fas fa-calendar"></i> {{ formatDate(booking.created_at) }}
                      </div>
                    </div>
                  </div>

                  <!-- View-only actions for history -->
                  <div class="card-actions">
                    <button @click="viewDetails(booking)" class="action-btn details-btn">
                      <i class="fas fa-eye"></i>
                      <span class="btn-text">View Details</span>
                    </button>
                  </div>
                </div>
              </div>
              <Pagination :total-items="filteredHistoryBookings.length" :items-per-page="itemsPerPage"
                :current-page="currentPageHistory" @page-changed="handleHistoryPageChange"
                item-label="History Bookings" />
            </div>

            <!-- History Empty State -->
            <div v-else class="empty-state">
              <div class="empty-state-content">
                <img src="/empty-calendar-paw.png" alt="No History" class="empty-icon" />
                <h2 class="title">No Booking History</h2>
                <p class="subtitle">No historical walk-in bookings found.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modals (keep existing modals) -->
      <WalkInAddModal :show="showAddModal" @close="closeAddModal" @booking-created="handleBookingCreated" />
      <WalkInAddOnServices :show="showAddOnModal" :booking="selectedBookingForAddOn" @close="closeAddOnModal"
        @services-added="handleServicesAdded" />
      <WalkInRescheduleModal :show="showRescheduleModal" :booking="selectedBookingForReschedule"
        @close="closeRescheduleModal" @booking-rescheduled="handleBookingRescheduled" />
      <WalkInChangeGroomer :show="showChangeGroomerModal" :booking="selectedBookingForGroomerChange"
        @close="closeChangeGroomerModal" @groomer-changed="handleGroomerChanged" @error="handleModalError" />
      <WalkInCancellation :show="showCancellationModal" :booking="selectedBookingForCancellation"
        @close="closeCancellationModal" @booking-cancelled="handleBookingCancelled" @error="handleModalError" />
      <WalkInUploadPhoto :show="showUploadModal" :booking="selectedBookingForUpload" @close="closeUploadModal"
        @photos-uploaded="handlePhotosUploaded" />

      <WalkInDetails :show="showDetailsModal" :booking="selectedBookingForDetails" @close="closeDetailsModal"
        @error="handleDetailsError" />

    </div>
  </div> </div>
</template>
<script>
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import WalkInAddModal from '@/components/owner/Walk-InAddModal.vue';
import WalkInAddOnServices from '@/components/owner/Walk-InAddOnServices.vue';
import WalkInRescheduleModal from '@/components/owner/Walk-InReschedule.vue';
import WalkInChangeGroomer from '@/components/owner/Walk-InChangeGroomer.vue';
import WalkInCancellation from '@/components/owner/Walk-InCancellation.vue';
import WalkInUploadPhoto from '@/components/owner/Walk-InUploadPhoto.vue';
import WalkInDetails from '@/components/owner/Walk-InDetails.vue';
import Pagination from '@/components/Pagination.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  components: {
    OwnerSidebar, OwnerNavbar,
    WalkInAddModal, WalkInRescheduleModal, WalkInChangeGroomer, WalkInCancellation, WalkInUploadPhoto, WalkInAddOnServices, WalkInDetails, Pagination
  },
  data() {
    return {
      activeTab: 'today',
      todaysBookings: [],
      yesterdayBookings: [],
      historyBookings: [],
      filteredBookings: [],
      availableServices: [],
      availableGroomers: [],
      filteredYesterdayBookings: [],
      filteredHistoryBookings: [],
      currentPageYesterday: 1,
      currentPageHistory: 1,
      searchTerm: '',
      selectedServiceFilter: '',
      selectedStatusFilter: '',
      currentQueueNumbers: [],

      sessionTimers: {},
      activeSessions: [],
      sessionDurations: {},
      globalTimer: null,

      // Pagination properties
      currentPage: 1,
      itemsPerPage: 8,
      currentPageYesterday: 1,
      currentPageHistory: 1,

      // Add Walk-In modal state
      showAddModal: false,

      // Reschedule modal state 
      showRescheduleModal: false,
      selectedBookingForReschedule: null,

      // Change Groomer modal state
      showChangeGroomerModal: false,
      selectedBookingForGroomerChange: null,

      showUploadModal: false,
      selectedBookingForUpload: null,

      // Add-on services modal state
      showAddOnModal: false,
      selectedBookingForAddOn: null,

      // Cancellation modal state
      showCancellationModal: false,
      selectedBookingForCancellation: null,

      // Details modal state
      showDetailsModal: false,
      selectedBookingForDetails: null

    };
  },
  async created() {
    await this.fetchInitialData();
    this.setupMidnightReset();
  },
  computed: {
    // Computed property for paginated bookings
    paginatedBookings() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.filteredBookings.slice(startIndex, endIndex);
    },

    paginatedYesterdayBookings() {
      const startIndex = (this.currentPageYesterday - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.filteredYesterdayBookings.slice(startIndex, endIndex);
    },
    paginatedHistoryBookings() {
      const startIndex = (this.currentPageHistory - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.filteredHistoryBookings.slice(startIndex, endIndex);
    }
  },

  watch: {
    searchTerm() {
      this.currentPage = 1;
      this.currentPageYesterday = 1;
      this.currentPageHistory = 1;
    },
    selectedServiceFilter() {
      this.currentPage = 1;
      this.currentPageYesterday = 1;
      this.currentPageHistory = 1;
    },
    selectedStatusFilter() {
      this.currentPage = 1;
      this.currentPageYesterday = 1;
      this.currentPageHistory = 1;
    }
  },
  methods: {
    getInSessionCount() {
      return this.todaysBookings.filter(booking => booking.status === 'in_progress').length;
    },

    getPendingCount() {
      return this.todaysBookings.filter(booking => booking.status === 'pending').length;
    },

    getCompletedCount() {
      return this.todaysBookings.filter(booking => booking.status === 'completed').length;
    },

    getCancelledCount() {
      return this.todaysBookings.filter(booking => booking.status === 'cancelled').length;
    },

    getTodayRevenue() {
      return this.todaysBookings
        .filter(booking => booking.status === 'completed')
        .reduce((total, booking) => total + parseFloat(booking.total_amount || 0), 0);
    },

    async fetchInitialData() {
      try {
        await this.fetchTodaysBookings();
        await this.fetchYesterdayBookings();
        await this.fetchHistoryBookings();
        await this.fetchDashboardStats();
        await this.fetchAvailableServices();
        await this.fetchAvailableGroomers();
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    },
    setupMidnightReset() {
        // Get current time in Philippine Time (UTC+8)
        const now = new Date();
        const phTime = new Date(now.getTime() + (8 * 60 * 60 * 1000)); // Convert to PH Time (UTC+8)
        
        // Calculate next midnight in PH Time
        const midnightPH = new Date(phTime);
        midnightPH.setHours(24, 0, 0, 0); // Next midnight in PH Time
        
        // Convert back to local time for setTimeout
        const midnightLocal = new Date(midnightPH.getTime() - (8 * 60 * 60 * 1000));
        const msUntilMidnightPH = midnightLocal.getTime() - now.getTime();

        console.log('🕒 PH Time midnight reset scheduled:', midnightPH);
        console.log('⏰ Milliseconds until PH midnight:', msUntilMidnightPH);

        setTimeout(() => {
            // Reset queue and clear today's bookings at PH midnight
            this.todaysBookings = [];
            this.filteredBookings = [];
            this.currentQueueNumber = 0;
            console.log('🔄 Queue reset for new day (PH Time)');

            // Setup daily interval for PH Time
            setInterval(() => {
                this.todaysBookings = [];
                this.filteredBookings = [];
                this.currentQueueNumber = 0;
                console.log('🔄 Daily queue reset (PH Time)');
            }, 24 * 60 * 60 * 1000); // 24 hours

        }, msUntilMidnightPH);
    },
    async fetchYesterdayBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/bookings/yesterday', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.yesterdayBookings = response.data.data || [];
        this.filteredYesterdayBookings = [...this.yesterdayBookings]; // ADD THIS LINE
      } catch (error) {
        console.error('Error fetching yesterday bookings:', error);
        this.yesterdayBookings = [];
        this.filteredYesterdayBookings = []; // ADD THIS LINE
      }
    },

    async fetchHistoryBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/bookings/history', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.historyBookings = response.data.data || [];
        this.filteredHistoryBookings = [...this.historyBookings]; // ADD THIS LINE
      } catch (error) {
        console.error('Error fetching history bookings:', error);
        this.historyBookings = [];
        this.filteredHistoryBookings = [];
      }
    },
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },
    async fetchTodaysBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/bookings/today/all', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.todaysBookings = response.data.data || [];
        this.filteredBookings = [...this.todaysBookings];

        // Stop all existing timers
        Object.keys(this.sessionTimers).forEach(bookingId => {
          this.stopSessionTimer(bookingId);
        });

        // Start timers for in_progress bookings
        for (let booking of this.todaysBookings.filter(b => b.status === 'in_progress')) {
          try {
            const bookingDetailResponse = await axios.get(
              `http://localhost:3000/api/owner/walk-in/bookings/${booking.id}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (bookingDetailResponse.data.success && bookingDetailResponse.data.data.active_session) {
              booking.active_session = bookingDetailResponse.data.data.active_session;
              // Start timer after setting the active_session
              this.$nextTick(() => {
                this.startSessionTimer(booking.id);
              });
            }
          } catch (error) {
            console.error(`Error fetching session for booking ${booking.id}:`, error);
            booking.active_session = null;
          }
        }
      } catch (error) {
        console.error('Error fetching today\'s bookings:', error);
        this.todaysBookings = [];
        this.filteredBookings = [];
      }
    },
    // Add to your Vue component methods
    async startSession(booking) {
      try {
        const result = await Swal.fire({
          title: 'Start Grooming Session?',
          text: `Start session for ${booking.pet_name} with ${booking.groomer_name}?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#16a34a',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Yes, Start Session',
          cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
          const token = localStorage.getItem('authToken');
          await axios.post(
            `http://localhost:3000/api/owner/walk-in/bookings/${booking.id}/start-session`,
            { groomer_id: booking.groomer_id },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          await this.fetchTodaysBookings();
          await this.fetchDashboardStats();

          // Start the timer for this session
          this.startSessionTimer(booking.id);

          Swal.fire({
            icon: 'success',
            title: 'Session Started!',
            text: `Grooming session for ${booking.pet_name} has started.`,
            timer: 2000,
            showConfirmButton: false
          });
        }
      } catch (error) {
        console.error('Error starting session:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to start session'
        });
      }
    },
    startSessionTimer(bookingId) {
      // Clear any existing timer for this booking
      this.stopSessionTimer(bookingId);

      // Add to active sessions
      if (!this.activeSessions.includes(bookingId)) {
        this.activeSessions.push(bookingId);
      }

      // Set initial duration - direct assignment works in Vue 3
      const booking = this.getBookingById(bookingId);
      this.sessionDurations[bookingId] = this.getSessionDuration(booking?.active_session?.start_time);

      // Start interval to update the timer every second
      this.sessionTimers[bookingId] = setInterval(() => {
        const currentBooking = this.getBookingById(bookingId);
        if (currentBooking?.active_session?.start_time) {
          // Direct assignment works in Vue 3
          this.sessionDurations[bookingId] = this.getSessionDuration(currentBooking.active_session.start_time);
        }
      }, 1000);
    },
    stopSessionTimer(bookingId) {
      if (this.sessionTimers[bookingId]) {
        clearInterval(this.sessionTimers[bookingId]);
        delete this.sessionTimers[bookingId];
      }

      // Remove from active sessions
      this.activeSessions = this.activeSessions.filter(id => id !== bookingId);

      // Clean up duration tracking - direct delete works in Vue 3
      if (this.sessionDurations[bookingId]) {
        delete this.sessionDurations[bookingId];
      }
    },
    async endSession(bookingId) {
      try {
        const result = await Swal.fire({
          title: 'End Grooming Session?',
          text: 'and mark this walk-in as completed?',
          icon: 'success',
          showCancelButton: true,
          confirmButtonColor: '#16a34a',
          confirmButtonText: 'Yes!',
          cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
          // Stop the timer first
          this.stopSessionTimer(bookingId);

          const token = localStorage.getItem('authToken');
          const response = await axios.post(
            `http://localhost:3000/api/owner/walk-in/bookings/${bookingId}/end-session`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );

          await this.fetchTodaysBookings();
          await this.fetchDashboardStats();

          const duration = response.data.data.durationMinutes;
          const formattedDuration = this.formatDurationFromMinutes(duration);

          Swal.fire({
            icon: 'success',
            title: 'Session Completed!',
            html: `Grooming session completed successfully.<br>Duration: ${formattedDuration}`,
            timer: 3000,
            showConfirmButton: false
          });
        }
      } catch (error) {
        console.error('Error ending session:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to end session'
        });
      }
    },
    formatDurationFromMinutes(totalMinutes) {
      if (!totalMinutes || totalMinutes < 60) {
        return `${totalMinutes || 0} minutes`;
      }

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      if (minutes === 0) {
        return `${hours} hour${hours > 1 ? 's' : ''}`;
      } else {
        return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes > 1 ? 's' : ''}`;
      }
    },
    // Add this method to your methods section
    getBookingById(bookingId) {
      return this.todaysBookings.find(b => b.id === bookingId);
    },
    getSessionDuration(startTime) {
      if (!startTime) return '00:00:00';

      const start = new Date(startTime);
      const now = new Date();
      const diffMs = now - start;

      // Calculate hours, minutes, seconds
      const diffSecs = Math.floor(diffMs / 1000);
      const hours = Math.floor(diffSecs / 3600);
      const minutes = Math.floor((diffSecs % 3600) / 60);
      const seconds = diffSecs % 60;

      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    },

    // Add this method to update all timers
    updateAllTimers() {
      // Update session durations for all active sessions
      this.todaysBookings.forEach(booking => {
        if (booking.status === 'in_progress' && booking.active_session) {
          // Direct assignment works in Vue 3
          this.sessionDurations[booking.id] = this.getSessionDuration(booking.active_session.start_time);
        }
      });
    },


    // In Walk-InAddOnServices.vue, add this to fetchAvailableServices:
    async fetchAvailableServices() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/services', {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('API Response for services:', response.data);
        this.availableServices = response.data.data || [];
        console.log('Available services set:', this.availableServices);
      } catch (error) {
        console.error('Error fetching services:', error);
        this.availableServices = [];
      }
    },
    async fetchDashboardStats() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const stats = response.data.data || {};

// Get all in-progress queue numbers
const inProgressBookings = this.todaysBookings.filter(booking => 
  booking.status === 'in_progress'
);

// Extract queue numbers and sort them
this.currentQueueNumbers = inProgressBookings
  .map(booking => booking.queue_number)
  .sort((a, b) => a - b);
  
} catch (error) {
console.error('Error fetching dashboard stats:', error);
this.currentQueueNumbers = [];
}
},
    async fetchAvailableGroomers() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/groomers', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.availableGroomers = response.data.data || [];
      } catch (error) {
        console.error('Error fetching groomers:', error);
        this.availableGroomers = [];
      }
    },
    async startService(bookingId) {
      try {
        const result = await Swal.fire({
          title: 'Start Service?',
          text: 'Are you sure you want to start this grooming service?',
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#16a34a',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Yes, Start Service',
          cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
          await this.updateBookingStatus(bookingId, 'in_progress');
          await this.fetchDashboardStats(); // Update current queue number
        }
      } catch (error) {
        console.error('Error starting service:', error);
      }
    },

    async completeService(bookingId) {
      try {
        const result = await Swal.fire({
          title: 'Complete Service?',
          text: 'Are you sure you want to mark this service as completed?',
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: 'var(--primary)',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Yes, Complete Service',
          cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
          await this.updateBookingStatus(bookingId, 'completed');
          await this.fetchDashboardStats(); // Update current queue number
        }
      } catch (error) {
        console.error('Error completing service:', error);
      }
    },
    // 2. Add cancel booking method with cancellation reason
    async cancelBooking(bookingId) {
      const booking = this.todaysBookings.find(b => b.id === bookingId);
      if (booking) {
        this.selectedBookingForCancellation = booking;
        this.showCancellationModal = true;
      }
    },

    // 5. Add these new methods
    closeCancellationModal() {
      this.showCancellationModal = false;
      this.selectedBookingForCancellation = null;
    },

    async handleBookingCancelled(data) {
      await this.fetchTodaysBookings();

      // Map cancelled_by values to display names
      const cancelledByMap = {
        'owner': 'Owner',
        'staff': 'Staff',
        'customer': 'Customer'
      };

      Swal.fire({
        icon: 'success',
        title: 'Booking Cancelled',
        html: `
      <div style="text-align: left;">
        <p>The booking has been cancelled successfully.</p>
        <p><strong>Cancelled by:</strong> ${cancelledByMap[data.cancelled_by] || data.cancelled_by}</p>
        <p><strong>Refund Status:</strong> <span style="color: ${data.refund_eligible ? '#059669' : '#dc2626'};">${data.refund_message}</span></p>
      </div>
    `,
        timer: 4000,
        showConfirmButton: true
      });
    },
    async changeGroomer(booking) {
      this.selectedBookingForGroomerChange = booking;
      this.showChangeGroomerModal = true;
    },
    closeChangeGroomerModal() {
      this.showChangeGroomerModal = false;
      this.selectedBookingForGroomerChange = null;
    },

    async handleGroomerChanged(data) {
      await this.fetchTodaysBookings();
      await this.fetchDashboardStats();

      Swal.fire({
        icon: 'success',
        title: 'Groomer Changed',
        text: `Groomer changed to ${data.newGroomer.name}`,
        timer: 2000,
        showConfirmButton: false
      });
    },
    handleModalError(message) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message
      });
    },
    async viewDetails(booking) {
      this.selectedBookingForDetails = booking;
      this.showDetailsModal = true;
    },
    closeDetailsModal() {
      this.showDetailsModal = false;
      this.selectedBookingForDetails = null;
    },

    handleDetailsError(message) {
      this.$toast.error(message || 'An error occurred');
      // Or use SweetAlert2
      // Swal.fire({
      //   icon: 'error',
      //   title: 'Error',
      //   text: message
      // });
    },
    // Upload Photos Methods
    uploadPhotos(booking) {
      this.selectedBookingForUpload = booking;
      this.showUploadModal = true;
    },

    closeUploadModal() {
      this.showUploadModal = false;
      this.selectedBookingForUpload = null;
    },

    async handlePhotosUploaded(data) {
      try {
        // Instead of refreshing a single booking, refresh all bookings
        await this.fetchTodaysBookings();

        // Show success message
        // await Swal.fire({
        //   icon: 'success',
        //   title: 'Photos Uploaded!',
        //   text: 'Grooming photos have been uploaded successfully.',
        //   timer: 2000,
        //   showConfirmButton: false
        // });
      } catch (error) {
        console.error('Error refreshing bookings after photo upload:', error);
      }
    },

    getStatusColor(status) {
      const colors = {
        'pending': '#f59e0b',
        'in_progress': '#3b82f6',
        'completed': '#10b981',
        'cancelled': '#ef4444'
      };
      return colors[status] || '#6b7280';
    },
    formatStatus(status) {
      const statusMap = {
        'pending': 'Waiting',
        'in_progress': 'In Session',
        'completed': 'Completed',
        'cancelled': 'Cancelled'
      };
      return statusMap[status] || status;
    },

    getNextStatus(currentStatus) {
      const statusFlow = {
        'pending': 'in_progress',
        'in_progress': 'completed',
        'completed': 'completed'
      };
      return statusFlow[currentStatus] || currentStatus;
    },

    getStatusButtonText(status) {
      const buttonText = {
        'pending': 'Start',
        'in_progress': 'Complete',
        'completed': 'Done'
      };
      return buttonText[status] || 'Update';
    },
    // Pagination handler
    handlePageChange(page) {
      this.currentPage = page;
      // Scroll to top when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    // Add these to your methods section:
    handleYesterdayPageChange(page) {
      this.currentPageYesterday = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    handleHistoryPageChange(page) {
      this.currentPageHistory = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    // Filter Methods
    filterBookings() {
      this.filterTodayBookings();
      this.filterYesterdayBookings();
      this.filterHistoryBookings();
    },
    filterTodayBookings() {
      let filtered = [...this.todaysBookings];

      // Filter by search term
      if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        filtered = filtered.filter(booking => {
          const basicMatch =
            booking.owner_name.toLowerCase().includes(searchLower) ||
            booking.pet_name.toLowerCase().includes(searchLower) ||
            booking.groomer_name.toLowerCase().includes(searchLower) ||
            (booking.special_notes && booking.special_notes.toLowerCase().includes(searchLower));

          const serviceMatch = booking.services && booking.services.some(service =>
            service.name.toLowerCase().includes(searchLower)
          );

          const singleServiceMatch = booking.service_name &&
            booking.service_name.toLowerCase().includes(searchLower);

          return basicMatch || serviceMatch || singleServiceMatch;
        });
      }

      // Filter by service
      if (this.selectedServiceFilter) {
        filtered = filtered.filter(booking => {
          if (booking.services && booking.services.length > 0) {
            return booking.services.some(service => service.id == this.selectedServiceFilter);
          }
          return booking.service_id == this.selectedServiceFilter;
        });
      }

      // Filter by status
      if (this.selectedStatusFilter) {
        filtered = filtered.filter(booking => booking.status === this.selectedStatusFilter);
      }

      this.filteredBookings = filtered;
    },

    filterYesterdayBookings() {
      let filtered = [...this.yesterdayBookings];

      if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        filtered = filtered.filter(booking => {
          const basicMatch =
            booking.owner_name.toLowerCase().includes(searchLower) ||
            booking.pet_name.toLowerCase().includes(searchLower) ||
            booking.groomer_name.toLowerCase().includes(searchLower) ||
            (booking.special_notes && booking.special_notes.toLowerCase().includes(searchLower));

          const serviceMatch = booking.services && booking.services.some(service =>
            service.name.toLowerCase().includes(searchLower)
          );

          const singleServiceMatch = booking.service_name &&
            booking.service_name.toLowerCase().includes(searchLower);

          return basicMatch || serviceMatch || singleServiceMatch;
        });
      }

      if (this.selectedServiceFilter) {
        filtered = filtered.filter(booking => {
          if (booking.services && booking.services.length > 0) {
            return booking.services.some(service => service.id == this.selectedServiceFilter);
          }
          return booking.service_id == this.selectedServiceFilter;
        });
      }

      if (this.selectedStatusFilter) {
        filtered = filtered.filter(booking => booking.status === this.selectedStatusFilter);
      }

      this.filteredYesterdayBookings = filtered;
    },

    filterHistoryBookings() {
      let filtered = [...this.historyBookings];

      if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        filtered = filtered.filter(booking => {
          const basicMatch =
            booking.owner_name.toLowerCase().includes(searchLower) ||
            booking.pet_name.toLowerCase().includes(searchLower) ||
            booking.groomer_name.toLowerCase().includes(searchLower) ||
            (booking.special_notes && booking.special_notes.toLowerCase().includes(searchLower));

          const serviceMatch = booking.services && booking.services.some(service =>
            service.name.toLowerCase().includes(searchLower)
          );

          const singleServiceMatch = booking.service_name &&
            booking.service_name.toLowerCase().includes(searchLower);

          return basicMatch || serviceMatch || singleServiceMatch;
        });
      }

      if (this.selectedServiceFilter) {
        filtered = filtered.filter(booking => {
          if (booking.services && booking.services.length > 0) {
            return booking.services.some(service => service.id == this.selectedServiceFilter);
          }
          return booking.service_id == this.selectedServiceFilter;
        });
      }

      if (this.selectedStatusFilter) {
        filtered = filtered.filter(booking => booking.status === this.selectedStatusFilter);
      }

      this.filteredHistoryBookings = filtered;
    },
    async refreshBooking(bookingId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(
          `http://localhost:3000/api/owner/walk-in/bookings/${bookingId}/with-services`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          const updatedBooking = response.data.data;

          // Find and update the booking in both arrays - direct assignment in Vue 3
          const todayIndex = this.todaysBookings.findIndex(b => b.id === bookingId);
          const filteredIndex = this.filteredBookings.findIndex(b => b.id === bookingId);

          if (todayIndex !== -1) {
            // Direct assignment works in Vue 3
            this.todaysBookings[todayIndex] = updatedBooking;
          }

          if (filteredIndex !== -1) {
            this.filteredBookings[filteredIndex] = updatedBooking;
          }

          // $forceUpdate is still available in Vue 3 but usually not needed
          // this.$forceUpdate(); // Remove this line if not needed
        }
      } catch (error) {
        console.error('Error refreshing booking:', error);
        // Fallback: refresh all bookings
        await this.fetchTodaysBookings();
      }
    },
    // New Action Methods
    async addOnService(bookingId) {
      const booking = this.todaysBookings.find(b => b.id === bookingId);
      console.log('🔍 Opening add-on modal for booking:', booking);
      console.log('🔍 Booking services:', booking?.services);
      console.log('🔍 Booking size:', booking?.size);

      if (booking) {
        this.selectedBookingForAddOn = booking;
        this.showAddOnModal = true;
      }
    },
    // Add this method to open the add-on services modal
    openAddOnModal(booking) {
      this.selectedBookingForAddOn = booking;
      this.showAddOnModal = true;
    },

    closeAddOnModal() {
      this.showAddOnModal = false;
      this.selectedBookingForAddOn = null;
    },

    async handleServicesAdded(data) {
      await this.fetchTodaysBookings();

      Swal.fire({
        icon: 'success',
        title: 'Services Added!',
        text: `${data.added_services.length} service(s) added successfully`,
        timer: 2000,
        showConfirmButton: false
      });
    },

    async rescheduleBooking(bookingId) {
      const booking = this.todaysBookings.find(b => b.id === bookingId);
      if (booking) {
        this.selectedBookingForReschedule = booking;
        this.showRescheduleModal = true;
      }
    },

    closeRescheduleModal() {
      this.showRescheduleModal = false;
      this.selectedBookingForReschedule = null;
    },

    async handleBookingRescheduled() {
      await this.fetchTodaysBookings();
      await this.fetchDashboardStats();
      this.showRescheduleModal = false;
      this.selectedBookingForReschedule = null;
    },

    // Existing Booking Actions
    async updateBookingStatus(bookingId, newStatus) {
      try {
        const token = localStorage.getItem('authToken');
        await axios.patch(`http://localhost:3000/api/owner/walk-in/bookings/${bookingId}/status`, {
          status: newStatus
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });

        await this.fetchTodaysBookings();

        Swal.fire({
          icon: 'success',
          title: 'Status Updated',
          text: `Booking status updated to ${this.formatStatus(newStatus)}`,
          timer: 2000,
          showConfirmButton: false
        });
      } catch (error) {
        console.error('Error updating booking status:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to update booking status'
        });
      }
    },

    async generateReceipt(bookingId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/owner/walk-in/bookings/${bookingId}/receipt/pdf`, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        });

        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `receipt-${bookingId}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

      } catch (error) {
        console.error('Error generating receipt:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to generate receipt'
        });
      }
    },

    // Modal Actions
    closeAddModal() {
      this.showAddModal = false;
    },

    async handleBookingCreated(newBooking) {
      // Refresh bookings and stats
      await this.fetchTodaysBookings();
      await this.fetchDashboardStats();

      // Close modal
      this.showAddModal = false;

      // Show success message
      Swal.fire({
        icon: 'success',
        title: 'Walk-In Booking Created!',
        text: `Queue Number: ${newBooking?.queue_number}`,
        timer: 3000,
        showConfirmButton: false
      });
    }

  },

  mounted() {
    // Start timers for any active sessions when component mounts
    this.$nextTick(() => {
      this.todaysBookings.forEach(booking => {
        if (booking.status === 'in_progress' && booking.active_session) {
          this.startSessionTimer(booking.id);
        }
      });

      // Start global timer to update all durations every second
      this.globalTimer = setInterval(() => {
        this.updateAllTimers();
      }, 1000);
    });
  },

  beforeUnmount() {
    // Clear all timers when component is destroyed
    Object.keys(this.sessionTimers).forEach(bookingId => {
      this.stopSessionTimer(bookingId);
    });

    // Clear the global timer
    if (this.globalTimer) {
      clearInterval(this.globalTimer);
    }
  }
};
</script>

// css of src\views\owner\Walk-In.vue
<style scoped>
.walk-in-layout {
  display: flex;
  min-height: 100vh;
}

.content-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    margin-left: 250px;
    transition: margin-left 0.3s ease;
}

.main-content {
    flex: 1;
    padding: 2rem;
    background: #f8f9fa;
    padding-top: 100px;
    max-width: 100%;
    overflow-x: hidden;
}

.walk-in-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.6rem;
}

.walk-in-header h1 {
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
  font-size: 1rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem 0.9rem 0.75rem 2.8rem;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.9rem;
  height: 45px;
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
  flex-shrink: 0;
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
  min-width: 150px;
  box-sizing: border-box;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.filter-select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  outline: none;
}

.add-walkin-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  height: 45px;
  font-size: 0.9rem;
}

.add-walkin-btn:hover {
  background: var(--primary-hover);
}

.add-walkin-btn i {
  font-size: 1rem;
}

.dashboard-stats-container {
  margin-top: 2rem;
  border-radius: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.cancel-walkins .stat-icon {
  background: #fee2e2;
  color: #dc2626;
}

.in-session .stat-icon {
  background: #d1fae5;
  color: #047857;
}

.completed .stat-icon {
  background: #EADDF0;
  color: #623669;
}

.revenue .stat-icon {
  background: #f0ead6;
  color: #a39567;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
  margin: 0;
  line-height: 1;
}

.stat-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #6b7280;
  margin: 0.5rem 0 0.25rem 0;
}

.stat-subtitle {
  font-size: 0.8rem;
  color: #9ca3af;
  margin: 0;
}

/* Queue Section */
.walk-in-booking-id {
  background: var(--primary);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.queue-section {
  margin-top: 1.5rem;
}

.queue-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #d1fae5;
  color: #047857;
  padding: 0.75rem 1.28rem;
  border-radius: 50px;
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

.queue-number1 {
  font-size: 1.2rem;
  font-weight: 700;
}

.queue-label {
  font-size: 0.9rem;
}

.queue-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.queue-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border-left: 4px solid #e9ecef;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: fit-content;
}

.queue-card:hover {
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.queue-card.pending {
  border-left-color: #facc15;
}

.queue-card.in_progress {
  border-left-color: #10b981;
}

.queue-card.completed {
  border-left-color: var(--primary);
}

.queue-card.cancelled {
  border-left-color: #dc2626;
  opacity: 0.8;
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #dc2626;
}

.card-header {
  display: flex;
  justify-content: space-between;
  /* Changed back to space-between */
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.card-content {
  flex: 1;
  margin-bottom: 1rem;
}

.booking-header-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.booking-info h4 {
  margin: 0 0 0.5rem 0;
  color: var(--primary);
  font-size: 1.1rem;
  font-weight: 600;
}

.pet-service {
  margin: 0.25rem 0 0.5rem 0;
  color: #6b7280;
  font-size: 0.85rem;
  font-weight: 500;
}

.groomer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #4a2a52;
  padding: 0.5rem 0.75rem;
  background: #f8f0fa;
  border-radius: 6px;
  border-left: 3px solid #623669;
  margin-bottom: 0.5rem;
}

.time-slot {
  display: block;
  color: #047857;
  margin-top: 1rem;
  font-size: 0.8rem;
  font-weight: 500;
  font-style: italic;
  text-align: center;
}

.special-notes {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
  padding: 0.5rem;
  background: #f8fafc;
  border-radius: 6px;
  border-left: 3px solid #3b82f6;
  max-width: 100%;
  overflow: hidden;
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
  word-break: break-word;
  overflow-wrap: break-word;
  hyphens: auto;
  flex: 1;
  min-width: 0;
}

.status-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  min-height: 28px;
  display: flex;
  align-items: center;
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

.change-groomer-btn {
  background: #f5f0f7;
  color: #4a2a52;
  border: 1px solid #d9c3dd;
  transition: all 0.2s ease;
}

.change-groomer-btn:hover {
  background: #e8d4eb;
  color: #4a2a52;
  border-color: #c19bc7;
}

.start-btn {
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
  transition: all 0.2s ease;
}

.start-btn:hover {
  background: #d1fae5;
  color: #065f46;
  border-color: #6ee7b7;
}

.complete-btn {
  background: #d1fae5;
  color: #047857;
}

.complete-btn:hover {
  background: #a7f3d0;
  color: #047857;
}

.details-btn {
  background: var(--primary);
  color: white;
}

.details-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.upload-btn {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 1px solid #f59e0b;
  color: #ea580c;
}

.upload-btn:hover {
  background: linear-gradient(135deg, #fde68a 0%, #fcd34d 100%);
  border-color: #d97706;
  color: #c2410c;
  transform: translateY(-1px);
}

/* Update card-actions grid for different status states */
.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: auto;
}

/* Single button takes full width */
.card-actions:has(.action-btn:only-child) {
  display: block;
}

.card-actions:has(.action-btn:only-child) .action-btn {
  width: 100%;
}

/* Two buttons split evenly */
.card-actions:has(.action-btn:nth-child(2):last-child) {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

/* Three buttons in one row */
.card-actions:has(.action-btn:nth-child(3):last-child) {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.5rem;
}

/* Four buttons in 2x2 grid */
.card-actions:has(.action-btn:nth-child(4):last-child) {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 0.5rem;
}

/* Five buttons - 3 on top, 2 on bottom */
.card-actions:has(.action-btn:nth-child(5):last-child) {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.5rem;
}

.card-actions:has(.action-btn:nth-child(5):last-child) .action-btn:nth-child(4),
.card-actions:has(.action-btn:nth-child(5):last-child) .action-btn:nth-child(5) {
  grid-column: span 1;
}

/* Six buttons in 2 rows, 3 columns */
.card-actions:has(.action-btn:nth-child(6):last-child) {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 0.5rem;
}

.action-btn {
  flex: 1;
  min-width: 0;
  padding: 0.625rem 0.5rem;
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

.complete-btn,
.details-btn,
.receipt-btn,
.cancel-btn,
.addon-btn {
  border: none;
}

/* Add Service button styling */
.addon-btn {
  background: #f0f9ff;
  color: #0369a1;
  border: 1px solid #bae6fd;
  transition: all 0.2s ease;
}

.addon-btn:hover {
  background: #e0f2fe;
  color: #0369a1;
  border-color: #7dd3fc;
}

.status-btn {
  background: var(--primary);
  color: white;
}

.status-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.reschedule-btn {
  background: #f8f1e7;
  color: #6b4423;
  border: 1px solid #e0c9a6;
  transition: all 0.2s ease;
}

.reschedule-btn:hover {
  background: #f0e0c9;
  color: #5a3820;
  border-color: #d2b48c;
}

.cancel-btn {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: #fee2e2;
  color: #dc2626;
  border-color: #fca5a5;
}

.receipt-btn {
  background: #10b981;
  color: white;
}

.receipt-btn:hover {
  background: #059669;
  transform: translateY(-1px);
}

/* Empty State */
.empty-state {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 600px;
  padding: 3rem 2rem;
}

.empty-state-content {
  text-align: center;
  max-width: 850px;
}

.empty-icon {
  width: 140px;
  height: 140px;
  filter: grayscale(20%);
  margin-bottom: 1rem;
}

.empty-state-content .title {
  font-size: 1.5rem;
  color: var(--primary);
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.empty-state-content .subtitle {
  color: #636e72;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.primary-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  /* box-shadow: 0 4px 15px rgba(107, 70, 193, 0.3); */
}

.primary-btn:hover {
  transform: translateY(-2px);
  background-color: var(--primary-hover);
  /* box-shadow: 0 6px 20px rgba(107, 70, 193, 0.4); */
}

.services-list {
  margin: 0.5rem 0;
  padding: 0.5rem 0.75rem;
  background: #f8fafc;
  border-radius: 6px;
  border-left: 3px solid var(--primary);
  font-size: 0.85rem;
}

.service-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.2rem 0;
}

.service-item:not(:last-child) {
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 0.2rem;
  padding-bottom: 0.4rem;
}

.service-name {
  color: var(--primary);
  font-weight: 500;
}

.service-price {
  color: var(--primary);
  font-weight: 600;
}

.service-item:has(.addon-indicator) .service-name {
  color: #059669 !important;
}

.service-item:has(.addon-indicator) .service-price {
  color: #059669 !important;
}

.addon-indicator {
  color: #059669;
  font-size: 0.7rem;
  margin-left: 0.25rem;
  opacity: 0.8;
}

.service-item.matted-fee {
  color: #f59e0b;
  font-style: italic;
  font-size: 0.8rem;
}

.service-item.matted-fee .service-name {
  color: #f59e0b;
}

.service-item.matted-fee .service-price {
  color: #f59e0b;
  font-weight: 600;
}

.services-total {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 2px solid var(--primary);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  color: var(--primary);
  font-size: 0.9rem;
}

.session-timer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  /* padding: 6px 10px; */
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  font-size: 0.8rem;
  /* line-height: 1; */
  color: var(--primary);
  /* font-family: 'Courier New', monospace; */
  /* font-weight: bold; */
}

.session-timer i {
  color: var(--primary);
  font-size: 0.8rem;
  display: flex;
  align-items: center;
}

.tabs-header {
  display: flex;
  gap: 2rem;
  margin-bottom: 1rem;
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

.tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.tab-btn:hover {
  color: var(--primary);
}

.booking-date {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 0.5rem;
  font-style: italic;
}

/* Mobile Responsive */
@media (max-width: 900px) {
  .content-wrapper {
        margin-left: 0;
        width: 100%;
    }

    .main-content {
        margin-left: 0;
        width: 100%;
        padding-top: 90px;
    }
}

@media (max-width: 768px) {
  .walk-in-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
    margin-top: 1rem;
  }

  .walk-in-header h1 {
    text-align: center;
    margin-bottom: 0;
  }

  .header-controls {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
    grid-template-areas:
      "queue"
      "search"
      "filter-add";
  }

  .queue-info {
    grid-area: queue;
    justify-self: center;
  }

  .search-container {
    grid-area: search;
    min-width: auto;
  }

  /* Create a flex container for filter and add button side by side */
  .header-controls .filter-add-row {
    grid-area: filter-add;
    display: flex;
    gap: 0.75rem;
  }

  .filter-container {
    flex: 1;
    min-width: auto;
  }

  .filter-add-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }

  .filter-container {
    min-width: auto;
  }

  .filter-select {
    min-width: auto;
    width: 100%;
  }

  .add-walkin-btn {
    grid-column: span 2;
  }

  .queue-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .queue-card {
    aspect-ratio: auto;
    min-height: 280px;
  }

  .tabs-header {
    gap: 1rem;
    padding: 0 0.5rem;
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    margin-top: 1rem;
  }

  .tabs-header::-webkit-scrollbar {
    display: none;
  }

  .tab-btn {
    padding: 0.75rem 0;
    font-size: 0.85rem;
    gap: 0.375rem;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .tab-btn i {
    font-size: 0.9rem;
  }
}

@media (max-width: 480px) {
  .main-content {
    padding: 0.75rem;
    padding-top: 3.5rem;
  }

  .walk-in-header h1 {
    font-size: 1.3rem;
  }

  .queue-info {
    padding: 0.6rem 1rem;
  }

  /* .queue-label {
    font-size: 0.8rem;
  } */

  /* .queue-number {
    font-size: 1.1rem;
  } */

  .search-input,
  .filter-select {
    padding: 0.6rem 0.8rem;
    font-size: 0.85rem;
  }

  .search-input {
    padding-left: 2.5rem;
  }

  .filter-add-row {
    grid-template-columns: 1fr;
  }

  .add-walkin-btn {
    padding: 0.7rem 1rem;
    font-size: 0.85rem;
  }

  .queue-section h2 {
    font-size: 1.2rem;
    text-align: center;
  }

  .queue-card {
    padding: 1.25rem;
    min-height: 260px;
  }

  .card-actions {
    grid-template-columns: 1fr 1fr;
    gap: 0.4rem;
  }

  .action-btn {
    padding: 0.5rem 0.4rem;
    font-size: 0.7rem;
    gap: 0.25rem;
  }

  .action-btn i {
    font-size: 0.9rem;
  }

  .empty-state {
    min-height: 400px;
    padding: 2rem 1rem;
  }

  .empty-icon {
    width: 120px;
    height: 120px;
  }

  .empty-state-content .title {
    font-size: 1.3rem;
  }

  .empty-state-content .subtitle {
    font-size: 0.9rem;
  }

  .primary-btn {
    padding: 0.8rem 1.5rem;
    font-size: 0.9rem;
  }

  .tabs-header {
    gap: 0.75rem;
    padding: 0 0.25rem;
  }

  .tab-btn {
    padding: 0.6rem 0;
    font-size: 0.8rem;
    gap: 0.25rem;
  }

  .tab-btn i {
    font-size: 0.85rem;
  }
}

@media (max-width: 375px) {
  .main-content {
    padding: 0.5rem;
    padding-top: 3rem;
  }

  .walk-in-header h1 {
    font-size: 1.2rem;
  }

  .queue-info {
    padding: 0.5rem 0.8rem;
  }

  .queue-label {
    font-size: 0.75rem;
  }

  .queue-number {
    font-size: 1rem;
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

  .add-walkin-btn {
    padding: 0.6rem 0.8rem;
    font-size: 0.8rem;
  }

  .queue-section h2 {
    font-size: 1.1rem;
    margin-bottom: 1rem;
  }

  .queue-card {
    padding: 1rem;
    min-height: 240px;
  }

  .queue-card .queue-number {
    width: 35px;
    height: 35px;
    font-size: 1rem;
  }

  .status-badge {
    padding: 0.25rem 0.5rem;
    font-size: 0.65rem;
  }

  .booking-info h4 {
    font-size: 1rem;
  }

  .pet-service {
    font-size: 0.85rem;
  }

  .groomer,
  .time-slot {
    font-size: 0.8rem;
  }

  .card-actions {
    gap: 0.3rem;
  }

  .action-btn {
    padding: 0.45rem 0.3rem;
    font-size: 0.65rem;
  }

  .action-btn i {
    font-size: 0.85rem;
  }

  .empty-icon {
    width: 100px;
    height: 100px;
  }

  .empty-state-content .title {
    font-size: 1.2rem;
  }

  .empty-state-content .subtitle {
    font-size: 0.85rem;
    line-height: 1.4;
  }

  .primary-btn {
    padding: 0.7rem 1.2rem;
    font-size: 0.85rem;
  }

  .tabs-header {
    gap: 0.5rem;
  }

  .tab-btn {
    padding: 0.5rem 0;
    font-size: 0.75rem;
    flex-direction: column;
    text-align: center;
    gap: 0.15rem;
    min-width: fit-content;
  }

  .tab-btn i {
    font-size: 0.8rem;
  }
}
</style>