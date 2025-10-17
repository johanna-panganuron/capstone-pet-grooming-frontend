<!-- src/views/staff/Customers.vue -->
<template>
    <div class="customer-layout">
        <StaffSidebar />
        
        <div class="content-wrapper">
            <StaffNavbar />
            

        <div class="main-content">
            <div class="customer-header">
                <h1>Customer Management</h1>
                <div class="header-actions">
                    <div class="search-container">
                        <i class="fas fa-search search-icon"></i>
                        <input v-model="searchQuery" type="text" placeholder="Search customers..." class="search-input"
                            @input="filterCustomers">
                    </div>
                    <div class="filter-add-row">
                        <div class="filter-container">
                            <select v-model="selectedCustomerType" @change="filterCustomers" class="filter-select">
                                <option value="">All Types</option>
                                <option value="Online">Online</option>
                                <option value="Walk In">Walk In</option>
                            </select>
                        </div>
                        <button @click="showAddModal = true" class="add-customer-btn">
                            <i class="fas fa-plus"></i> Add Customer
                        </button>
                    </div>
                </div>
            </div>

            <!-- Customer Statistics Cards -->
            <div class="stats-grid" v-if="customerStats">
                <div class="stat-card">
                    <div class="stat-icon total">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.total_customers }}</h3>
                        <p>Total Customers</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon online">
                        <i class="fas fa-globe"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.online_customers }}</h3>
                        <p>Online Customers</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon walkin">
                        <i class="fas fa-walking"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.walk_in_customers }}</h3>
                        <p>Walk-In Customers</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon new">
                        <i class="fas fa-user-plus"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.new_customers_this_month }}</h3>
                        <p>New This Month</p>
                    </div>
                </div>
            </div>

            <!-- Customer Table -->
            <div class="table-responsive" v-if="filteredCustomers.length > 0">
                <table class="customer-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Email</th>
                            <th>Contact</th>
                            <th>Type</th>
                            <th>Pets</th>
                           
                            <th>Joined</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="customer in paginatedCustomers" :key="customer.id">
                            <td>
                                <div class="customer-info">
                                    <img :src="getImageUrl(customer.profile_photo_url)" alt="Profile"
                                        class="profile-img">
                                    <span>{{ customer.name }}</span>
                                </div>
                            </td>
                            <td>{{ customer.email }}</td>
                            <td>{{ customer.contact_number }}</td>
                            <td>
                                <span class="customer-type" :class="customer.customer_type.toLowerCase().replace(' ', '-')">
                                    {{ customer.customer_type }}
                                </span>
                            </td>
                            <td>
                                <span class="pet-count">{{ customer.total_pets }}</span>
                            </td>
                           
                            <td>{{ formatDate(customer.created_at) }}</td>
                            <td>
                                <div class="action-buttons">
                                    <button @click="viewCustomerDetails(customer.id)" class="view-btn" title="View Details">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Pagination -->
          
<Pagination
    v-if="totalPages > 1"
    :total-items="totalCustomers"
    :items-per-page="limit"
    :current-page="currentPage"
    item-label="customers"
    @page-changed="changePage"
/>


            <!-- Empty State -->
            <div v-if="filteredCustomers.length === 0 && !loading" class="empty-state">
                <div class="empty-state-content">
                    <img src="/customer.png" alt="No Customers" class="empty-icon" />
                    <h2 class="title">No Customers Found</h2>
                    <p class="subtitle">
                        {{ searchQuery || selectedCustomerType ? 'No matching customers found with current filters' : 'Your customers will appear here once they register or visit your business' }}
                    </p>
                    <button @click="clearFilters" v-if="searchQuery || selectedCustomerType" class="primary-btn">
                        <i class="fas fa-times"></i> Clear Filters
                    </button>
                </div>
            </div>

            <!-- Loading State -->
            <div v-if="loading" class="loading-state">
                <div class="loading-spinner"></div>
                <p>Loading customers...</p>
            </div>
        </div>

        <!-- Modal Components -->
        <AddCustomerModal 
            :show="showAddModal" 
            @close="showAddModal = false"
            @customer-added="handleCustomerAdded" 
        />
        
        <CustomerDetailsModal 
            :show="showDetailsModal" 
            :customer-details="customerDetails"
            @close="closeDetailsModal"
            @edit-customer="handleEditCustomer"
        />
        
        <EditCustomerModal 
            :show="showEditModal" 
            :customer-data="selectedCustomer"
            @close="showEditModal = false"
            @customer-updated="handleCustomerUpdated"
        />
    </div> </div>
</template>

<script>
import axios from 'axios';
import StaffSidebar from '@/components/staff/StaffSidebar.vue';
import StaffNavbar from '@/components/staff/StaffNavbar.vue';
import AddCustomerModal from '@/components/staff/AddCustomerModal.vue';
import CustomerDetailsModal from '@/components/staff/CustomerDetailsModal.vue';
import EditCustomerModal from '@/components/staff/EditCustomerModal.vue';
import Pagination from '@/components/Pagination.vue';
import Swal from 'sweetalert2';

