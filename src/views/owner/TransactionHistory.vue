<template>
   <div class="transaction-layout">
    <OwnerSidebar />

    <div class="content-wrapper">
      <OwnerNavbar />

    <div class="main-content">
      <div class="transaction-header">
        <h1>Transaction History</h1>
        <p class="subtitle">View and manage all business transactions</p>
      </div>

      <!-- Statistics Cards -->
      <div class="stats-grid" v-if="statistics">
        <div class="stat-card revenue">
          <div class="stat-icon">
            <i class="fas fa-money-bill-wave"></i>
          </div>
          <div class="stat-content">
            <h3>Total Revenue</h3>
            <p class="stat-value">₱{{ formatMoney(statistics.total_revenue || 0) }}</p>
          </div>
        </div>

        <div class="stat-card transactions">
          <div class="stat-icon">
            <i class="fas fa-receipt"></i>
          </div>
          <div class="stat-content">
            <h3>Total Transactions</h3>
            <p class="stat-value">{{ statistics.total_transactions || 0 }}</p>
          </div>
        </div>

        <div class="stat-card average">
          <div class="stat-icon">
            <i class="fas fa-chart-line"></i>
          </div>
          <div class="stat-content">
            <h3>Average Value</h3>
            <p class="stat-value">₱{{ formatMoney(statistics.average_transaction_value || 0) }}</p>
          </div>
        </div>

        <div class="stat-card completed">
          <div class="stat-icon">
            <i class="fas fa-check-circle"></i>
          </div>
          <div class="stat-content">
            <h3>Completed</h3>
            <p class="stat-value">{{ statistics.completed_transactions || 0 }}</p>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-card">
        <div class="filters-row">
          <div class="filter-group">
            <label>Transaction Type</label>
            <select v-model="filters.transaction_type" @change="applyFilters">
              <option value="">All Types</option>
              <option value="appointment">Appointments</option>
              <option value="walk_in">Walk-ins</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Payment Method</label>
            <select v-model="filters.payment_method" @change="applyFilters">
              <option value="">All Methods</option>
              <option value="Cash">Cash</option>
              <option value="Gcash">GCash</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Status</label>
            <select v-model="filters.transaction_status" @change="applyFilters">
              <option value="">All Status</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Start Date</label>
            <input type="date" v-model="filters.start_date" @change="applyFilters" />
          </div>

          <div class="filter-group">
            <label>End Date</label>
            <input type="date" v-model="filters.end_date" @change="applyFilters" />
          </div>
        </div>

        <div class="filters-actions">
          <div class="search-group">
            <input type="text" v-model="filters.search" @input="debounceSearch"
              placeholder="Search customers, pets, services..." class="search-input" />
            <i class="fas fa-search search-icon"></i>
          </div>

          <button @click="clearFilters" class="clear-btn">
            <i class="fas fa-times"></i> Clear
          </button>

          <button @click="exportReport" class="export-btn" :disabled="loading">
            <i class="fas fa-download"></i> Export
          </button>
        </div>
      </div>

      <!-- Transactions Table -->
      <div class="table-card">
        <div class="table-header">
          <h2>Transactions ({{ totalTransactions }})</h2>
          <div class="table-actions">
            <button @click="refreshData" class="refresh-btn" :disabled="loading">
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
            </button>
          </div>
        </div>

        <div class="table-container" v-if="transactions.length > 0">
          <table class="transactions-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Customer</th>
                <th>Pet</th>
                <th>Service</th>
                <th>Groomer</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="transaction in paginatedTransactions" :key="transaction.id" class="transaction-row">
                <td class="date-cell">
                  {{ formatDate(transaction.service_date) }}
                  <div class="queue-info" v-if="transaction.queue_number">
                    Queue: {{ transaction.queue_number }}
                  </div>
                </td>
                <td>
                  <span class="type-badge" :class="transaction.transaction_type">
                    {{ transaction.transaction_type.replace('_', '-') }}
                  </span>
                </td>
                <td class="customer-cell">
                  <strong>{{ transaction.customer_name }}</strong>
                </td>
                <td class="pet-cell">
                  {{ transaction.pet_name }}
                </td>
                <td class="service-cell">
                  <div class="service-display">
                    <strong class="primary-service">{{ transaction.service_name }}</strong>
                    <div v-if="transaction.addon_services_list" class="addon-services">
                      <small class="addon-names">{{ formatAddonServices(transaction.addon_services_list) }}</small>
                    </div>
                  </div>
                </td>
                <td class="groomer-cell">
                  {{ transaction.groomer_name || 'N/A' }}
                </td>
                <td class="amount-cell">
                  <strong>₱{{ formatMoney(transaction.total_amount) }}</strong>
                  <div class="amount-breakdown">
                    <small>Base: ₱{{ formatMoney(transaction.base_amount) }}</small>
                  </div>
                </td>
                <td>
                  <span class="payment-badge" :class="transaction.payment_method.toLowerCase()">
                    {{ transaction.payment_method }}
                  </span>
                </td>
                <td>
                  <span class="status-badge" :class="transaction.transaction_status">
                    {{ transaction.transaction_status }}
                  </span>
                </td>

                <td class="actions-cell">
                  <button @click="viewTransaction(transaction)" class="action-btn view">
                    <i class="fas fa-eye"></i>
                  </button>
                  <!-- <button 
                      @click="updateStatus(transaction)" 
                      class="action-btn edit"
                      v-if="transaction.transaction_status !== 'completed'"
                    >
                      <i class="fas fa-edit"></i>
                    </button> -->
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="empty-state" v-else-if="!loading">
          <!-- <img src="/transaction.png" alt="No transactions" class="empty-icon" /> -->
          <h3>No Transactions Found</h3>
          <p>No transactions match your current filters</p>
        </div>

        <div class="loading-state" v-if="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Loading transactions...</p>
        </div>
      </div>
      <Pagination
        v-if="transactions.length > 0"
        :total-items="totalTransactions"
        :items-per-page="itemsPerPage"
        :current-page="currentPage"
        @page-changed="handlePageChange"
        item-label="transactions"
        class="pagination-wrapper"
      />
 
    </div>

    <!-- Transaction Detail Modal -->
    <div class="modal-overlay" v-if="showModal" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Transaction Details</h2>
          <button @click="closeModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body" v-if="selectedTransaction">
          <div class="detail-grid">
            <div class="detail-section">
              <h3>Transaction Info</h3>
              <div class="detail-row">
                <span class="detail-label">Transaction ID:</span>
                <span class="detail-value">#{{ selectedTransaction.id }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Type:</span>
                <span class="detail-value">{{ selectedTransaction.transaction_type }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span class="detail-value">{{ formatDate(selectedTransaction.service_date) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Status:</span>
                <span class="detail-value">
                  <span class="status-badge" :class="selectedTransaction.transaction_status">
                    {{ selectedTransaction.transaction_status }}
                  </span>
                </span>
              </div>
              <div class="detail-row"
                v-if="selectedTransaction.transaction_status === 'cancelled' && selectedTransaction.refund_status">
                <span class="detail-label">Refund Status:</span>
                <span class="detail-value">
                  <span class="refund-badge" :class="selectedTransaction.refund_status">
                    {{ getRefundStatusText(selectedTransaction.refund_status) }}
                  </span>
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h3>Customer & Pet</h3>
              <div class="detail-row">
                <span class="detail-label">Customer:</span>
                <span class="detail-value">{{ selectedTransaction.customer_name }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Pet:</span>
                <span class="detail-value">{{ selectedTransaction.pet_name }}</span>
              </div>
              <div class="detail-row">
  <span class="detail-label">Primary Services:</span>
  <span class="detail-value">{{ selectedTransaction.service_name }}</span>
</div>
              <div v-if="selectedTransaction.addon_services_list" class="detail-row">
                <span class="detail-label">Addon Services:</span>
                <span class="detail-value">{{ formatAddonServices(selectedTransaction.addon_services_list) }}</span>
              </div>

              <div class="detail-row">
                <span class="detail-label">Groomer:</span>
                <span class="detail-value">{{ selectedTransaction.groomer_name || 'N/A' }}</span>
              </div>
            </div>

            <div class="detail-section">
              <h3>Payment Details</h3>
              <div class="detail-row">
  <span class="detail-label">Base Services:</span>
  <span class="detail-value">{{ selectedTransaction.service_name }}</span>
</div>
              <div class="detail-row">
                <span class="detail-label">Base Amount:</span>
                <span class="detail-value">₱{{ formatMoney(selectedTransaction.base_amount) }}</span>
              </div>
              <div class="detail-row" v-if="selectedTransaction.matted_coat_fee > 0">
                <span class="detail-label">Matted Coat Fee:</span>
                <span class="detail-value">₱{{ formatMoney(selectedTransaction.matted_coat_fee) }}</span>
              </div>
              <div class="detail-row" v-if="selectedTransaction.addon_services_amount > 0">
                <span class="detail-label">Addon Services Total:</span>
                <span class="detail-value">₱{{ formatMoney(selectedTransaction.addon_services_amount) }}</span>
              </div>
              <div class="addon-services-detail" v-if="selectedTransaction.addon_services_list">
                <div class="detail-row addon-header">
                  <span class="detail-label">Addon Services:</span>
                  <span></span>
                </div>
                <div class="addon-items">
                  <div v-for="(addon, index) in parseAddonServices(selectedTransaction.addon_services_list)" :key="index"
                    class="addon-item">
                    <span class="addon-name">{{ addon.name }}</span>
                    <span class="addon-price">{{ addon.price }}</span>
                  </div>
                </div>
              </div>
              <div class="detail-row total">
                <span class="detail-label">Total Amount:</span>
                <span class="detail-value">₱{{ formatMoney(selectedTransaction.total_amount) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Payment Method:</span>
                <span class="detail-value">
                  <span class="payment-badge" :class="selectedTransaction.payment_method.toLowerCase()">
                    {{ selectedTransaction.payment_method }}
                  </span>
                </span>
              </div>
            </div>

          </div>

          <div class="detail-section" v-if="selectedTransaction.notes">
            <h3>Notes</h3>
            <p class="notes-text">{{ selectedTransaction.notes }}</p>
          </div>
        </div>
      </div>
    </div>
  </div> </div>
</template>
  
<script>
import axios from 'axios';
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Pagination from '@/components/Pagination.vue';
import Swal from 'sweetalert2';

export default {
  components: { OwnerSidebar, OwnerNavbar, Pagination },
  data() {
    return {
      transactions: [], // All transactions
      statistics: null,
      loading: true,
      showModal: false,
      selectedTransaction: null,
      searchTimeout: null,
      filters: {
        transaction_type: '',
        payment_method: '',
        transaction_status: '',
        start_date: '',
        end_date: '',
        search: ''
      },
      // Pagination state
      currentPage: 1,
      itemsPerPage: 10
    };
  },
  computed: {
    // Computed property for paginated transactions
    paginatedTransactions() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.transactions.slice(startIndex, endIndex);
    },
    totalTransactions() {
      return this.transactions.length;
    }
  },
  async created() {
    await this.fetchData();
  },
  methods: {
    async fetchData() {
      this.loading = true;
      await Promise.all([
        this.fetchTransactions(),
        this.fetchStatistics()
      ]);
      this.loading = false;
    },
    formatAddonServices(addonServicesList) {
  console.log('formatAddonServices input:', addonServicesList); // DEBUG LINE
  
  if (!addonServicesList || addonServicesList.trim() === '') {
    return '';
  }

  // Extract just the service names, removing prices
  return addonServicesList.split(', ').map(service => {
    // Remove price information in parentheses
    return service.replace(/\s*\([^)]*\)/g, '').trim();
  }).join(', ');
},
    async fetchTransactions() {
      try {
        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams();
        
        Object.keys(this.filters).forEach(key => {
          if (this.filters[key]) {
            params.append(key, this.filters[key]);
          }
        });
        
        const response = await axios.get(`http://localhost:3000/api/owner/transaction-history?${params}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.transactions = response.data.data;
        this.currentPage = 1; // Reset to first page when new data is loaded
      } catch (error) {
        console.error('Error fetching transactions:', error);
        if (error.response?.status === 401) {
          this.$router.push('/login');
        } else {
          Swal.fire('Error', 'Failed to fetch transactions', 'error');
        }
      }
    },

    async fetchStatistics() {
      try {
        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams();

        if (this.filters.start_date) params.append('start_date', this.filters.start_date);
        if (this.filters.end_date) params.append('end_date', this.filters.end_date);

        const response = await axios.get(`http://localhost:3000/api/owner/transaction-history/statistics?${params}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.statistics = response.data.data;
      } catch (error) {
        console.error('Error fetching statistics:', error);
      }
    },

   

    debounceSearch() {
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        this.fetchData();
      }, 500);
    },

   // Pagination handler
   handlePageChange(page) {
      this.currentPage = page;
      // Scroll to top of table for better UX
      const tableElement = document.querySelector('.table-container');
      if (tableElement) {
        tableElement.scrollIntoView({ behavior: 'smooth' });
      }
    },
    
    // Update applyFilters to reset to page 1
    applyFilters() {
      this.currentPage = 1;
      this.fetchData();
    },
    
    // Update clearFilters to reset pagination
    clearFilters() {
      this.filters = {
        transaction_type: '',
        payment_method: '',
        transaction_status: '',
        start_date: '',
        end_date: '',
        search: ''
      };
      this.currentPage = 1;
      this.fetchData();
    },

    refreshData() {
      this.fetchData();
    },

    viewTransaction(transaction) {
      this.selectedTransaction = transaction;
      this.showModal = true;
    },

    closeModal() {
      this.showModal = false;
      this.selectedTransaction = null;
    },
    getAddonServiceNames(addonServicesList) {
      if (!addonServicesList || addonServicesList.trim() === '') {
        return '';
      }

      return addonServicesList.split(', ').map(service => {
        // Extract just the service name, removing the price part in parentheses
        const match = service.match(/^(.+)\s+\((.+)\)$/);
        if (match) {
          return match[1].trim();
        }
        return service.trim();
      }).join(', ');
    },
    async updateStatus(transaction) {
      const { value: status } = await Swal.fire({
        title: 'Update Transaction Status',
        input: 'select',
        inputOptions: {
          'completed': 'Completed',
          'cancelled': 'Cancelled',
          'refunded': 'Refunded',
          'in_progress': 'In Progress'
        },
        inputValue: transaction.transaction_status,
        showCancelButton: true,
        confirmButtonText: 'Update',
        inputValidator: (value) => {
          if (!value) return 'Please select a status';
        }
      });

      if (status) {
        const { value: notes } = await Swal.fire({
          title: 'Add Notes (Optional)',
          input: 'textarea',
          inputPlaceholder: 'Enter any additional notes...',
          showCancelButton: true,
          confirmButtonText: 'Update Status'
        });

        try {
          const token = localStorage.getItem('authToken');
          await axios.patch(`http://localhost:3000/api/owner/transaction-history/${transaction.id}/status`, {
            status,
            notes
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });

          Swal.fire('Success', 'Transaction status updated successfully', 'success');
          this.fetchData();
        } catch (error) {
          console.error('Error updating status:', error);
          Swal.fire('Error', 'Failed to update transaction status', 'error');
        }
      }
    },
    parseAddonServices(addonServicesList) {
  console.log('parseAddonServices input:', addonServicesList); // DEBUG LINE
  
  if (!addonServicesList || addonServicesList.trim() === '') {
    return [];
  }

  const result = addonServicesList.split(', ').map(service => {
    const match = service.match(/^(.+)\s+\((.+)\)$/);
    if (match) {
      return {
        name: match[1].trim(),
        price: match[2].trim()
      };
    }
    return {
      name: service.trim(),
      price: 'N/A'
    };
  });
  
  console.log('parseAddonServices result:', result); // DEBUG LINE
  return result;
},

    getRefundStatusText(refundStatus) {
      switch (refundStatus) {
        case 'refunded':
          return 'REFUNDED';
        case 'not_refunded':
          return 'NOT REFUNDED';
        case 'refund_pending':
          return 'REFUND PENDING';
        default:
          return '';
      }
    },
    async exportReport() {
      try {
        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams();

        Object.keys(this.filters).forEach(key => {
          if (this.filters[key]) {
            params.append(key, this.filters[key]);
          }
        });

        const response = await axios.get(`http://localhost:3000/api/owner/transaction-history/export?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `transaction-report-${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();

        Swal.fire('Success', 'Report exported successfully', 'success');
      } catch (error) {
        console.error('Error exporting report:', error);
        Swal.fire('Error', 'Failed to export report', 'error');
      }
    },

    formatMoney(amount) {
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount || 0);
    },

    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  }
};
</script>
  
<style scoped>
.transaction-layout {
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

.transaction-header {
  margin-bottom: 2rem;
}

.transaction-header h1 {
  font-size: 1.6rem;
  color: var(--primary);
  margin: 0 0 0.5rem 0;
}

.subtitle {
  color: #718096;
  margin: 0;
}

/* Statistics Cards */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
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

.stat-card.revenue .stat-icon {
  background: #d1fae5;
  color: #047857;
}

.stat-card.transactions .stat-icon {
  background: #e0f0ff;
  color: #1e40af;
}

.stat-card.average .stat-icon {
  background: #fff4e6;
  color: #f97316;
}

.stat-card.completed .stat-icon {
  background: #EADDF0;
  color: #623669;
}

.stat-content h3 {
  margin: 0 0 0.25rem 0;
  font-size: 0.9rem;
  color: #6b7280;
}

.stat-value {
  margin: 0;
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary);
}

/* Filters */
.filters-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.filters-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}
.filter-group {
  display: flex;
  flex-direction: column;
  justify-content: flex-start; 
  height: 70px; 
}


.filter-group label {
  font-size: 0.9rem;
  font-weight: 500;
  color: #4a5568;

}

.filter-group select {
  background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
  -webkit-appearance: none;
  -moz-appearance: none;
}

.filter-group select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  outline: none;
}

.filter-group select,
.filter-group input {
  padding: 0.6rem 0.75rem; 
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.9rem;
  height: 40px; 
  line-height: 1.4;
  box-sizing: border-box;
}


.filters-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  justify-content: space-between;
}

.search-group {
  position: relative;
  flex: 1;
  max-width: 300px;
}

.search-input {
  width: 100%;
  padding: 0.5rem 0.75rem 0.5rem 2.5rem;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.9rem;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.clear-btn,
.export-btn,
.refresh-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.clear-btn {
  background: #f3f4f6;
  color: #6b7280;
}

.clear-btn:hover {
  background: #e5e7eb;
}

.export-btn {
  background: var(--primary);
  color: white;
}.pagination-wrapper {
  margin: 20px 0;
  padding: 0 1.5rem 1.5rem;
}

.export-btn:hover {
  background: #059669;
}

.refresh-btn {
  background: var(--primary);
  color: white;
  padding: 0.5rem;
}

.refresh-btn:hover {
  background: var(--primary-hover);
}

/* Table */
.table-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.table-header h2 {
  margin: 0;
  color: var(--primary);
  font-size: 1.2rem;
}

.table-container {
  overflow-x: auto;
  max-height: none; 
}

.transactions-table {
  width: 100%;
  border-collapse: collapse;
}

.transactions-table th,
.transactions-table td {
  padding: 1rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.transactions-table th {
  background: #f8fafc;
  font-weight: 600;
  color: var(--primary);
  font-size: 0.9rem;
  white-space: nowrap;
}

.transaction-row:hover {
  background: #f8fafc;
}

.date-cell .queue-info {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.type-badge,
.payment-badge,
.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.type-badge.appointment {
  background: #dbeafe;
  color: #1e40af;
}

.type-badge.walk_in {
  background: #fef3c7;
  color: #92400e;
}

.payment-badge.cash {
  background: #dcfce7;
  color: #166534;
}

.payment-badge.gcash {
  background: #e0f0ff;
  color: #1e40af;
}

.status-badge.completed {
  background: #dcfce7;
  color: #166534;
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.refunded {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.in_progress {
  background: #e0e7ff;
  color: #3730a3;
}

.customer-cell strong {
  color: var(--primary);
}

.pet-cell {
  color: var(--primary);
  font-size: 1rem;
  font-weight: 500;
}

.service-cell {
  color: var(--primary);
  font-size: 0.9rem;
  font-weight: 500;
}

.service-display {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.primary-service {
  color: var(--primary);
  font-weight: 600;
}

.addon-names {
  color: #6b7280;
  font-style: italic;
}

.addon-services {
  margin-top: 0.25rem;
}

.amount-cell {
  text-align: right;
  color: var(--primary);
}

.amount-breakdown {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.fee-breakdown {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.fee-breakdown small {
  display: block;
}

.actions-cell {
  text-align: center;
}

.action-btn {
  padding: 0.375rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin: 0 0.125rem;
  transition: all 0.3s ease;
}

.action-btn.view {
  background: #e0e7ff;
  color: #3730a3;
}

.action-btn.edit {
  background: #fef3c7;
  color: #92400e;
}

.action-btn:hover {
  transform: translateY(-1px);
}

/* Empty State */
.empty-state,
.loading-state {
  text-align: center;
  padding: 3rem;
}

.empty-icon {
  width: 120px;
  height: 120px;
  opacity: 0.7;
  margin-bottom: 1rem;
}

.empty-state h3,
.loading-state p {
  color: #6b7280;
  margin-bottom: 0.5rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
}

.modal-content {
  background: white;
  border-radius: 12px;
  max-width: 800px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h2 {
  margin: 0;
  color: var(--primary);
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: #6b7280;
  padding: 0.25rem;
}

.modal-body {
  padding: 1.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 1.5rem;
}

.detail-section h3 {
  color: var(--primary);
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  border-bottom: 2px solid var(--primary);
  padding-bottom: 0.5rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f1f5f9;
}

.detail-row.total {
  font-weight: bold;
  border-bottom: 2px solid #e2e8f0;
  margin-top: 0.5rem;
  padding-top: 1rem;
}

.detail-label {
  color: #6b7280;
  font-weight: 500;
}

.detail-value {
  color: var(--primary);
}

.notes-text {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 6px;
  color: #374151;
  margin: 0;
  line-height: 1.5;
}

.addon-services-detail {
  margin-top: 1rem;
  padding-top: 0.5rem;
  border-top: 1px solid #e5e7eb;
}

.addon-header {
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 0.5rem;
}

.addon-items {
  background: #f8fafc;
  border-radius: 6px;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
}

.addon-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e2e8f0;
}

.addon-item:last-child {
  border-bottom: none;
}

.addon-name {
  color: #4b5563;
  font-size: 0.9rem;
}

.addon-price {
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
}

.refund-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.refund-badge.refunded {
  background: #dcfce7;
  color: #166534;
}

.refund-badge.not_refunded {
  background: #fee2e2;
  color: #991b1b;
}

.refund-badge.refund_pending {
  background: #fef3c7;
  color: #92400e;
}

@media (max-width: 900px) {
  .content-wrapper {
    margin-left: 0;
    width: 100%;
  }
  
  .main-content {
    margin-left: 0;
    width: 100%;
    padding: 1rem;
    padding-top: 80px;
    box-sizing: border-box;
  }

  .filters-row {
    grid-template-columns: 1fr;
  }

  .filters-actions {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center; /* Change from 'stretch' to 'center' */
    justify-content: flex-start;
  }

  .search-group {
    flex: 1 1 100%;
    max-width: none;
  }

  .clear-btn,
  .export-btn {
    flex: 0 0 auto;
    width: auto; /* Explicit auto width */
  }
}

@media (max-width: 480px) {
  .main-content {
    padding: 1rem;
    padding-top: 4rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .modal-content {
    width: 95%;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}</style>