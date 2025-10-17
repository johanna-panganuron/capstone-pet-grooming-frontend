export function checkAuth(to, from, next) {
    const publicPages = ['/login', '/signup', '/reset-password'];
    const authRequired = !publicPages.includes(to.path);
    const loggedIn = localStorage.getItem('authToken');
    const userRole = localStorage.getItem('userRole') || 
                     JSON.parse(localStorage.getItem('user'))?.role;
  
    // Debug logs
    console.log('Navigation guard checking:', {
      path: to.path,
      authRequired,
      loggedIn: !!loggedIn,
      userRole
    });
  
    if (authRequired && !loggedIn) {
      return next('/login');
    }
  
    // Role-based redirection
    if (loggedIn) {
      if (to.path.startsWith('/owner') && userRole !== 'owner') {
        console.warn(`Redirecting non-owner from ${to.path} to home`);
        return next(userRole === 'pet_owner' ? '/pet-owner/home' : '/');
      }
      
      if (to.path.startsWith('/pet-owner') && userRole !== 'pet_owner') {
        return next(userRole === 'owner' ? '/owner/home' : '/');
      }
    }
  
    next();
  }