<!-- src/views/owner/PetRecords.vue -->
<template>
  <div class="pet-records-layout">
    <OwnerSidebar />

<div class="content-wrapper">
    <OwnerNavbar />
    
    <div class="main-content">
      <div class="records-header">
        <h1>Pet Records</h1>
        <div class="header-controls">
          <!-- Desktop: All controls in a row -->
          <div class="search-container desktop-only">
            <i class="fas fa-search search-icon-left"></i>
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Search pets or pet owner..." 
              class="search-input"
            >
          </div>
          <div class="category-container desktop-only">
            <select v-model="selectedPetType" class="category-select">
  <option value="">All Pet Types ({{ petRecords.length }})</option>
  <option v-for="type in petTypesWithCount" :key="type.name" :value="type.name">
    {{ capitalizeFirst(type.name) }} ({{ type.count }})
  </option>
</select>
            <button @click="openAddPetModal" class="add-pet-btn">
              <i class="fas fa-plus"></i> Add Pet
            </button>
          </div>

          <!-- Mobile: Search and Pet Type side by side -->
          <div class="search-category-row mobile-only">
            <div class="search-container">
              <i class="fas fa-search search-icon-left"></i>
              <input 
                type="text" 
                v-model="searchQuery" 
                placeholder="Search pets..." 
                class="search-input"
              >
            </div>
            <div class="category-container">
              <select v-model="selectedPetType" class="category-select">
  <option value="">All Pet Types ({{ petRecords.length }})</option>
  <option v-for="type in petTypesWithCount" :key="type.name" :value="type.name">
    {{ capitalizeFirst(type.name) }} ({{ type.count }})
  </option>
