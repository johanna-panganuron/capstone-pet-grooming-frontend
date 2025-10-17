<!-- src/components/owner/ViewPetDetailsModal.vue -->
<template>
    <div v-if="show && selectedPet" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Pet Details</h2>
          <button @click="closeModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="pet-profile-section">
            <div class="pet-photo-container">
              <img :src="getPetImage(selectedPet.pet_photo_url)" :alt="selectedPet.pet_name" class="pet-photo">
            </div>
            <div class="pet-main-info">
              <h3 class="pet-modal-name">{{ selectedPet.pet_name }}</h3>
              <p class="pet-modal-breed">{{ selectedPet.breed }}</p>
              <span class="pet-species-badge">{{ capitalizeFirst(selectedPet.species) }}</span>
            </div>
          </div>
  
          <div class="details-grid">
            <div class="detail-group">
              <h4>Basic Information</h4>
              <div class="detail-item">
                <span class="detail-label">Pet ID:</span>
                <span class="detail-value">#{{ selectedPet.pet_id }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Gender:</span>
                <span class="detail-value">{{ capitalizeFirst(selectedPet.gender) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Birth Date:</span>
                <span class="detail-value">{{ formatDate(selectedPet.birth_date) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Age:</span>
                <span class="detail-value">{{ calculateAge(selectedPet.birth_date) }}</span>
              </div>
            </div>
  
            <div class="detail-group">
              <h4>Physical Information</h4>
              <div class="detail-item">
                <span class="detail-label">Weight:</span>
                <span class="detail-value">{{ selectedPet.weight || 'N/A' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Size:</span>
                <span class="detail-value">{{ formatSize(selectedPet.size) }}</span>
              </div>
            </div>
  
            <div class="detail-group">
              <h4>Owner Information</h4>
              <div class="detail-item">
                <span class="detail-label">Owner Name:</span>
                <span class="detail-value">{{ selectedPet.owner?.name || 'N/A' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Email:</span>
                <span class="detail-value">{{ selectedPet.owner?.email || 'N/A' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Contact:</span>
                <span class="detail-value">{{ selectedPet.owner?.contact_number || 'N/A' }}</span>
              </div>
            </div>
  
            <div class="detail-group">
              <h4>Registration Information</h4>
              <div class="detail-item">
                <span class="detail-label">Registered Date:</span>
                <span class="detail-value">{{ formatDate(selectedPet.pet_registered_date) }}</span>
              </div>
              <div class="detail-item" v-if="selectedPet.last_visit">
                <span class="detail-label">Last Visit:</span>
                <span class="detail-value">{{ formatDate(selectedPet.last_visit) }}</span>
              </div>
              <div class="detail-item" v-else>
                <span class="detail-label">Last Visit:</span>
                <span class="detail-value no-visit">No visit yet</span>
              </div>
            </div>
          </div>
        </div>
  
        <div class="modal-footer">
          <button @click="openEditModal" class="edit-btn">
            <i class="fas fa-edit"></i> Edit Details
          </button>
          <button @click="viewHistory" class="history-modal-btn">
            <i class="fas fa-history"></i> View History
          </button>
          <!-- <button @click="confirmDelete" class="delete-btn" :disabled="deleting">
            <i v-if="deleting" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-trash"></i>
            {{ deleting ? 'Deleting...' : 'Delete Pet' }}
          </button> -->
          <button @click="closeModal" class="close-modal-btn">
            Close
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import Swal from 'sweetalert2';
  import axios from 'axios';

  export default {
    name: 'ViewPetDetailsModal',
    props: {
      show: {
        type: Boolean,
        default: false
      },
      selectedPet: {
        type: Object,
        default: null
      }
    },
    emits: ['close', 'edit-pet', 'view-history', 'pet-deleted'],
    data() {
      return {
        deleting: false
      };
    },
    watch: {
      show(newVal) {
        if (newVal) {
          document.body.style.overflow = 'hidden';
        } else {
          document.body.style.overflow = 'auto';
        }
      }
    },
    methods: {
      closeModal() {
        this.$emit('close');
      },
  
      openEditModal() {
        this.$emit('edit-pet', this.selectedPet);
      },
  
      viewHistory() {
        this.$emit('view-history', this.selectedPet);
      },

      confirmDelete() {
        Swal.fire({
          title: 'Are you sure?',
          html: `
            <div style="text-align: center; padding: 1rem;">
              <div style="font-size: 3rem; color: #e74c3c; margin-bottom: 1rem;">
                <i class="fas fa-exclamation-triangle"></i>
              </div>
              <p style="font-size: 1.1rem; margin-bottom: 0.5rem;">
                You are about to permanently delete:
              </p>
              <p style="font-weight: bold; font-size: 1.2rem; color: #623669; margin-bottom: 1rem;">
                ${this.selectedPet.pet_name}
              </p>
              <p style="color: #6c757d; font-size: 0.95rem; line-height: 1.4;">
                This action cannot be undone. All pet records, medical history, 
                and associated data will be permanently removed.
              </p>
            </div>
          `,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: '<i class="fas fa-trash"></i> Yes, Delete Pet',
          cancelButtonText: '<i class="fas fa-times"></i> Cancel',
          confirmButtonColor: '#dc3545',
          cancelButtonColor: '#6c757d',
          reverseButtons: true,
          focusCancel: true,
          customClass: {
            popup: 'delete-confirmation-popup',
            confirmButton: 'delete-confirm-btn',
            cancelButton: 'delete-cancel-btn'
          }
        }).then((result) => {
          if (result.isConfirmed) {
            this.deletePet();
          }
        });
      },

      async deletePet() {
        try {
          this.deleting = true;
          const token = localStorage.getItem('authToken');
          
          const response = await axios.delete(
            `http://localhost:3000/api/owner/pet-records/pets/${this.selectedPet.pet_id}`,
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );

          if (response.data.success) {
            // Show success toast
            Swal.fire({
              toast: true,
              position: 'top-end',
              title: `${this.selectedPet.pet_name} has been deleted successfully`,
              showConfirmButton: false,
              timer: 4000,
              timerProgressBar: true,
              customClass: {
                container: 'delete-success-toast'
              },
              didOpen: (toast) => {
                toast.style.background = '#28a745';
                toast.style.color = '#fff';
                
                const container = toast.closest('.swal2-container');
                if (container) {
                  container.style.zIndex = '10001';
                }
              },
            });

            // Emit event to parent to refresh data and close modal
            this.$emit('pet-deleted', {
              message: response.data.message,
              deletedPet: this.selectedPet
            });
            
            this.closeModal();
          } else {
            throw new Error(response.data.message || 'Failed to delete pet');
          }
        } catch (error) {
          console.error('Delete pet error:', error);
          
          let errorMessage = 'Failed to delete pet. Please try again.';
          if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
          } else if (error.message) {
            errorMessage = error.message;
          }

          Swal.fire({
            icon: 'error',
            title: 'Deletion Failed',
            text: errorMessage,
            confirmButtonText: 'OK',
            confirmButtonColor: '#623669'
          });
        } finally {
          this.deleting = false;
        }
      },
  
      capitalizeFirst(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
      },
  
      getPetImage(imagePath) {
        if (!imagePath) return '/default-pet.png';
        return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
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
      }
    }
  };
  </script>
  
  <style scoped>
  /* Modal Styles */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1200;
    padding: 2rem;
    box-sizing: border-box;
  }
  
  .modal-content {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 800px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
    animation: modalSlideIn 0.3s ease-out;
  }
  
  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: translateY(-20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  
  .modal-header {
    padding: 2rem 2rem 1rem;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .modal-header h2 {
    margin: 0;
    color: var(--primary, #623669);
    font-size: 1.5rem;
    font-weight: 600;
  }
  
  .close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    color: #6c757d;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 50%;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .close-btn:hover {
    background: #f8f9fa;
    color: var(--primary, #623669);
  }
  
  .modal-body {
    padding: 1rem 2rem 2rem;
  }
  
  .pet-profile-section {
    display: flex;
    gap: 2rem;
    margin-bottom: 2rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #f0f0f0;
    align-items: center;
  }
  
  .pet-photo-container {
    flex-shrink: 0;
  }
  
  .pet-photo {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
    border: 4px solid #f8f9fa;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  .pet-main-info {
    flex: 1;
  }
  
  .pet-modal-name {
    margin: 0 0 0.5rem 0;
    color: var(--primary, #623669);
    font-size: 2rem;
    font-weight: 700;
  }
  
  .pet-modal-breed {
    margin: 0 0 1rem 0;
    color: #6c757d;
    font-size: 1.1rem;
  }
  
  .pet-species-badge {
    background: var(--primary, #623669);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .details-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
  }
  
  .detail-group {
    background: #f8f9fa;
    padding: 1.5rem;
    border-radius: 12px;
    border-left: 4px solid var(--primary, #623669);
  }
  
  .detail-group h4 {
    margin: 0 0 1rem 0;
    color: var(--primary, #623669);
    font-size: 1.1rem;
    font-weight: 600;
  }
  
  .detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;
    padding: 0.5rem 0;
    border-bottom: 1px solid #e9ecef;
  }
  
  .detail-item:last-child {
    margin-bottom: 0;
    border-bottom: none;
  }
  
  .detail-label {
    font-weight: 600;
    color: #495057;
    font-size: 0.9rem;
  }
  
  .detail-value {
    color: #212529;
    font-weight: 500;
    text-align: right;
    font-size: 0.9rem;
  }
  
  .no-visit {
    color: #e74c3c;
    font-style: italic;
  }
  
  .modal-footer {
    padding: 1rem 2rem 2rem;
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    border-top: 1px solid #e9ecef;
  }
  
  .edit-btn, .history-modal-btn, .delete-btn, .close-modal-btn {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
  }
  
  .edit-btn {
    background: #28a745;
    color: white;
  }
  
  .edit-btn:hover {
    background: #218838;
    transform: translateY(-1px);
  }
  
  .history-modal-btn {
    background: var(--primary, #623669);
    color: white;
  }
  
  .history-modal-btn:hover {
    background: var(--primary-hover, #502d56);
    transform: translateY(-1px);
  }

  .delete-btn {
    background: #dc3545;
    color: white;
  }

  .delete-btn:hover:not(:disabled) {
    background: #c82333;
    transform: translateY(-1px);
  }

  .delete-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
  
  .close-modal-btn {
    background: #f8f9fa;
    color: #495057;
    border: 1px solid #dee2e6;
  }
  
  .close-modal-btn:hover {
    background: #e9ecef;
  }

  /* Custom SweetAlert2 styles */
  :deep(.delete-success-toast) {
    z-index: 10001 !important;
  }

  :deep(.swal2-container.swal2-top-end) {
    z-index: 10001 !important;
  }

  :deep(.delete-confirmation-popup) {
    border-radius: 12px !important;
  }

  :deep(.delete-confirm-btn) {
    border-radius: 8px !important;
    padding: 0.75rem 1.5rem !important;
    font-weight: 500 !important;
  }

  :deep(.delete-cancel-btn) {
    border-radius: 8px !important;
    padding: 0.75rem 1.5rem !important;
    font-weight: 500 !important;
  }
  
  /* Mobile responsive */
  @media (max-width: 900px) {
    .modal-overlay {
      padding: 1rem;
    }
  
    .modal-content {
      max-height: 95vh;
    }
  
    .pet-profile-section {
      flex-direction: column;
      text-align: center;
      gap: 1rem;
    }
  
    .details-grid {
      grid-template-columns: 1fr;
      gap: 1rem;
    }
  
    .detail-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.25rem;
    }
  
    .detail-value {
      text-align: left;
    }
  
    .modal-footer {
      flex-direction: column-reverse;
    }
  
    .edit-btn, .history-modal-btn, .delete-btn, .close-modal-btn {
      width: 100%;
      justify-content: center;
    }
  }
  
  @media (max-width: 480px) {
    .modal-header {
      padding: 1.5rem 1rem 1rem;
    }
  
    .modal-body {
      padding: 1rem;
    }
  
    .modal-footer {
      padding: 1rem;
    }
  
    .pet-photo {
      width: 100px;
      height: 100px;
    }
  
    .pet-modal-name {
      font-size: 1.5rem;
    }
  
    .detail-group {
      padding: 1rem;
    }
  }
  </style>