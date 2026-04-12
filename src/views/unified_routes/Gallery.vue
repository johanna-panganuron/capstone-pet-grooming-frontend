<template>
  <StaffGallery v-if="userRole === 'staff'" />
  <OwnerGallery v-else-if="userRole === 'owner'" />
</template>
  
<script>
import StaffGallery from '@/views/staff/Gallery.vue'
import OwnerGallery from '@/views/owner/Gallery.vue'

export default {
  name: 'Gallery',
  components: { StaffGallery, OwnerGallery },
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