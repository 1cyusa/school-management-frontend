// Transport Page Functionality
class TransportPage {
  constructor() {
    this.addBusBtn = document.getElementById('add-bus-btn');
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) { window.location.href = '/login'; return; }
    this.setupEventListeners();
    this.initSidebarHighlight();
  }

  initSidebarHighlight() {
    document.querySelectorAll('.sidebar-link-luxury').forEach(link => {
      if (link.getAttribute('href') === '/transport') link.classList.add('active');
    });
  }

  setupEventListeners() {
    if (this.addBusBtn) this.addBusBtn.addEventListener('click', () => window.EliteApp.showNotification('Opening bus form...', 'info'));
  }
}
document.addEventListener('DOMContentLoaded', () => { window.transportPage = new TransportPage(); });