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
                      <!-- <button @click="generateReceipt(booking.id)" class="action-btn receipt-btn">
                        <i class="fas fa-receipt"></i>
                        <span class="btn-text">Receipt</span>
                      </button> -->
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
                    <button v-if="booking.status === 'completed' && !booking.has_photos" 
          @click="uploadPhotos(booking)" 
          class="action-btn upload-btn">
    <i class="fas fa-camera"></i>
    <span class="btn-text">Upload</span>
  </button>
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
    // Get Philippine Time (UTC+8)
    const now = new Date();
    
    // Get next midnight in Philippine Time
    const phOffset = 8 * 60; // Philippines is UTC+8
    const localOffset = now.getTimezoneOffset(); // Local timezone offset in minutes
    const totalOffset = (phOffset + localOffset) * 60 * 1000; // Convert to milliseconds
    
    // Calculate next midnight in PH Time
    const nowPH = new Date(now.getTime() + totalOffset);
    const midnightPH = new Date(nowPH);
    midnightPH.setHours(24, 0, 0, 0);
    
    // Convert back to local time for setTimeout
    const msUntilMidnightPH = midnightPH.getTime() - nowPH.getTime();

    console.log('Current PH Time:', nowPH);
    console.log('Next PH midnight:', midnightPH);
    console.log('Milliseconds until PH midnight:', msUntilMidnightPH);

    setTimeout(() => {
        // Reset queue at PH midnight
        this.todaysBookings = [];
        this.filteredBookings = [];
        console.log('Queue reset for new day (PH Time)');

        // Fetch new day's bookings
        this.fetchTodaysBookings();

        // Setup daily interval
        setInterval(() => {
            this.todaysBookings = [];
            this.filteredBookings = [];
            this.fetchTodaysBookings();
            console.log('Daily queue reset (PH Time)');
        }, 24 * 60 * 60 * 1000);

    }, msUntilMidnightPH);
},
    async fetchYesterdayBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/bookings/yesterday', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.yesterdayBookings = response.data.data || [];
        this.filteredYesterdayBookings = [...this.yesterdayBookings]; 
      } catch (error) {
        console.error('Error fetching yesterday bookings:', error);
        this.yesterdayBookings = [];
        this.filteredYesterdayBookings = []; 
      }
    },

    async fetchHistoryBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/bookings/history', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.historyBookings = response.data.data || [];
        this.filteredHistoryBookings = [...this.historyBookings]; 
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

    // FIXED: Get queue numbers ONLY from in_progress bookings (not pending)
    const inProgressBookings = this.todaysBookings.filter(booking => 
      booking.status === 'in_progress'  // Only in-progress, not pending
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
    // Find and update the specific booking in all arrays
    const updateBookingPhotos = (booking) => {
      if (booking.id === data.bookingId) {
        booking.before_photo = data.beforePhoto;
        booking.after_photo = data.afterPhoto;
        booking.before_photo_url = `http://localhost:3000/${data.beforePhoto}`;
        booking.after_photo_url = `http://localhost:3000/${data.afterPhoto}`;
        booking.has_before_photo = true;
        booking.has_after_photo = true;
        booking.has_photos = true;
      }
      return booking;
    };

    // Update in all booking arrays
    this.todaysBookings = this.todaysBookings.map(updateBookingPhotos);
    this.filteredBookings = this.filteredBookings.map(updateBookingPhotos);
    this.historyBookings = this.historyBookings.map(updateBookingPhotos);
    this.filteredHistoryBookings = this.filteredHistoryBookings.map(updateBookingPhotos);

    // Optional: Refresh from server to ensure consistency
    await this.fetchTodaysBookings();
    await this.fetchHistoryBookings();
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
      console.log('Opening add-on modal for booking:', booking);
      console.log('Booking services:', booking?.services);
      console.log('Booking size:', booking?.size);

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

<style scoped>
@import "@/assets/css/owner/views/walk-in.css";
</style>