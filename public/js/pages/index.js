// Index/Home Page Functionality (Role-based landing)
// Filters content by user role, handles quick actions, announcements

class IndexPage {
  constructor() {
    this.userRole = window.EliteApp?.user?.role || null;
    
    this.init();
  }

  init() {
    this.filterByRole();
    this.initQuickActions();
  }

  filterByRole() {
    if (!this.userRole) return;

    // Show role-specific content
    const roleSections = {
      admin: ['admin-actions', 'user-management'],
      teacher: ['grade-entry', 'attendance-tools'],
      student: ['grades-view', 'schedule']
    };

    Object.keys(roleSections).forEach(role => {
      const sections = document.querySelectorAll(`[data-role="${role}"]`);
      sections.forEach(section => {
        section.style.display = role === this.userRole ? 'block' : 'none';
      });
    });

    // Update welcome message
    const welcomeEl = document.getElementById('role-welcome');
    if (welcomeEl && window.EliteApp.user) {
      const greetings = {
        admin: 'Admin Dashboard',
        teacher: 'Teacher Portal',
        student: 'Student Portal'
      };
      welcomeEl.textContent = greetings[this.userRole] || 'Welcome';
    }
  }

  initQuickActions() {
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    quickActionBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = btn.dataset.action;
        window.EliteApp.showNotification(`Launching ${action}...`, 'info');
        
        // Navigate based on action
        switch (action) {
          case 'grades':
            window.location.href = '/grades';
            break;
          case 'attendance':
            window.location.href = '/attendance';
            break;
          case 'students':
            window.location.href = '/students';
            break;
          default:
            // Modal or section toggle
            const target = document.getElementById(`${action}-section`);
            if (target) {
              target.scrollIntoView({ behavior: 'smooth' });
            }
        }
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new IndexPage();
});

