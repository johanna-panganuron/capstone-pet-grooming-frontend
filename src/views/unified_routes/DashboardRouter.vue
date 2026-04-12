<!-- src/views/DashboardRouter.vue -->
<template>
  <div>
    <!-- Pet Owner Dashboard -->
    <PetOwnerDashboard v-if="userRole === 'pet_owner'" />

    <!-- Staff Dashboard -->
    <StaffDashboard v-else-if="userRole === 'staff'" />

    <!-- Owner Dashboard -->
    <OwnerDashboard v-else-if="userRole === 'owner'" />

    <!-- Fallback -->
    <div v-else class="error-page">
      <p>Unknown user role. Please contact support.</p>
    </div>
  </div>
</template>
  
<script>
import PetOwnerDashboard from '@/views/pet_owner/Dashboard.vue'
import StaffDashboard from '@/views/staff/Dashboard.vue'
import OwnerDashboard from '@/views/owner/Dashboard.vue'

export default {
  name: 'DashboardRouter',
  components: {
    PetOwnerDashboard,
    StaffDashboard,
    OwnerDashboard
  },
  data() {
    return {
      userRole: null
    }
  },
  created() {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        this.userRole = user.role
      } catch (error) {
        console.error('Error parsing user:', error)
      }
    }
  }
}
</script>
  
<style scoped>
.error-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-size: 18px;
  color: #666;
}
</style>