// Notifications Page Functionality
// Handles fetching, displaying, and managing notifications

class NotificationsPage {
  constructor() {
    this.unreadContainer = document.getElementById('unread-notifications');
    this.allContainer = document.getElementById('all-notifications');
    this.markReadBtn = document.getElementById('mark-read-btn');
    this.refreshBtn = document.getElementById('refresh-btn');

    this.notifications = [];
    this.unreadCount = 0;

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.loadNotifications();
    this.setupEventListeners();
    this.initSidebarHighlight();
  }

  initSidebarHighlight() {
    const links = document.querySelectorAll('.sidebar-link-luxury');
    links.forEach(link => {
      if (link.getAttribute('href') === '/notifications') {
        link.classList.add('active');
      }
    });
  }

  setupEventListeners() {
    if (this.markReadBtn) {
      this.markReadBtn.addEventListener('click', () => this.markAllAsRead());
    }
    if (this.refreshBtn) {
      this.refreshBtn.addEventListener('click', () => this.loadNotifications());
    }
  }

  async loadNotifications() {
    try {
      window.EliteApp.showLoading();

      // For demo, generate mock notifications
      await this.generateMockNotifications();

      this.renderNotifications();
      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Notifications load error:', error);
      window.EliteApp.showNotification('Failed to load notifications', 'error');
      window.EliteApp.hideLoading();
    }
  }

  async generateMockNotifications() {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const user = window.EliteApp.user;
    const userName = user?.name || 'User';

    this.notifications = [
      {
        id: 1,
        type: 'announcement',
        title: 'New System Update',
        message: 'The school management system has been updated with new features. Check out the dashboard for details.',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        read: false,
        icon: '🔔'
      },
      {
        id: 2,
        type: 'grade',
        title: 'Grade Posted',
        message: `A new grade has been posted for ${userName} in Mathematics.`,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        read: false,
        icon: '📈'
      },
      {
        id: 3,
        type: 'attendance',
        title: 'Attendance Reminder',
        message: 'Please verify your attendance records for this week.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        read: true,
        icon: '✅'
      },
      {
        id: 4,
        type: 'assignment',
        title: 'New Assignment',
        message: 'A new assignment "Research Paper" has been assigned. Due date: End of this month.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        read: true,
        icon: '📚'
      },
      {
        id: 5,
        type: 'event',
        title: 'Parent-Teacher Conference',
        message: 'Parent-teacher conferences are scheduled for next week. Please confirm your availability.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        read: true,
        icon: '📅'
      },
      {
        id: 6,
        type: 'system',
        title: 'Scheduled Maintenance',
        message: 'System will be under maintenance this Sunday from 2 AM to 6 AM.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
        read: true,
        icon: '🔧'
      }
    ];

    this.unreadCount = this.notifications.filter(n => !n.read).length;
    this.updateUnreadBadge();
  }

  renderNotifications() {
    if (!this.unreadContainer || !this.allContainer) return;

    const unreadNotifications = this.notifications.filter(n => !n.read);
    const allNotifications = this.notifications;

    this.unreadContainer.innerHTML = unreadNotifications.length > 0
      ? unreadNotifications.map(n => this.createNotificationHTML(n)).join('')
      : '<p class="text-white/60 text-center py-8">No unread notifications</p>';

    this.allContainer.innerHTML = allNotifications.length > 0
      ? allNotifications.map(n => this.createNotificationHTML(n)).join('')
      : '<p class="text-white/60 text-center py-8">No notifications</p>';
  }

  createNotificationHTML(notification) {
    const timeAgo = this.getTimeAgo(new Date(notification.timestamp));
    const borderClass = notification.read ? '' : 'border-l-4 border-green-400';

    return `
      <div class="notification-item bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all ${borderClass}" data-id="${notification.id}">
        <div class="flex items-start space-x-4">
          <div class="text-2xl">${notification.icon}</div>
          <div class="flex-grow">
            <div class="flex justify-between items-start">
              <div>
                <h4 class="font-semibold text-white mb-1">${notification.title}</h4>
                <p class="text-white/80 text-sm">${notification.message}</p>
              </div>
              ${!notification.read ? '<span class="bg-green-500 text-xs text-white px-2 py-1 rounded-full">New</span>' : ''}
            </div>
            <div class="flex items-center space-x-4 mt-2 text-xs text-white/60">
              <span>${timeAgo}</span>
              ${!notification.read ? `<button class="text-blue-300 hover:text-white transition" onclick="window.notificationsPage.markAsRead(${notification.id})">Mark as read</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
      }
    }
    return 'just now';
  }

  markAsRead(id) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification && !notification.read) {
      notification.read = true;
      this.unreadCount--;
      this.updateUnreadBadge();
      this.renderNotifications();
      window.EliteApp.showNotification('Notification marked as read', 'success');
    }
  }

  markAllAsRead() {
    if (this.unreadCount === 0) {
      window.EliteApp.showNotification('No unread notifications', 'info');
      return;
    }

    this.notifications.forEach(n => n.read = true);
    this.unreadCount = 0;
    this.updateUnreadBadge();
    this.renderNotifications();
    window.EliteApp.showNotification('All notifications marked as read', 'success');
  }

  updateUnreadBadge() {
    // Could update a badge in the nav/sidebar if needed
    console.log(`Unread notifications: ${this.unreadCount}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.notificationsPage = new NotificationsPage();
});
