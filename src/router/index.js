import { createRouter, createWebHistory } from 'vue-router'
import axios from 'axios'

axios.defaults.withCredentials = true

const routes = [

// Landing Pages
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/landing_page/HomePage.vue')
  },

  {
    path: '/faqs',
    name: 'FAQsView',
    component: () => import('@/views/landing_page/FAQs.vue')
  },

  {
    path: '/grooming-services',
    name: 'GroomingServicesView',
    component: () => import('@/views/landing_page/GroomingServices.vue')
  },

  {
    path: '/gallery',
    name: 'GalleryView',
    component: () => import('@/views/landing_page/GalleryView.vue')
  },

  {
    path: '/reviews',
    name: 'ReviewsView',
    component: () => import('@/views/landing_page/ReviewsView.vue')
  },

  {
    path: '/signup',
    name: 'Signup',
    component: () => import('@/views/landing_page/Signup.vue')
  },

  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/landing_page/Login.vue')
  },

  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/landing_page/ForgotPassword.vue')
  },

  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/views/landing_page/ResetPassword.vue')
  },

  {
    path: '/complete-profile',
    name: 'CompleteProfile',
    component: () => import('@/views/landing_page/CompleteProfilePage.vue')
  },

// Pet Owner (Customer) Pages
  {
    path: '/pet-owner/home',
    name: 'PetOwnerHome',
    component: () => import('@/views/pet_owner/Dashboard.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  {
    path: '/pet-owner/myappointments',
    name: 'MyAppointments',
    component: () => import('@/views/pet_owner/MyAppointments.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  {
    path: '/pet-owner/book-appointment',
    name: 'BookAppointment',
    component: () => import('@/views/pet_owner/BookAppointment.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  {
    path: '/pet-owner/mywalk-ins',
    name: 'MyWalk-Ins',
    component: () => import('@/views/pet_owner/MyWalk-Ins.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  {
    path: '/pet-owner/mypets',
    name: 'MyPets',
    component: () => import('@/views/pet_owner/MyPets.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  {
    path: '/pet-owner/groomingservices',
    name: 'GroomingServices',
    component: () => import('@/views/pet_owner/GroomingServices.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  {
    path: '/pet-owner/help&support',
    name: 'HelpAndSupport',
    component: () => import('@/views/pet_owner/HelpAndSupport.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },
 

// Staff Pages
  {
    path: '/staff/home',
    name: 'StaffDashboard',
    component: () => import('@/views/staff/Dashboard.vue'),
    meta: { requiresAuth: true, role: 'staff' }
  },

  {
    path: '/staff/appointments',
    name: 'StaffAppointments',
    component: () => import('@/views/staff/Appointments.vue'),
    meta: { requiresAuth: true, role: 'staff' }
  },

  {
    path: '/staff/walk-ins',
    name: 'StaffWalk-In',
    component: () => import('@/views/staff/Walk-In.vue'),
    meta: { requiresAuth: true, role: 'staff' }
  },

  {
    path: '/staff/customers',
    name: 'StaffCustomers',
    component: () => import('@/views/staff/Customers.vue'),
    meta: { requiresAuth: true, role: 'staff' }
  },

  {
    path: '/staff/pet-records',
    name: 'StaffPetRecords',
    component: () => import('@/views/staff/PetRecords.vue'),
    meta: { requiresAuth: true, role: 'staff' }
  },

  {
    path: '/staff/groomingservices',
    name: 'StaffGroomingServices',
    component: () => import('@/views/staff/GroomingServices.vue'),
    meta: { requiresAuth: true, role: 'staff' }
  },

// Owner Pages
  {
    path: '/owner/home',
    name: 'OwnerDashboard',
    component: () => import('@/views/owner/Dashboard.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },
  
  {
    path: '/owner/appointments',
    name: 'OwnerAppointments',
    component: () => import('@/views/owner/Appointments.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/walk-ins',
    name: 'OwnerWalk-In',
    component: () => import('@/views/owner/Walk-In.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/customers',
    name: 'Customers',
    component: () => import('@/views/owner/Customers.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/pet-records',
    name: 'PetRecords',
    component: () => import('@/views/owner/PetRecords.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/groomingservices',
    name: 'OwnerGroomingServices',
    component: () => import('@/views/owner/GroomingServices.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/staffs',
    name: 'OwnerStaffs',
    component: () => import('@/views/owner/Staff.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/gallery',
    name: 'Gallery',
    component: () => import('@/views/owner/Gallery.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },
  
  {
    path: '/owner/transactions',
    name: 'TransactionHistory',
    component: () => import('@/views/owner/TransactionHistory.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },
  
  {
    path: '/owner/reports',
    name: 'Reports',
    component: () => import('@/views/owner/Reports.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/activity-log',
    name: 'ActivityLog',
    component: () => import('@/views/owner/ActivityLog.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/owner/faqs',
    name: 'FAQs',
    component: () => import('@/views/owner/FAQs.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },
  
  {
    path: '/owner/settings',
    name: 'Settings',
    component: () => import('@/views/owner/Settings.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  }   
  
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // If there's a saved position (browser back/forward), use it
    if (savedPosition) {
      return savedPosition;
    }
    
    // If navigating to home page with a hash
    if (to.path === '/' && to.hash) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const element = document.querySelector(to.hash);
          if (element) {
            const navbar = document.querySelector('.navbar');
            const navbarHeight = navbar ? navbar.offsetHeight : 80;
            const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementPosition - navbarHeight - 20;
            
            resolve({
              top: offsetPosition,
              behavior: 'smooth'
            });
          } else {
            resolve({ top: 0, left: 0 });
          }
        }, 100);
      });
    }
    
    // If navigating away from home page, scroll to top
    if (to.path !== from.path) {
      return { top: 0, left: 0 };
    }
    
    // Default: scroll to top
    return { top: 0, left: 0 };
  }
})

router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.meta.requiresAuth
  const requiredRole = to.meta.role

  if (!requiresAuth) {
    return next()
  }

  // First check localStorage (manual login)
  const token = localStorage.getItem('authToken')
  const userRole = localStorage.getItem('userRole')

  if (token && userRole) {
    if (requiredRole && userRole !== requiredRole) {
      return next('/')
    }
    return next()
  }

  // Else fallback to server session (Google login)
  try {
    const res = await axios.get('http://localhost:3000/api/auth/me')
    const user = res.data.user

    if (!user) {
      return next('/login')
    }

    if (requiredRole && user.role !== requiredRole) {
      return next('/')
    }

    // Optionally save it to localStorage so future navigation is faster
    localStorage.setItem('userRole', user.role)
    localStorage.setItem('userName', user.name)

    return next()
  } catch (error) {
    console.error('Auth check failed:', error)
    return next('/login')
  }
})

export default router
