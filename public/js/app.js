// Global App Utilities - School Management System
// Handles notifications, auth state, nav toggle, loading overlay

class EliteApp {
  constructor() {
    this.token = localStorage.getItem('authToken');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    this.init();
  }

  init() {
    this.initNotifications();
    this.initLoadingOverlay();
    this.initNavToggle();
    this.initAuthCheck();
    this.initLogoutListener();
    
    const currentPath = window.location.pathname;
    const publicPages = ['/', '/login', '/register', '/about', '/finance', '/forgot-password'];
    if (publicPages.includes(currentPath)) {
      this.hideLoading();
    }
    
    console.log('EliteApp initialized');
  }

  // Notification system
  initNotifications() {
    this.notificationContainer = document.querySelector('.notification-container');
  }

  showNotification(message, type = 'success') {
    if (!this.notificationContainer) return;

    const notification = document.createElement('div');
    notification.className = `notification-luxury notification-${type} animate-slide-in-up max-w-sm`;
    notification.innerHTML = `
      <div class="flex items-center space-x-3">
        <div class="flex-shrink-0">
          ${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}
        </div>
        <div>
          <p class="font-medium text-gray-800">${message}</p>
        </div>
      </div>
    `;

    this.notificationContainer.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('opacity-0', 'translate-x-4');
      setTimeout(() => notification.remove(), 500);
    }, 4000);
  }

  // Loading overlay
  initLoadingOverlay() {
    this.loadingOverlay = document.querySelector('.loading-overlay');
  }

  showLoading() {
    if (this.loadingOverlay) {
      this.loadingOverlay.classList.remove('opacity-0', 'pointer-events-none');
      this.loadingOverlay.classList.add('opacity-100', 'pointer-events-auto');
    }
  }

  hideLoading() {
    if (this.loadingOverlay) {
      this.loadingOverlay.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(() => {
        this.loadingOverlay.classList.remove('opacity-100', 'pointer-events-auto');
      }, 300);
    }
  }

  // Mobile nav toggle
  initNavToggle() {
    const toggleBtn = document.querySelector('.md\\:hidden button');
    const nav = document.querySelector('.hidden.md\\:flex');
    
    if (toggleBtn && nav) {
      toggleBtn.addEventListener('click', () => {
        nav.classList.toggle('hidden');
      });
    }
  }

  // Auth state management
  async initAuthCheck() {
    const currentPath = window.location.pathname;
    const publicPages = ['/', '/login', '/register', '/about', '/finance', '/forgot-password'];
    
    if (publicPages.includes(currentPath)) {
      return;
    }
    
    try {
      const response = await fetch('/api/auth/verify');
      const data = await response.json();
      
      if (data.authenticated) {
        this.token = localStorage.getItem('authToken') || '';
        this.user = data.user;
        this.updateUIForAuth();
      } else {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        this.token = null;
        this.user = null;
      }
    } catch (error) {
      console.warn('Auth verification failed:', error);
    }
  }


  get isAuthenticated() {
    return !!this.token;
  }

  updateUIForAuth() {
    // Update user profile in nav
    const userInitialEl = document.getElementById('user-initial');
    const userNameEl = document.getElementById('user-name');
    
    if (userInitialEl && this.user?.name) {
      userInitialEl.textContent = this.user.name.charAt(0).toUpperCase();
    }
    
    if (userNameEl && this.user?.name) {
      userNameEl.textContent = this.user.name;
    }

    // Hide login/register links on dashboard/landing if auth
    const loginLinks = document.querySelectorAll('a[href=\"/login\"]');
    const registerLinks = document.querySelectorAll('a[href=\"/register\"]');
    
    loginLinks.forEach(link => link.style.display = 'none');
    registerLinks.forEach(link => link.style.display = 'none');
  }

  initLogoutListener() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.logout());
    }
  }

  async logout() {
    try {
      this.showLoading();
      
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        this.clearAuth();
        this.showNotification('Logged out successfully', 'success');
        window.location.href = '/';
      } else {
        this.showNotification(data.error || 'Logout failed', 'error');
      }
    } catch (error) {
      console.error('Logout error:', error);
      this.showNotification('Logout failed. Please try again.', 'error');
    } finally {
      this.hideLoading();
    }
  }

  clearAuth() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    document.cookie = 'authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    this.token = null;
    this.user = null;
    window.location.href = '/';
  }


  // Auth helpers
  async saveAuth(token, user) {
    // Save to localStorage AND cookie for server verification
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    // Set httpOnly=false cookie so server can read
    document.cookie = `authToken=${token}; path=/; max-age=86400; SameSite=strict`;
    
    this.token = token;
    this.user = user;
    this.updateUIForAuth();
  }


  getAuthHeaders() {
    return {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json'
    };
  }
}

// Initialize app globally
document.addEventListener('DOMContentLoaded', () => {
  window.EliteApp = new EliteApp();
});

// Global fetch wrapper with auth and error handling
const apiFetch = async (url, options = {}) => {
  const app = window.EliteApp;
  const showLoader = options.showLoading !== false;
  
  try {
    const headers = {
      ...options.headers,
      ...app.getAuthHeaders()
    };

    if (showLoader) app.showLoading();
    
    const response = await fetch(url, { ...options, headers });
    
    if (showLoader) app.hideLoading();

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (showLoader) app.hideLoading();
    console.error('API Error:', error);
    
    if (error.message.includes('401') || error.message.includes('403')) {
      app.clearAuth();
      window.location.href = '/login';
    }
    
    throw error;
  }
};

// Export for other modules
window.apiFetch = apiFetch;