export default {
    components: { 
        StaffSidebar,        StaffNavbar,

        AddCustomerModal,
        CustomerDetailsModal,
        EditCustomerModal,Pagination
    },
    data() {
        return {
            customers: [],
            filteredCustomers: [],
            customerStats: null,
            customerDetails: null,
            selectedCustomer: null,
            searchQuery: '',
            selectedCustomerType: '',
            loading: false,
            showAddModal: false,
            showDetailsModal: false,
            showEditModal: false,
            // Pagination
            currentPage: 1,
            totalPages: 1,
            totalCustomers: 0,
            limit: 10
        };
    },
    computed: {
        paginatedCustomers() {
            return this.filteredCustomers;
        }
    },
    async created() {
        await this.fetchCustomerStats();
        await this.fetchCustomers();
    },
    methods: {
        // Get proper image URL
        getImageUrl(photoUrl) {
            if (!photoUrl) return '/default-profile.png';
            if (photoUrl.startsWith('http')) return photoUrl;
            return `http://localhost:3000${photoUrl}`;
        },

        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },

        async fetchCustomers() {
            this.loading = true;
            try {
                const token = localStorage.getItem('authToken');
                const params = new URLSearchParams({
                    page: this.currentPage,
                    limit: this.limit,
                    search: this.searchQuery,
                    customer_type: this.selectedCustomerType
                });

                const res = await axios.get(`http://localhost:3000/api/staff/customers?${params}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.customers = res.data.customers;
                this.filteredCustomers = res.data.customers;
                
                // Update pagination info
                this.currentPage = res.data.pagination.current_page;
                this.totalPages = res.data.pagination.total_pages;
                this.totalCustomers = res.data.pagination.total_customers;
                
            } catch (err) {
                console.error('Error fetching customers:', err);
                if (err.response?.status === 401) this.$router.push('/login');
                Swal.fire('Error', 'Failed to fetch customers', 'error');
            } finally {
                this.loading = false;
            }
        },

        async fetchCustomerStats() {
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get('http://localhost:3000/api/staff/customers/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                this.customerStats = res.data.stats;
            } catch (err) {
                console.error('Error fetching customer stats:', err);
            }
        },

        async filterCustomers() {
            // Reset to first page when filtering
            this.currentPage = 1;
            await this.fetchCustomers();
        },

        async changePage(page) {
            if (page >= 1 && page <= this.totalPages) {
                this.currentPage = page;
                await this.fetchCustomers();
            }
        },

        clearFilters() {
            this.searchQuery = '';
            this.selectedCustomerType = '';
            this.currentPage = 1;
            this.fetchCustomers();
        },

        async viewCustomerDetails(customerId) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get(`http://localhost:3000/api/staff/customers/${customerId}/details`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                this.customerDetails = res.data;
                this.showDetailsModal = true;
            } catch (err) {
                console.error('Error fetching customer details:', err);
                Swal.fire('Error', 'Failed to fetch customer details', 'error');
            }
        },

        closeDetailsModal() {
            this.showDetailsModal = false;
            this.customerDetails = null;
        },

        handleEditCustomer(customerData) {
            this.selectedCustomer = customerData;
            this.showDetailsModal = false;
            this.showEditModal = true;
        },

        async handleCustomerAdded() {
            await this.fetchCustomerStats();
            await this.fetchCustomers();
        },

        async handleCustomerUpdated() {
            this.showDetailsModal = false;
            await this.fetchCustomerStats();
            await this.fetchCustomers();
        }
    }
};
</script>

<style scoped>
.customer-layout {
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
    min-height: 100vh;
    width: 100%;
    box-sizing: border-box;
}

.customer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.customer-header h1 {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0;
}

.header-actions {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.filter-add-row {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.search-container {
    position: relative;
    flex: 1;
    max-width: 300px;
}

.search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #718096;
}

.search-input {
    width: 100%;
    padding: 0.6rem 1.2rem 0.6rem 2.5rem;
    border: 1px solid #cbd5e0;
    border-radius: 8px;
    font-size: 0.9rem;
    transition: all 0.3s ease;
}

.search-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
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
  min-width: 150px;
  box-sizing: border-box;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.filter-select:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.add-customer-btn {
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
    height: 43px;
    font-size: 0.9rem;
    white-space: nowrap;
}

.add-customer-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(107, 70, 193, 0.3);
}

/* Stats Grid */
.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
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
    transition: all 0.3s ease;
}

.stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
    width: 50px;
    height: 50px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;

}
.stat-icon.total {  background: #f3e5f5;
  color: var(--primary); }
    .stat-icon.online { background: #e8f5e8;
  color: #2e7d32; }
    .stat-icon.walkin {  background: #fff3e0;
  color: #f57c00; }
    .stat-icon.new {  background: #e3f2fd;
  color: #1976d2; }
.stat-content h3 {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--primary);
    margin: 0;
}

.stat-content p {
    font-size: 0.9rem;
    color: #718096;
    margin: 0;
}

/* Table Styles */
.table-responsive {
    overflow-x: auto;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    margin-bottom: 2rem;
}

.customer-table {
    width: 100%;
    border-collapse: collapse;
}

.customer-table th,
.customer-table td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
}

.customer-table th {
    font-weight: 600;
    color: var(--primary);
    background: #f7fafc;
}

.customer-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.profile-img {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
}

.customer-type {
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-size: 0.8rem;
    font-weight: 500;
}

.customer-type.online {
    background: #c6f6d5;
    color: #276749;
}

.customer-type.walk-in {
    background: #feebc8;
    color: #b7791f;
}

.pet-count, .visit-count {
    font-weight: 600;
    color: var(--primary);
}

.action-buttons {
    display: flex;
    gap: 0.5rem;
}

.view-btn {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    border: none;
    background: #e2e8f0;
    color: #2d3748;
}

.view-btn:hover {
    background: #cbd5e0;
    transform: translateY(-1px);
}

/* Pagination */
.pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    border-radius: 12px;
}

.pagination-info {
    color: #718096;
    font-size: 0.9rem;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.pagination-btn {
    width: 36px;
    height: 36px;
    border: 1px solid #cbd5e0;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    background: white;
}

.pagination-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.pagination-btn:hover:not(:disabled) {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
}

.page-numbers {
    display: flex;
    gap: 0.25rem;
}

.page-btn {
    width: 36px;
    height: 36px;
    border: 1px solid #cbd5e0;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 0.9rem;
    background: white;
}

.page-btn.active {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
}

.page-btn:not(.active):hover {
    background: #f7fafc;
}

/* Empty State */
.empty-state {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
    padding: 3rem 2rem;
}

.empty-state-content {
    text-align: center;
    max-width: 450px;
}

.empty-icon {
    width: 180px;
    height: 180px;
    filter: grayscale(20%);
}

.empty-state-content .title {
    font-size: 1.5rem;
    color: var(--primary);
    margin-bottom: 0.5rem;
    font-weight: 600;
}

.empty-state-content .subtitle {
    color: #636e72;
    margin-bottom: 2rem;
    line-height: 1.5;
}

.primary-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}

.primary-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
}

/* Loading State */
.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 400px;
    color: #718096;
}

.loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid #e2e8f0;
    border-top: 3px solid var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

/* Mobile Responsive Styles */
@media (max-width: 900px) {
    .content-wrapper {
        margin-left: 0;
        width: 100%;
    }
    
    .main-content {
        padding: 1rem;
        padding-top: 90px;
    }

    .customer-header {
        flex-direction: column;
        gap: 1rem;
    }

    .header-actions {
        width: 100%;
        display: grid;
        grid-template-columns: 1fr auto auto;
        gap: 0.75rem;
        align-items: center;
    }

    .search-container {
        grid-column: 1;
        max-width: none;
    }

    .filter-container {
        grid-column: 2;
        min-width: 110px;
    }

    .add-customer-btn {
        grid-column: 3;
        padding: 0.6rem 0.8rem;
        font-size: 0.8rem;
        white-space: nowrap;
    }

    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 600px) {
    .main-content {
        padding: 1rem;
        padding-top: 4rem;
    }

    .header-actions {
        display: grid;
        grid-template-columns: 1fr;
        grid-template-rows: auto auto;
        gap: 0.75rem;
    }

    .search-container {
        grid-column: 1;
        grid-row: 1;
    }

    .filter-add-row {
        grid-column: 1;
        grid-row: 2;
        display: flex;
        gap: 0.75rem;
    }

    .filter-container {
        flex: 1;
        min-width: 0;
    }

    .add-customer-btn {
        flex-shrink: 0;
        white-space: nowrap;
    }

    .stats-grid {
        grid-template-columns: 1fr;
    }

    .customer-table th,
    .customer-table td {
        padding: 0.75rem 0.5rem;
        font-size: 0.9rem;
    }

    .profile-img {
        width: 32px;
        height: 32px;
    }

    .pagination-container {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
    }
}

@media (max-width: 480px) {
    .search-input, .filter-select {
        font-size: 16px;
    }
    
    .customer-table {
        font-size: 0.8rem;
    }

    .filter-add-row {
        gap: 0.5rem;
    }

    .add-customer-btn {
        padding: 0.6rem 0.7rem;
        font-size: 0.75rem;
    }

    .filter-select {
        font-size: 0.85rem;
        padding: 0.6rem 0.5rem;
    }
}
</style>