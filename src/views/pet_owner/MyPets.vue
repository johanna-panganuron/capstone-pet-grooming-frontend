<!-- src\views\pet_owner\MyPets.vue -->
<template>
  <div class="dashboard">
    <PetOwnerSidebar />
    <div class="main-area">
      <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

      <main class="content">
        <div class="top-actions-bar" v-if="pets.length > 0">
          <div class="pets-title">
            <h1>My Pets ({{ pets.length }})</h1>
          </div>

          <div class="action-controls">
            <div class="search-container">
              <input type="text" v-model="searchQuery" placeholder="Search pets..." class="search-input">
              <i class="fas fa-search search-icon"></i>
            </div>

            <div class="category-container">
              <select v-model="selectedPetType" class="category-select">
                <option value="">All Pet Types ({{ pets.length }})</option>
                <option v-for="type in petTypesWithCount" :key="type.name" :value="type.name">
                  {{ capitalizeFirst(type.name) }} ({{ type.count }})
                </option>
              </select>
            </div>

            <button class="add-pet-btn" @click="showModal = true">
              <i class="fas fa-plus-circle"></i> Add Pet
            </button>
          </div>
        </div>

        <div v-if="pets.length > 0">
          <div v-if="filteredPets.length > 0" class="pets-container">
            <div v-for="pet in paginatedPets" :key="pet.id" class="pet-card">
              <div class="pet-photo">
                <img :src="getPhotoUrl(pet.photo_url)" :alt="pet.name" @error="handleImageError" />
              </div>
              <div class="pet-header">
                <h3>{{ pet.name }}</h3>
              </div>
              <div class="pet-details">
                <div class="pet-detail">
                  <span class="detail-label">BREED:</span>
                  <span class="detail-value">{{ pet.breed || 'Not specified' }}</span>
                </div>
                <div class="pet-detail">
                  <span class="detail-label">AGE:</span>
                  <span class="detail-value">{{ getFormattedAge(pet) }}</span>
                </div>
                <div class="pet-detail">
                  <span class="detail-label">GENDER:</span>
                  <span class="detail-value">{{ capitalizeFirst(pet.gender) || 'Not specified' }}</span>
                </div>
                <div class="pet-detail">
                  <span class="detail-label">SIZE:</span>
                  <span class="detail-value">{{ pet.size || 'Not specified' }}</span>
                </div>
              </div>
              <div class="pet-actions">
               
                <button class="action-btn history-btn" @click="viewGroomingHistory(pet)">
                  <i class="fas fa-history"></i> History
                </button>
                <button class="action-btn edit-btn" @click="editPet(pet)">
                  <i class="fa-solid fa-pen-to-square"></i> Edit
                </button>
                <button class="action-btn delete-btn" @click="confirmDelete(pet)">
                  <i class="fas fa-trash-alt"></i> Delete
                </button>
                <!-- <button class="action-btn book-btn">
                  <i class="fa-solid fa-calendar-plus"></i> Book
                </button> -->
              </div>

            </div>
            <div class="pagination-wrapper">
              <Pagination :total-items="filteredPets.length" :items-per-page="itemsPerPage" :current-page="currentPage"
                @page-changed="handlePageChange" />
            </div>
          </div>

          <div v-else class="empty-search-state">
            <div class="empty-state-content">
              <img src="/search-empty.png" alt="No results" class="empty-icon" />
              <h2 class="title">No matching pets found</h2>
              <p class="subtitle">
                Try adjusting your search or filters, or add a new pet.
              </p>
              <div class="button-row">
                <button @click="searchQuery = ''; selectedPetType = '';" class="secondary-btn">
                  <i class="fas fa-times"></i> Clear Search
                </button>
                <button @click="showModal = true" class="primary-btn">
                  <i class="fas fa-plus"></i> Add New Pet
                </button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="empty-search-state">
  <div class="empty-state-content">
    <img src="/add-dog.png" alt="No Pets" class="empty-icon" />
    <h2 class="title">No Pets Added Yet!</h2>
    <p class="subtitle">
      Your pet deserves the best care! Add their details to get started.
    </p>
    <button @click="showModal = true" class="primary-btn">
      <i class="fas fa-plus"></i> Add Your First Pet
    </button>
  </div>
