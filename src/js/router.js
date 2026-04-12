/**
 * Simple hash-based router for single-page app navigation
 */

const Router = (() => {
  const routes = {};
  const defaultRoute = 'dashboard';

  /**
   * Register a route with a handler function
   */
  function register(routeName, handler) {
    routes[routeName] = handler;
  }

  /**
   * Navigate to a route
   */
  function navigate(routeName) {
    window.location.hash = `#${routeName}`;
  }

  /**
   * Get the current route name
   */
  function getCurrentRoute() {
    const hash = window.location.hash.slice(1);
    return hash || defaultRoute;
  }

  /**
   * Initialize the router and listen for hash changes
   */
  function init() {
    // Listen for hash change events
    window.addEventListener('hashchange', () => {
      const currentRoute = getCurrentRoute();
      handleRouteChange(currentRoute);
    });

    // Handle initial load
    const initialRoute = getCurrentRoute();
    handleRouteChange(initialRoute);
  }

  /**
   * Handle route change
   */
  function handleRouteChange(routeName) {
    const handler = routes[routeName];

    if (handler && typeof handler === 'function') {
      handler();
    } else if (routes[defaultRoute]) {
      routes[defaultRoute]();
    } else {
      console.warn(`Route not found: ${routeName}`);
    }

    // Update active nav link
    updateActiveNavLink(routeName);
  }

  /**
   * Update the active nav link styling and aria-current attribute
   */
  function updateActiveNavLink(routeName) {
    // Remove active class and aria-current from all nav links
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    });

    // Add active class and aria-current to current route link
    const currentLink = document.querySelector(`nav a[data-route="${routeName}"]`);
    if (currentLink) {
      currentLink.classList.add('active');
      currentLink.setAttribute('aria-current', 'page');
    }
  }

  /**
   * Get all registered routes
   */
  function getRoutes() {
    return Object.keys(routes);
  }

  return {
    register,
    navigate,
    getCurrentRoute,
    init,
    handleRouteChange,
    updateActiveNavLink,
    getRoutes
  };
})();

// Export for use in other modules
window.Router = Router;
