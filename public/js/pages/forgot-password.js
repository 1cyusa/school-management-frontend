// Forgot Password Page Functionality
// Handles password recovery form submission, success state management

import AuthAPI from '../api/auth/utils.js';

class ForgotPasswordPage {
  constructor() {
    this.form = document.getElementById('forgot-password-form');
    this.emailInput = document.getElementById('email');
    this.submitBtn = document.getElementById('reset-submit');
    this.successMessage = document.getElementById('success-message');

    this.init();
  }

  init() {
    if (window.EliteApp.isAuthenticated) {
      window.location.href = '/dashboard';
      return;
    }

    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
  }

  validateEmail(email) {
    const emailRegex = /^[\w-\\.]+@([\w-]+\.)+[\w-]{2,4}$/;
    return emailRegex.test(email);
  }

  async handleSubmit(e) {
    e.preventDefault();

    const email = this.emailInput.value.trim();

    if (!email) {
      window.EliteApp.showNotification('Please enter your email address', 'warning');
      this.emailInput.focus();
      return;
    }

    if (!this.validateEmail(email)) {
      window.EliteApp.showNotification('Please enter a valid email address', 'error');
      this.emailInput.focus();
      return;
    }

    try {
      this.submitBtn.disabled = true;
      this.submitBtn.textContent = 'Sending Link...';

      const response = await AuthAPI.forgotPassword(email);

      if (response.success) {
        this.successMessage.classList.remove('opacity-0', 'pointer-events-none');
        this.successMessage.classList.add('opacity-100');
        window.EliteApp.showNotification('Check your email for recovery instructions!', 'success');
        
        // Reset form
        this.emailInput.value = '';
        this.submitBtn.textContent = 'Send Recovery Link';
        this.submitBtn.disabled = false;
      } else {
        window.EliteApp.showNotification(response.error || 'Request failed', 'error');
        this.submitBtn.disabled = false;
        this.submitBtn.textContent = 'Send Recovery Link';
      }
    } catch (error) {
      window.EliteApp.showNotification('Request failed. Please check your connection.', 'error');
      this.submitBtn.disabled = false;
      this.submitBtn.textContent = 'Send Recovery Link';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ForgotPasswordPage();
});

