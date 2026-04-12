<template>
  <PetOwnerGroomingServices v-if="userRole === 'pet_owner'" />
  <StaffGroomingServices v-if="userRole === 'staff'" />
  <OwnerGroomingServices v-else-if="userRole === 'owner'" />
</template>
  
<script>
import PetOwnerGroomingServices from '@/views/pet_owner/GroomingServices.vue'
import StaffGroomingServices from '@/views/staff/GroomingServices.vue'
import OwnerGroomingServices from '@/views/owner/GroomingServices.vue'

export default {
  name: 'GroomingServices',
  components: { PetOwnerGroomingServices, StaffGroomingServices, OwnerGroomingServices },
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