</select>
              <button @click="openAddPetModal" class="add-pet-btn">
                <i class="fas fa-plus"></i> Add Pet
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="records-grid" v-if="filteredRecords && filteredRecords.length > 0">
        <div v-for="record in paginatedRecords" :key="record.pet_id" class="pet-card">
          <div class="card-header">
            <div class="pet-avatar">
              <img :src="getPetImage(record.pet_photo_url)" :alt="record.pet_name">
            </div>
            <div class="pet-basic-info">
              <h3 class="pet-name">{{ record.pet_name }}</h3>
              <p class="pet-breed">{{ record.breed }}</p>
            </div>
          </div>
          
          <div class="pet-details">
            <div class="detail-row">
              <span class="label">Owner:</span>
              <span class="value">{{ record.owner?.name || 'N/A' }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Size:</span>
              <span class="value">{{ formatSize(record.size) }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Birthday:</span>
              <span class="value">{{ formatDate(record.birth_date) }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Age:</span>
              <span class="value">{{ calculateAge(record.birth_date) }} old</span>
            </div>
            <div class="detail-row" v-if="record.last_visit">
  <span class="label">Last Groomed:</span>
  <span class="value1">{{ formatLastGroomed(record.last_visit) }}</span>
</div>
<div class="detail-row" v-else>
  <span class="label">Last Groomed:</span>
  <span class="value1">hasn't been groomed yet.</span>
</div>
          </div>
          
          <div class="card-actions">
            <button @click="viewDetails(record)" class="view-btn">
              <i class="fas fa-eye"></i> View Details
            </button>
            <button @click="viewHistory(record)" class="history-btn">
              <i class="fas fa-history"></i> History
            </button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="pagination-wrapper" v-if="filteredRecords && filteredRecords.length > itemsPerPage">
        <Pagination 
          :total-items="filteredRecords.length"
          :items-per-page="itemsPerPage"
          :current-page="currentPage"
          itemLabel="pet records"
          @page-changed="handlePageChange"
        />
      </div>

      <!-- Show when search returns no results OR when no data exists -->
      <div v-if="!loading && (!filteredRecords || filteredRecords.length === 0)" class="empty-search-state">
        <div class="empty-state-content">
          <img src="/search-empty.png" alt="No results" class="empty-icon" />
          <h2 class="title">
            {{ (searchQuery || selectedPetType) ? 'No matching pet records found' : 'No pet records found' }}
          </h2>
          <p class="subtitle">
            {{ (searchQuery || selectedPetType) ? 'Try adjusting your search criteria.' : 'No pets have been registered yet.' }}
          </p>
          <button v-if="searchQuery || selectedPetType" @click="clearSearch" class="primary-btn">
            Clear Search
          </button>
          <button v-else @click="fetchPetRecords" class="primary-btn">
            Refresh
          </button>
        </div>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Loading pet records...</p>
      </div>

      <!-- Add Pet Modal -->
      <AddPetModal 
        :show="showAddPetModal" 
        @close="closeAddPetModal"
        @success="handleAddPetSuccess"
        @error="handleAddPetError"
      />

      <!-- View Pet Details Modal -->
      <ViewPetDetailsModal 
        :show="showDetailsModal"
        :selected-pet="selectedPet"
        @close="closeDetailsModal"
        @edit-pet="openEditModal"
        @view-history="viewHistoryFromModal"
        @pet-deleted="handlePetDeleted"
      />

      <!-- Pet Grooming History Modal -->
      <PetGroomingHistory 
       :show="showHistoryModal"
       :selected-pet="selectedPet"
        @close="closeHistoryModal"
       @error="handleHistoryError"
      />

      <!-- Edit Pet Modal -->
      <EditPetModal 
        :show="showEditModal"
        :pet-data="selectedPet"
        @close="closeEditModal"
        @success="handleEditPetSuccess"
        @error="handleEditPetError"
      />
    </div>
  </div></div>
</template>

<script>
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Pagination from '@/components/Pagination.vue';
import AddPetModal from '@/components/owner/AddPetModal.vue';
import ViewPetDetailsModal from '@/components/owner/ViewPetDetailsModal.vue';
import PetGroomingHistory from '@/components/owner/PetGroomingHistory.vue';
import EditPetModal from '@/components/owner/EditPetModal.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  components: { 
    OwnerSidebar, 
    Pagination, OwnerNavbar,
    AddPetModal, 
    ViewPetDetailsModal, PetGroomingHistory,
    EditPetModal 
  },
  data() {
    return {
      petRecords: [],
      searchQuery: '',
      selectedPetType: '',
      currentPage: 1,
      itemsPerPage: 8,
      loading: false,
      showDetailsModal: false,
      showEditModal: false,
      selectedPet: null,
      showAddPetModal: false,
      showHistoryModal: false
    };
  },
  computed: {
    petTypesWithCount() {
      if (!Array.isArray(this.petRecords)) {
        return [];
      }
      
      // Count pets by type
      const typeCounts = {};
      this.petRecords.forEach(record => {
        if (record.species) {
          typeCounts[record.species] = (typeCounts[record.species] || 0) + 1;
        }
      });
      
      // Convert to array of objects with name and count
      return Object.keys(typeCounts)
        .sort()
        .map(type => ({
          name: type,
          count: typeCounts[type]
        }));
    },
    
    uniquePetTypes() {
      if (!Array.isArray(this.petRecords)) {
        return [];
      }
      const types = new Set(this.petRecords.map(record => record.species).filter(Boolean));
      return Array.from(types).sort();
    },
    
    filteredRecords() {
      if (!Array.isArray(this.petRecords)) {
        return [];
      }
      
      let filtered = this.petRecords;
      
      if (this.searchQuery) {
        filtered = filtered.filter(record =>
          record.pet_name?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          record.owner?.name?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          record.breed?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          record.species?.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }
      
      if (this.selectedPetType) {
        filtered = filtered.filter(record => 
          record.species === this.selectedPetType
        );
      }
      
      return filtered;
    },
    
    paginatedRecords() {
      if (!this.filteredRecords || !Array.isArray(this.filteredRecords)) {
        return [];
      }
      
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredRecords.slice(start, end);
    }
  },
  async created() {
    await this.fetchPetRecords();
  },
  methods: {
    formatLastGroomed(lastGroomedDate) {
      if (!lastGroomedDate) {
        return 'Never groomed';
      }
      
      try {
        const groomedDate = new Date(lastGroomedDate);
        const today = new Date();
        const diffTime = today - groomedDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        // Format the date
        const formattedDate = groomedDate.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        
        if (diffDays === 0) {
          return `Today (${formattedDate})`;
        } else if (diffDays === 1) {
          return `Yesterday (${formattedDate})`;
        } else if (diffDays <= 7) {
          return `${diffDays} days ago (${formattedDate})`;
        } else if (diffDays <= 30) {
          const weeks = Math.floor(diffDays / 7);
          return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago (${formattedDate})`;
        } else if (diffDays <= 365) {
          const months = Math.floor(diffDays / 30);
          return `${months} ${months === 1 ? 'month' : 'months'} ago (${formattedDate})`;
        } else {
          const years = Math.floor(diffDays / 365);
          return `${years} ${years === 1 ? 'year' : 'years'} ago (${formattedDate})`;
        }
        
      } catch (error) {
        console.error('Error formatting last groomed date:', error);
        return 'Invalid date';
      }
    },
    capitalizeFirst(str) {
      if (!str) return '';
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },
    
    handlePageChange(page) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    
    getPetImage(imagePath) {
      if (!imagePath) return '/default-pet.png';
      return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
    },

    // Add Pet Modal Methods
    openAddPetModal() {
      console.log('Add Pet button clicked');
      this.showAddPetModal = true;
    },

    closeAddPetModal() {
      this.showAddPetModal = false;
    },

    handleAddPetSuccess(data) {
      this.closeAddPetModal();
      // Refresh the pet records
      this.fetchPetRecords();
      // Swal.fire({
      //   icon: 'success',
      //   title: 'Success!',
      //   text: data.message || 'Pet has been added successfully.',
      // });
    },

    handlePetDeleted(data) {
      console.log('Pet deleted:', data);
      
      // Remove the deleted pet from the local array immediately
      if (data.deletedPet && data.deletedPet.pet_id) {
        this.petRecords = this.petRecords.filter(pet => pet.pet_id !== data.deletedPet.pet_id);
        
        // Adjust pagination if needed
        const totalPages = Math.ceil(this.filteredRecords.length / this.itemsPerPage);
        if (this.currentPage > totalPages && totalPages > 0) {
          this.currentPage = totalPages;
        } else if (this.filteredRecords.length === 0) {
          this.currentPage = 1;
        }
      }
      
      // Close the modal
      this.closeDetailsModal();
      
      // Optional: Also refresh from server to ensure data consistency
      // You can uncomment this if you want to double-check with the server
      // this.fetchPetRecords();
    },

    handleAddPetError(error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to add pet. Please try again.',
      });
    },

    // View Details Modal Methods
    viewDetails(record) {
      this.selectedPet = record;
      this.showDetailsModal = true;
    },
    
    closeDetailsModal() {
      this.showDetailsModal = false;
      this.selectedPet = null;
    },

    // Edit Pet Modal Methods
    openEditModal(pet) {
      this.closeDetailsModal(); // Close view modal first
      this.selectedPet = pet;
      this.showEditModal = true;
    },

    closeEditModal() {
      this.showEditModal = false;
      // Don't clear selectedPet here in case we want to reopen view modal
    },

    handleEditPetSuccess(data) {
      this.closeEditModal();
      // Refresh the pet records
      this.fetchPetRecords();
      // Swal.fire({
      //   icon: 'success',
      //   title: 'Success!',
      //   text: data.message || 'Pet has been updated successfully.',
      // });
    },

    handleEditPetError(error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to update pet. Please try again.',
      });
    },

    // History Methods
    viewHistory(record) {
  this.selectedPet = record;
  this.showHistoryModal = true;
},
closeHistoryModal() {
  this.showHistoryModal = false;
  this.selectedPet = null;
},
viewHistoryFromModal(pet) {
  this.closeDetailsModal(); // Close modal first
  this.selectedPet = pet;
  this.showHistoryModal = true;
},
    
async fetchPetRecords() {
    try {
      this.loading = true;
      const token = localStorage.getItem('authToken');
      
      console.log('Fetching pet records...');
      
      const res = await axios.get('http://localhost:3000/api/owner/pet-records', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('API Response:', res.data);
      
      let records = [];
      if (res.data && Array.isArray(res.data)) {
        records = res.data;
      } else if (res.data.data && Array.isArray(res.data.data)) {
        records = res.data.data;
      } else if (res.data.records && Array.isArray(res.data.records)) {
        records = res.data.records;
      } else if (res.data.pets && Array.isArray(res.data.pets)) {
        records = res.data.pets;
      }
      
      console.log('Processed records:', records);
      
      // DEBUG: Log the first record to see the structure
      if (records.length > 0) {
        console.log('First record structure:', records[0]);
        console.log('First record last_visit:', records[0].last_visit);
      }
      
      this.petRecords = records;
      this.currentPage = 1;
      
      if (records.length === 0) {
        console.log('No pet records found in API response');
      } else {
        console.log(`Loaded ${records.length} pet records`);
      }
      
    } catch (error) {
      console.error("Fetch error:", error);
      console.error("Error response:", error.response?.data);
      
      this.petRecords = [];
      
      if (error.response?.status === 401) {
        this.$router.push('/login');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: `Failed to load pet records: ${error.response?.data?.message || error.message}`,
        });
      }
    } finally {
      this.loading = false;
    }
  },

    formatSize(size) {
      if (!size) return 'Unknown';
      
      const sizeMap = {
        'XS': 'X-Small',
        'SMALL': 'Small', 
        'MEDIUM': 'Medium',
        'LARGE': 'Large',
        'XL': 'X-Large',
        'XXL': 'XX-Large'
      };
      return sizeMap[size] || size;
    },
    
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } catch (error) {
        return 'Invalid Date';
      }
    },
    handleHistoryError(error) {
  Swal.fire({
    icon: 'error',
    title: 'Error',
    text: error.message || 'Failed to load grooming history. Please try again.',
  });
},
   // In the methods section, update calculateAge method
calculateAge(birthday) {
  if (!birthday) return 'Unknown';
  try {
    const birthDate = new Date(birthday);
    const today = new Date();

    const diffTime = today - birthDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return '0 days';

    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years >= 1) {
      if (months === 0) {
        return `${years} ${years === 1 ? 'year' : 'years'}`;
      } else {
        return `${years} ${years === 1 ? 'year' : 'years'}, ${months} ${months === 1 ? 'month' : 'months'}`;
      }
    } else if (months >= 1) {
      if (days === 0) {
        return `${months} ${months === 1 ? 'month' : 'months'}`;
      } else {
        return `${months} ${months === 1 ? 'month' : 'months'}, ${days} ${days === 1 ? 'day' : 'days'}`;
      }
    } else {
      return `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;
    }

  } catch (error) {
    return 'Unknown';
  }
},
    
    clearSearch() {
      this.searchQuery = '';
      this.selectedPetType = '';
      this.currentPage = 1;
    }
  }
};
</script>

<style scoped>
.pet-records-layout {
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

.records-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.records-header h1 {
  font-size: 1.6rem;
  color: var(--primary);
  margin: 0;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-container {
  position: relative;
}

.search-input {
  padding: 0.6rem 1rem 0.6rem 2.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.9rem;
  width: 250px;
  height: 45px;
  box-sizing: border-box;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.search-input:hover {
  border-color: var(--primary);
}

.search-icon-left {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  pointer-events: none;
}

.category-container {
  position: relative;
  display: flex;
  gap: 0.5rem;
}

.category-select {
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

.category-select:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.category-select:hover {
  border-color: var(--primary-hover);
}

.add-pet-btn {
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 8px;
  background: var(--primary);
  color: white;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.add-pet-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.records-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
  flex: 1;
  align-content: start;
}

.pet-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  height: fit-content;
  position: relative;
}

.pet-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.card-header {
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border-bottom: 1px solid #f0f0f0;
}

.pet-avatar {
  position: relative;
  flex-shrink: 0;
}

.pet-avatar img {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

.pet-basic-info {
  flex: 1;
}

.pet-name {
  margin: 0 0 0.25rem 0;
  color: var(--primary);
  font-size: 1.2rem;
  font-weight: 600;
}

.pet-breed {
  margin: 0;
  color: #636e72;
  font-size: 0.9rem;
}

.pet-details {
  padding: 1rem 1.5rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  align-items: center;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 0.85rem;
  color: #64748b;
  font-weight: 500;
}

.value {
  font-size: 0.9rem;
  color: var(--primary);
  font-weight: 500;
}
.value1 {
  font-size: 0.9rem;
  color: green;
  font-weight: 500;
  font-style: italic;
}
.no-visit {
  color: #e74c3c;
  font-style: italic;
}

.card-actions {
  padding: 1rem 1.5rem;
  display: flex;
  gap: 0.75rem;
  border-top: 1px solid #f0f0f0;
}

.view-btn, .history-btn {
  flex: 1;
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}

.view-btn {
  background: var(--primary);
  color: white;
}

.view-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.history-btn {
  background: #f8f9fa;
  color: #495057;
  border: 1px solid #dee2e6;
}

.history-btn:hover {
  background: #e9ecef;
  transform: translateY(-1px);
}

/* Empty State & Loading */
.empty-search-state, .loading-state {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 500px;
  padding: 3rem 2rem;
}

.empty-state-content, .loading-state {
  text-align: center;
  max-width: 450px;
}

.empty-icon {
  width: 140px;
  height: 140px;
  margin: 0 auto 2rem;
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
  transition: background-color 0.3s ease;
}

.primary-btn:hover {
  background: var(--primary-hover);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.desktop-only {
  display: flex;
}

.mobile-only {
  display: none;
}

.pagination-wrapper {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  padding-top: 1rem;
}

@media (max-width: 900px) {
  .desktop-only {
    display: none !important;
  }

  .mobile-only {
    display: block !important;
  }

  .content-wrapper {
    margin-left: 0;
    width: 100%;
  }

  .main-content {
    margin-left: 0;
    width: 100%;
    padding: 1.5rem;
    padding-top: 90px;
    box-sizing: border-box;
  }
  
  .records-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }

  .records-header h1 {
    text-align: center;
    width: 100%;
  }

  .header-controls {
    width: 100%;
  }

  .search-category-row {
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto auto;
  gap: 0.75rem; /* Back to 0.75rem */
  width: 100%;
}

  .search-category-row .search-container {
  width: 100%;
  grid-row: 1;
  margin-bottom: 0.75rem; /* Add this line */
}

  .search-category-row .category-container {
    width: 100%;
    grid-row: 2;
    display: flex;
    gap: 0.75rem;
  }

  .search-input {
    width: 100%;
  }

  .category-select {
    flex: 1;
    min-width: 0;
  }

  .add-pet-btn {
    flex: 1;
    justify-content: center;
    min-width: 0;
  }
  
  .records-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .pet-card {
    margin: 0 auto;
    max-width: 400px;
    width: 100%;
  }

  .card-actions {
    flex-direction: row;
  }
}

@media (max-width: 480px) {
  .main-content {
    padding: 1rem;
    padding-top: 4rem;
  }
  
  .records-header h1 {
    font-size: 1.4rem;
  }
  
  .records-grid {
    gap: 1rem;
  }

  .card-header {
    padding: 1rem;
  }

  .pet-details {
    padding: 0.75rem 1rem;
  }

  .card-actions {
    padding: 0.75rem 1rem;
    flex-direction: row;
  }

  .view-btn, .history-btn {
    flex: 1;
  }
}
</style>