</div>
      </main>

      <AddPetModal :show="showModal" @close="showModal = false" @add-pet="handleAddPet" />
      <EditPetModal :show="showEditModal" :pet="selectedPet" @close="showEditModal = false"
        @pet-updated="handlePetUpdated" />
      <GroomingHistory :show="showGroomingHistory" :pet="selectedPetForHistory" @close="showGroomingHistory = false" />
    </div>
  </div>
</template>

<script>
import Swal from 'sweetalert2'
import axios from 'axios'
import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue'
import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue'
import AddPetModal from '@/components/pet_owner/AddPetModal.vue'
import EditPetModal from '@/components/pet_owner/EditPetModal.vue'
import GroomingHistory from '@/components/pet_owner/GroomingHistory.vue'
import Pagination from '@/components/Pagination.vue';

export default {
  name: 'MyPets',
  components: {
    PetOwnerSidebar,
    PetOwnerNavbar,
    AddPetModal,
    EditPetModal,
    GroomingHistory,
    Pagination
  },
  data() {
    return {
      user: null,
      showModal: false,
      showEditModal: false,
      showGroomingHistory: false,
      pets: [],
      currentPage: 1,
      itemsPerPage: 8,
      searchQuery: '',
      selectedPet: null,
      selectedPetForHistory: null,
      selectedPetType: ''
    }
  },
  computed: {
    petTypesWithCount() {
      if (!Array.isArray(this.pets)) {
        return [];
      }
      
      // Count pets by type
      const typeCounts = {};
      this.pets.forEach(pet => {
        if (pet.type) {
          typeCounts[pet.type] = (typeCounts[pet.type] || 0) + 1;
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
    
    paginatedPets() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredPets.slice(start, end);
    },
    
    filteredPets() {
      let filtered = this.pets;

      if (this.selectedPetType) {
        filtered = filtered.filter(pet => pet.type === this.selectedPetType);
      }

      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(pet =>
          pet.name.toLowerCase().includes(query) ||
          (pet.breed && pet.breed.toLowerCase().includes(query)) ||
          (pet.type && pet.type.toLowerCase().includes(query))
        );
      }
      return filtered;
    }
  },
  created() {
    this.checkAuthAndFetchPets()
  },
  methods: {
    capitalizeFirst(str) {
      if (!str) return '';
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },
    getFormattedAge(pet) {
      // If pet has a pre-calculated age field, use it as fallback
      if (!pet.birth_date && pet.age) {
        return pet.age;
      }
      
      // If no birth date, return 'Not specified'
      if (!pet.birth_date) {
        return 'Not specified';
      }

      try {
        const birthDate = new Date(pet.birth_date);
        const today = new Date();
        
        // Calculate the difference in time
        const diffTime = today - birthDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        // If less than 30 days, show days
        if (diffDays < 30) {
          if (diffDays === 0) {
            return 'Born today';
          } else if (diffDays === 1) {
            return '1 day old';
          } else {
            return `${diffDays} days old`;
          }
        }
        
        // If less than 365 days (1 year), show months
        if (diffDays < 365) {
          const months = Math.floor(diffDays / 30);
          if (months === 1) {
            return '1 month old';
          } else {
            return `${months} months old`;
          }
        }
        
        // If 1 year or older, show years
        const years = Math.floor(diffDays / 365);
        const remainingMonths = Math.floor((diffDays % 365) / 30);
        
        if (years === 1) {
          if (remainingMonths === 0) {
            return '1 year old';
          } else if (remainingMonths === 1) {
            return '1 year 1 month old';
          } else {
            return `1 year ${remainingMonths} months old`;
          }
        } else {
          if (remainingMonths === 0) {
            return `${years} years old`;
          } else if (remainingMonths === 1) {
            return `${years} years 1 month old`;
          } else {
            return `${years} years ${remainingMonths} months old`;
          }
        }
        
      } catch (error) {
        console.error('Error calculating age:', error);
        return pet.age || 'Not specified';
      }
    },

    async checkAuthAndFetchPets() {
      const userJson = localStorage.getItem('user')
      if (!userJson) {
        this.$router.push('/login')
        return
      }

      try {
        this.user = JSON.parse(userJson)
        await this.fetchPets()
      } catch (error) {
        console.error('Error:', error)
        this.showErrorToast('Session expired. Please login again.')
        this.$router.push('/login')
      }
    },

    handleUserUpdated(updatedUser) {
      this.user = updatedUser;
    },
    handlePageChange(page) {
      this.currentPage = page;
      // Optional: scroll to top when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    async refreshUser() {
      try {
        if (!this.user?.id) return

        const token = localStorage.getItem('authToken')
        const res = await axios.get(`http://localhost:3000/api/users/${this.user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        this.user = res.data
        localStorage.setItem('user', JSON.stringify(this.user))
      } catch (error) {
        console.error('Error refreshing user:', error)
      }
    },

    async fetchPets() {
      try {
        const token = localStorage.getItem('authToken')
        const response = await fetch('http://localhost:3000/api/pets', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (!response.ok) {
          if (response.status === 401) {
            this.showErrorToast('Session expired. Please login again.')
            this.$router.push('/login')
          }
          throw new Error('Failed to fetch pets')
        }

        this.pets = await response.json()
      } catch (error) {
        console.error('Error fetching pets:', error)
        this.showErrorToast('Error loading pets. Please try again.')
      }
    },

    async handleAddPet(newPet) {
      try {
        const completePet = {
          id: newPet.id,
          name: newPet.name,
          type: newPet.type,
          breed: newPet.breed,
          gender: newPet.gender,
          weight: newPet.weight,
          birth_date: newPet.birthDate,
          size: newPet.size,
          age: newPet.age,
          photo_url: newPet.photo_url
        }

        this.pets.unshift(completePet)
        this.showSuccessToast('Pet added successfully!')
        await this.fetchPets()
      } catch (error) {
        console.error('Error handling new pet:', error)
        this.showErrorToast('Failed to add pet. Please try again.')
      }
    },

    editPet(pet) {
      this.selectedPet = pet
      this.showEditModal = true
    },

    viewGroomingHistory(pet) {
      this.selectedPetForHistory = pet
      this.showGroomingHistory = true
    },

    handlePetUpdated(updatedPet) {
      const index = this.pets.findIndex(p => p.id === updatedPet.id)
      if (index !== -1) {
        this.pets.splice(index, 1, {
          ...this.pets[index],
          ...updatedPet,
          name: updatedPet.name,
          type: updatedPet.type,
          breed: updatedPet.breed,
          gender: updatedPet.gender,
          weight: updatedPet.weight,
          birth_date: updatedPet.birth_date || updatedPet.birthDate,
          size: updatedPet.size,
          age: updatedPet.age,
          photo_url: updatedPet.photo_url
        })
      }
      this.showSuccessToast('Pet updated successfully!')
      this.showEditModal = false
      this.fetchPets();
    },

    showSuccessToast(message) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        title: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.style.background = '#28a745';
          toast.style.color = '#fff';
        }
      });
    },

    showErrorToast(message) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });
    },

    confirmDelete(pet) {
      Swal.fire({
        title: 'Delete Pet Profile?',
        html: `
          <p>Are you sure you want to delete <strong>${pet.name}</strong>'s profile?</p>
          <p class="warning-text">⚠️ Warning: This cannot be undone!</p>
          <p class="grooming-warning">
            <i class="fa-solid fa-scissors"></i> Any upcoming grooming appointments for ${pet.name} will be cancelled.
          </p>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: 'var(--primary)',
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        focusCancel: true,
        customClass: {
          popup: 'delete-confirmation-dialog',
          htmlContainer: 'delete-confirmation-content'
        }
      }).then((result) => {
        if (result.isConfirmed) {
          this.deletePet(pet.id);
        }
      });
    },

    async deletePet(petId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`http://localhost:3000/api/pets/${petId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to delete pet');
        }

        this.pets = this.pets.filter(pet => pet.id !== petId);

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Pet deleted successfully',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#28a745',
          color: '#fff'
        });
        await this.fetchPets();
      } catch (error) {
        console.error('Error deleting pet:', error);
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Failed to delete pet',
          icon: 'error',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });
      }
    },

    getPhotoUrl(photoPath) {
      // If no photo path provided, use default image
      if (!photoPath) {
        return '/default-pet.png'
      }
      
      // If it's already a full URL, return as is
      if (photoPath.startsWith('http')) {
        return photoPath
      }
      
      // If it's a server upload path, prepend server URL
      if (photoPath.startsWith('/uploads/')) {
        return `http://localhost:3000${photoPath}`
      }
      
      // Otherwise return as is (could be a local path like /default-pet.png)
      return photoPath
    },

    handleImageError(event) {
      // If image fails to load, fallback to default pet image
      event.target.src = '/default-pet.png'
    }
  }
}
</script>

<style scoped>
/* Main Layout */
.dashboard {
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

.content {
  flex-grow: 1;
  padding: 24px;
  overflow-y: auto;
}

/* Top Actions Bar */
.top-actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 1.5rem;
}

.pets-title h1 {
  margin: 0;
  color: #623669;
  font-size: 1.6rem;
  white-space: nowrap;
}

.action-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Category Dropdown */
.category-container {
  width: 140px;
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
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

/* Search Container */
.search-container {
  position: relative;
  width: 250px;
  box-sizing: border-box;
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

.search-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
  pointer-events: none;
}

/* Add Pet Button */
.add-pet-btn {
  background-color: #623669;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0 18px;
  height: 45px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s ease;
  white-space: nowrap;
}

.add-pet-btn:hover {
  background-color: #502d56;
}

/* Pets Grid */
.pets-container {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.pet-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: left;
  border: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
}

.pet-photo {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 auto 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pet-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pet-header {
  text-align: center;
  margin-bottom: 1rem;
}

.pet-header h3 {
  color: #623669;
  font-size: 1.3rem;
  margin: 0;
  font-weight: 600;
}

.pet-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.pet-detail {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-label {
  font-size: 0.7rem;
  color: #777;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-value {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--primary);
}

.pet-actions {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.6rem;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.edit-btn {
  background-color: #f5f5f5;
  color: #555;
}

.edit-btn:hover {
  background-color: #e0e0e0;
}

.history-btn {
  background: var(--primary);
  color: #fff;
  transition: background 0.3s ease, color 0.3s ease;
}

.history-btn:hover {
  background: var(--primary-hover);
}

.book-btn {
  background-color: #623669;
  color: white;
}

.book-btn:hover {
  background-color: #502d56;
}

.delete-btn {
  background-color: #f8d7da;
  color: #721c24;
}

.delete-btn:hover {
  background-color: #f5c6cb;
}

/* Focus states */
.category-select:focus,
.search-input:focus {
  outline: none;
  border-color: #623669;
  box-shadow: 0 0 0 3px rgba(98, 54, 105, 0.1);
  z-index: 1;
}

/* Empty State Styles */
.empty-state {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 800px;
  padding: 3rem 2rem;
}

.empty-search-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-height: 75vh;
  padding: 2rem;
  width: 100%;
}

.empty-state-content {
  max-width: 450px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon {
  width: 160px;
  height: 160px;
  filter: grayscale(20%);
  margin-bottom: 0.3rem;
}

.title {
  color: #623669;
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
}

.subtitle {
  color: #555;
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
  max-width: 550px;
}

.button-row {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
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

.pagination-wrapper {
  width: 100%;
  grid-column: 1 / -1;
}

/* Delete Confirmation Dialog */
.delete-confirmation-dialog {
  border-radius: 12px;
  padding: 20px;
}

.delete-confirmation-content {
  text-align: center;
}

.warning-text {
  color: #dc3545;
  font-weight: bold;
  margin: 10px 0;
}

.grooming-warning {
  background-color: #fff3cd;
  padding: 10px;
  border-radius: 8px;
  color: #856404;
  margin-top: 15px;
}

.grooming-warning i {
  margin-right: 8px;
  color: #ffc107;
}

/* Responsive Adjustments - ONLY SIZE CHANGES */
@media (min-width: 768px) {
  .pets-container {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  }
}

@media (max-width: 1024px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
  
  .content {
    padding: 20px;
  }
}

@media (max-width: 900px) {
  .top-actions-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .pets-title {
    text-align: center;
    width: 100%;
  }

  .pets-title h1 {
    font-size: 1.4rem;
  }

  .action-controls {
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .search-container,
  .category-container,
  .add-pet-btn {
    width: 100%;
    margin: 0;
  }

  .search-input {
    width: 100%;
  }

  .category-select {
    width: 100%;
  }

  .add-pet-btn {
    /* width: 100%; */
    justify-content: center;
  }

  .button-row {
    flex-direction: column;
    gap: 0.75rem;
  }

  .primary-btn,
  .secondary-btn {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .content {
    padding: 16px;
  }

  .pets-title h1 {
    font-size: 1.3rem;
  }

  .empty-state,
  .empty-search-state {
    min-height: 50vh;
    padding: 1.5rem;
  }

  .empty-icon {
    width: 120px;
    height: 120px;
  }

  .title {
    font-size: 1.3rem;
  }

  .subtitle {
    font-size: 0.9rem;
  }

  .pet-card {
    padding: 1.2rem;
  }

  .pet-photo {
    width: 80px;
    height: 80px;
  }

  .pet-header h3 {
    font-size: 1.2rem;
  }

  .detail-value {
    font-size: 0.85rem;
  }

  .action-btn {
    font-size: 0.8rem;
    padding: 0.55rem 0.4rem;
    gap: 4px;
  }
}

@media (max-width: 600px) {
  .content {
    padding: 14px;
  }

  .pets-title h1 {
    font-size: 1.2rem;
  }

  .pet-card {
    padding: 1rem;
  }

  .pet-photo {
    width: 70px;
    height: 70px;
  }

  .pet-header h3 {
    font-size: 1.1rem;
  }

  .detail-label {
    font-size: 0.65rem;
  }

  .detail-value {
    font-size: 0.8rem;
  }

  .action-btn {
    font-size: 0.75rem;
    padding: 0.5rem 0.3rem;
    gap: 3px;
  }
}

@media (max-width: 480px) {
  .content {
    padding: 12px;
  }

  .pets-title h1 {
    font-size: 1.1rem;
  }

  .search-input,
  .category-select,
  .add-pet-btn {
    height: 40px;
    font-size: 0.85rem;
  }

  .pet-card {
    padding: 0.9rem;
  }

  .pet-photo {
    width: 60px;
    height: 60px;
  }

  .pet-header h3 {
    font-size: 1rem;
  }

  .detail-label {
    font-size: 0.6rem;
  }

  .detail-value {
    font-size: 0.75rem;
  }

  .action-btn {
    font-size: 0.7rem;
    padding: 0.45rem 0.2rem;
    gap: 2px;
  }

  .empty-icon {
    width: 100px;
    height: 100px;
  }

  .title {
    font-size: 1.2rem;
  }

  .subtitle {
    font-size: 0.85rem;
  }
}

@media (max-width: 375px) {
  .content {
    padding: 10px;
  }

  .pets-title h1 {
    font-size: 1rem;
  }

  .search-input,
  .category-select,
  .add-pet-btn {
    height: 38px;
    font-size: 0.8rem;
  }

  .pet-card {
    padding: 0.8rem;
  }

  .pet-photo {
    width: 55px;
    height: 55px;
  }

  .pet-header h3 {
    font-size: 0.95rem;
  }

  .detail-label {
    font-size: 0.55rem;
  }

  .detail-value {
    font-size: 0.7rem;
  }

  .action-btn {
    font-size: 0.65rem;
    padding: 0.4rem 0.15rem;
    gap: 1px;
  }

  .empty-icon {
    width: 90px;
    height: 90px;
  }

  .title {
    font-size: 1.1rem;
  }

  .subtitle {
    font-size: 0.8rem;
  }
}

@media (max-width: 320px) {
  .content {
    padding: 8px;
  }

  .pets-title h1 {
    font-size: 0.9rem;
  }

  .search-input,
  .category-select,
  .add-pet-btn {
    height: 36px;
    font-size: 0.75rem;
  }

  .pet-card {
    padding: 0.7rem;
  }

  .pet-photo {
    width: 50px;
    height: 50px;
  }

  .pet-header h3 {
    font-size: 0.9rem;
  }

  .detail-label {
    font-size: 0.5rem;
  }

  .detail-value {
    font-size: 0.65rem;
  }

  .action-btn {
    font-size: 0.6rem;
    padding: 0.35rem 0.1rem;
    gap: 0px;
  }

  .empty-icon {
    width: 80px;
    height: 80px;
  }

  .title {
    font-size: 1rem;
  }

  .subtitle {
    font-size: 0.75rem;
  }
}
</style>