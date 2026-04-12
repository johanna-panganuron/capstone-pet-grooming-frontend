<template>
  <StaffWalkIns v-if="userRole === 'staff'" />
  <OwnerWalkIns v-else-if="userRole === 'owner'" />
</template>
  
<script>
import StaffWalkIns from '@/views/staff/Walk-In.vue'
import OwnerWalkIns from '@/views/owner/Walk-In.vue'

export default {
  name: 'WalkIns',
  components: { StaffWalkIns, OwnerWalkIns },
  data() {
    return {
      userRole: this.getUserRole()
    }
  },
  methods: {
    getUserRole() {
      try {
        const user = JSON.parse(localStorage.getItem('user'))
        return user?.role || 'staff'
      } catch (e) {
        console.error('Error parsing user data:', e)
        return 'staff'
      }
    }
  }
}
</script>