<template>
    <div class="modal-overlay" v-if="isVisible" @click.self="startClose">
      <transition 
        name="modal-transition"
        appear
        @after-leave="finishClose"
      >
        <div class="modal-content" v-if="internalShow">
          <div class="modal-header">
            <h3><i class="fas fa-info-circle"></i> Service Details</h3>
            <button class="close-btn" @click="startClose">
              <i class="fas fa-times"></i>
            </button>
          </div>
  
          <div class="modal-body">
            <div class="service-image-section">
              <img :src="getImageUrl(service.image_url)" alt="Service image" class="service-image">
              <div class="status-overlay" :class="service.status">
                <i :class="service.status === 'available' ? 'fas fa-check-circle' : 'fas fa-times-circle'"></i>
                {{ service.status === 'available' ? 'Available' : 'Unavailable' }}
              </div>
            </div>
  
            <div class="service-info">
              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-tag"></i> Service Name
                </div>
                <div class="info-value">{{ service.name }}</div>
              </div>
  
              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-align-left"></i> Description
                </div>
                <div class="info-value description-text">{{ service.description }}</div>
              </div>
  
              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-layer-group"></i> Category
                </div>
                <div class="info-value">
                  <span class="category-badge">{{ service.category }}</span>
                </div>
              </div>
  
              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-clock"></i> Duration
                </div>
                <div class="info-value">{{ service.time_description }}</div>
              </div>
  
              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-toggle-on"></i> Status
                </div>
                <div class="info-value">
                  <span class="status-badge" :class="service.status">
                    <i :class="service.status === 'available' ? 'fas fa-check' : 'fas fa-times'"></i>
                    {{ service.status === 'available' ? 'Available' : 'Unavailable' }}
                  </span>
                </div>
              </div>
  
              <div class="pricing-section">
                <h4><i class="fas fa-money-bill-wave"></i> Pricing by Pet Size</h4>
                <div class="pricing-grid">
                  <div class="price-item">
                    <div class="size-label">XS</div>
                    <div class="price-value">₱{{ service.price_xs }}</div>
                  </div>
                  <div class="price-item">
                    <div class="size-label">Small</div>
                    <div class="price-value">₱{{ service.price_small }}</div>
                  </div>
                  <div class="price-item">
                    <div class="size-label">Medium</div>
                    <div class="price-value">₱{{ service.price_medium }}</div>
                  </div>
                  <div class="price-item">
                    <div class="size-label">Large</div>
                    <div class="price-value">₱{{ service.price_large }}</div>
                  </div>
                  <div class="price-item">
                    <div class="size-label">XL</div>
                    <div class="price-value">₱{{ service.price_xl }}</div>
                  </div>
                  <div class="price-item">
                    <div class="size-label">XXL</div>
                    <div class="price-value">₱{{ service.price_xxl }}</div>
                  </div>
                </div>
              </div>
  
              <div class="metadata-section">
                <div class="metadata-item">
                  <i class="fas fa-calendar-plus"></i>
                  <span>Created: {{ formatDate(service.created_at) }}</span>
                </div>
                <div class="metadata-item" v-if="service.updated_at">
                  <i class="fas fa-calendar-edit"></i>
                  <span>Last Updated: {{ formatDate(service.updated_at) }}</span>
                </div>
              </div>
            </div>
          </div>
  
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="startClose">
              <i class="fas fa-times"></i> Close
            </button>
          </div>
        </div>
      </transition>
    </div>
  </template>
  
  <script>
  export default {
    name: 'ServiceDetailsModal',
    props: {
      service: {
        type: Object,
        required: true
      }
    },
    data() {
      return {
        internalShow: false,
        isVisible: false
      }
    },
    mounted() {
      this.openModal()
    },
    methods: {
      openModal() {
        this.isVisible = true
        setTimeout(() => {
          this.internalShow = true
        }, 10)
      },
      startClose() {
        this.internalShow = false
      },
      finishClose() {
        this.isVisible = false
        this.$emit('close')
      },
      getImageUrl(imagePath) {
        if (!imagePath) return '/default-service.png'
        return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`
      },
      formatDate(dateString) {
        if (!dateString) return 'Not available'
        
        try {
          const date = new Date(dateString)
          if (isNaN(date.getTime())) return 'Invalid date'
          
          const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }
          return date.toLocaleDateString(undefined, options)
        } catch (error) {
          console.error('Date formatting error:', error)
          return 'Date format error'
        }
      }
    }
  }
  </script>
  
  <style scoped>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1200;
    padding: 1rem;
    box-sizing: border-box;
  }
  
  .modal-transition-enter-active,
  .modal-transition-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .modal-transition-enter-from,
  .modal-transition-leave-to {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  
  .modal-content {
    background-color: white;
    border-radius: 16px;
    width: 100%;
    max-width: 700px;
    max-height: 90vh;
    overflow: hidden;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
    display: flex;
    flex-direction: column;
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 2rem;
    background: var(--primary);
    color: white;
  }
  
  .modal-header h3 {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .close-btn {
    background: rgba(255, 255, 255, 0.1);
    border: none;
    color: white;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s;
  }
  
  .close-btn:hover {
    background: rgba(255, 255, 255, 0.2);
  }
  
  .modal-body {
    padding: 0;
    flex: 1;
    overflow-y: auto;
  }
  
  .service-image-section {
    position: relative;
    height: 250px;
    overflow: hidden;
  }
  
  .service-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .status-overlay {
    position: absolute;
    top: 20px;
    right: 20px;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-weight: 600;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    backdrop-filter: blur(10px);
  }
  
  .status-overlay.available {
    background: rgba(40, 167, 69, 0.9);
    color: white;
  }
  
  .status-overlay.unavailable {
    background: rgba(220, 53, 69, 0.9);
    color: white;
  }
  
  .service-info {
    padding: 2rem;
  }
  
  .info-row {
    display: flex;
    margin-bottom: 1.5rem;
    align-items: flex-start;
  }
  
  .info-label {
    font-weight: 600;
    color: #623669;
    min-width: 140px;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
  }
  
  .info-value {
    flex: 1;
    color: #374151;
    font-size: 0.95rem;
  }
  
  .description-text {
    line-height: 1.6;
  }
  
  .category-badge {
    background: #f3e5f5;
    color: #7b1fa2;
    padding: 0.4rem 0.8rem;
    border-radius: 52px;
    font-size: 0.85rem;
    font-weight: 500;
  }
  
  .status-badge {
    padding: 0.4rem 0.8rem;
    border-radius: 52px;
    font-size: 0.85rem;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }
  
  .status-badge.available {
    background: #d4edda;
    color: #155724;
  }
  
  .status-badge.unavailable {
    background: #f8d7da;
    color: #721c24;
  }
  
  .pricing-section {
    margin-top: 2rem;
    padding: 1.5rem;
    background: #f8f9fa;
    border-radius: 12px;
    border: 1px solid #e9ecef;
  }
  
  .pricing-section h4 {
    margin: 0 0 1rem 0;
    color: #623669;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .pricing-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    gap: 1rem;
  }
  
  .price-item {
    text-align: center;
    background: white;
    padding: 1rem;
    border-radius: 8px;
    border: 1px solid #e9ecef;
    transition: transform 0.2s ease;
  }
  
  .price-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
  
  .size-label {
    font-size: 0.8rem;
    font-weight: 600;
    color: #6c757d;
    margin-bottom: 0.5rem;
    text-transform: uppercase;
  }
  
  .price-value {
    font-size: 1.1rem;
    font-weight: 700;
    color: #623669;
  }
  
  .metadata-section {
    margin-top: 2rem;
    padding: 1rem;
    background: #f8f9fa;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .metadata-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: #6c757d;
  }
  
  .metadata-item i {
    width: 16px;
    color: #623669;
  }
  
  .modal-footer {
    padding: 1.5rem 2rem;
    border-top: 1px solid #e9ecef;
    background: #f8f9fa;
    display: flex;
    justify-content: flex-end;
  }
  
  .btn {
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.2s ease;
    border: none;
    font-size: 0.9rem;
  }
  
  .btn-secondary {
    background: #6c757d;
    color: white;
  }
  
  .btn-secondary:hover {
    background: #545b62;
    transform: translateY(-1px);
  }
  
  /* Mobile Responsive */
  @media (max-width: 768px) {
    .modal-overlay {
      padding: 0.5rem;
    }
  
    .modal-content {
      max-height: 95vh;
    }
  
    .modal-header {
      padding: 1rem 1.5rem;
    }
  
    .modal-header h3 {
      font-size: 1.1rem;
    }
  
    .service-image-section {
      height: 200px;
    }
  
    .service-info {
      padding: 1.5rem;
    }
  
    .info-row {
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
  
    .info-label {
      min-width: auto;
      font-size: 0.85rem;
    }
  
    .pricing-grid {
      grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
      gap: 0.75rem;
    }
  
    .price-item {
      padding: 0.75rem;
    }
  
    .modal-footer {
      padding: 1rem 1.5rem;
    }
  }
  </style>