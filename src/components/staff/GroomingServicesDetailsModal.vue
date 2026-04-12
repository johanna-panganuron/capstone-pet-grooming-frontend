<template>
  <div class="modal-overlay" v-if="isVisible" @click.self="startClose">
    <transition name="modal-transition" appear @after-leave="finishClose">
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
@import "@/assets/css/staff/components/grooming-services-details.css";
</style>