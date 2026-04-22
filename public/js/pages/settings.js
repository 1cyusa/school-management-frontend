// Settings Page Functionality
// Handles user profile, preferences, and system configuration

class SettingsPage {
  constructor() {
    this.sidebarLinks = document.querySelectorAll('.sidebar-link-luxury');
    this.profileForm = document.getElementById('profile-form');
    this.preferencesForm = document.getElementById('preferences-form');
    this.saveProfileBtn = document.getElementById('save-profile-btn');
    this.savePreferencesBtn = document.getElementById('save-preferences-btn');
    this.changePasswordBtn = document.getElementById('change-password-btn');
    this.activeTab = 'profile';

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.initSidebar();
    this.loadUserData();
    this.setupEventListeners();
    this.initSidebarHighlight();
  }

  initSidebar() {
    this.sidebarLinks.forEach(link => {
      link.addEventListener('click', () => {
        this.sidebarLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  initSidebarHighlight() {
    const links = document.querySelectorAll('.sidebar-link-luxury');
    links.forEach(link => {
      if (link.getAttribute('href') === '/settings') {
        link.classList.add('active');
      }
    });
  }

  setupEventListeners() {
    if (this.saveProfileBtn) {
      this.saveProfileBtn.addEventListener('click', () => this.saveProfile());
    }
    if (this.savePreferencesBtn) {
      this.savePreferencesBtn.addEventListener('click', () => this.savePreferences());
    }
    if (this.changePasswordBtn) {
      this.changePasswordBtn.addEventListener('click', () => this.showChangePasswordModal());
    }

    const tabButtons = document.querySelectorAll('[data-tab]');
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });
  }

  async loadUserData() {
    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/settings', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to load settings');

      const data = await response.json();

      if (data.success) {
        this.populateForm(data.data);
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Settings load error:', error);
      window.EliteApp.showNotification('Failed to load settings', 'error');
      window.EliteApp.hideLoading();
    }
  }

  populateForm(data) {
    const { profile, preferences } = data;

    if (profile) {
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const phoneInput = document.getElementById('phone');
      const addressInput = document.getElementById('address');

      if (nameInput) nameInput.value = profile.name || '';
      if (emailInput) emailInput.value = profile.email || '';
      if (phoneInput) phoneInput.value = profile.phone || '';
      if (addressInput) addressInput.value = profile.address || '';
    }

    if (preferences) {
      const emailNotif = document.getElementById('email-notifications');
      const smsNotif = document.getElementById('sms-notifications');
      const darkMode = document.getElementById('dark-mode');
      const language = document.getElementById('language');

      if (emailNotif) emailNotif.checked = preferences.emailNotifications ?? true;
      if (smsNotif) smsNotif.checked = preferences.smsNotifications ?? false;
      if (darkMode) darkMode.checked = preferences.darkMode ?? false;
      if (language) language.value = preferences.language ?? 'en';
    }
  }

  switchTab(tab) {
    this.activeTab = tab;

    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
      content.classList.add('hidden');
    });

    const activeContent = document.getElementById(`${tab}-tab`);
    if (activeContent) {
      activeContent.classList.remove('hidden');
    }

    const tabButtons = document.querySelectorAll('[data-tab]');
    tabButtons.forEach(btn => {
      if (btn.dataset.tab === tab) {
        btn.classList.add('border-black-900', 'text-black-900');
        btn.classList.remove('border-transparent', 'text-gray-500');
      } else {
        btn.classList.remove('border-black-900', 'text-black-900');
        btn.classList.add('border-transparent', 'text-gray-500');
      }
    });
  }

  async saveProfile() {
    if (!this.profileForm) return;

    const formData = new FormData(this.profileForm);
    const profileData = Object.fromEntries(formData.entries());

    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/settings/profile', {
        method: 'PUT',
        headers: {
          ...window.EliteApp.getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData)
      });

      const data = await response.json();

      if (data.success) {
        window.EliteApp.showNotification('Profile updated successfully', 'success');
        if (data.user) {
          window.EliteApp.user = data.user;
          localStorage.setItem('user', JSON.stringify(data.user));
        }
      } else {
        window.EliteApp.showNotification(data.error || 'Failed to update profile', 'error');
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Profile save error:', error);
      window.EliteApp.showNotification('Failed to save profile', 'error');
      window.EliteApp.hideLoading();
    }
  }

  async savePreferences() {
    const preferences = {
      emailNotifications: document.getElementById('email-notifications')?.checked ?? true,
      smsNotifications: document.getElementById('sms-notifications')?.checked ?? false,
      darkMode: document.getElementById('dark-mode')?.checked ?? false,
      language: document.getElementById('language')?.value ?? 'en'
    };

    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/settings/preferences', {
        method: 'PUT',
        headers: {
          ...window.EliteApp.getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(preferences)
      });

      const data = await response.json();

      if (data.success) {
        window.EliteApp.showNotification('Preferences saved successfully', 'success');
      } else {
        window.EliteApp.showNotification(data.error || 'Failed to save preferences', 'error');
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Preferences save error:', error);
      window.EliteApp.showNotification('Failed to save preferences', 'error');
      window.EliteApp.hideLoading();
    }
  }

  showChangePasswordModal() {
    window.EliteApp.showNotification('Opening password change form...', 'info');
  }

  async changePassword(currentPassword, newPassword, confirmPassword) {
    if (newPassword !== confirmPassword) {
      window.EliteApp.showNotification('Passwords do not match', 'error');
      return;
    }

    if (newPassword.length < 8) {
      window.EliteApp.showNotification('Password must be at least 8 characters', 'error');
      return;
    }

    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/settings/password', {
        method: 'PUT',
        headers: {
          ...window.EliteApp.getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();

      if (data.success) {
        window.EliteApp.showNotification('Password changed successfully', 'success');
      } else {
        window.EliteApp.showNotification(data.error || 'Failed to change password', 'error');
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Password change error:', error);
      window.EliteApp.showNotification('Failed to change password', 'error');
      window.EliteApp.hideLoading();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.settingsPage = new SettingsPage();
});