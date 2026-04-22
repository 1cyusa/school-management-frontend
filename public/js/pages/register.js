// Register Page Functionality
// Handles registration form, password strength, role selection, validation

import AuthAPI from '../api/auth/utils.js';

class RegisterPage {
  constructor() {
    this.form = document.getElementById('register-form');
    this.firstNameInput = document.getElementById('first-name');
    this.lastNameInput = document.getElementById('last-name');
    this.emailInput = document.getElementById('email');
    this.passwordInput = document.getElementById('password');
    this.confirmPasswordInput = document.getElementById('confirm-password');
    this.roleSelect = document.getElementById('role');
    this.termsCheckbox = document.getElementById('terms');
    this.submitBtn = document.getElementById('register-submit');
    this.passwordStrength = document.getElementById('password-strength');

    this.init();
  }

  init() {
    if (window.EliteApp.isAuthenticated) {
      window.location.href = '/dashboard';
      return;
    }

    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    this.passwordInput.addEventListener('input', () => this.updatePasswordStrength());
    this.confirmPasswordInput.addEventListener('input', () => this.validateConfirmPassword());
    
    // Initialize password strength
    this.updatePasswordStrength();
  }

  updatePasswordStrength() {
    const password = this.passwordInput.value;
    const strength = this.calculatePasswordStrength(password);
    const strengthBar = this.passwordStrength.querySelector('.strength-bar');
    const strengthText = this.passwordStrength.querySelector('.strength-text');

    strengthBar.className = `strength-bar h-2 rounded-full bg-gradient-to-r transition-all duration-300 ${
      strength.color
    }`;
    strengthBar.style.width = `${strength.score * 25}%`;
    strengthText.textContent = strength.label;
  }

  calculatePasswordStrength(password) {
    let score = 0;
    let requirements = [];

    if (password.length >= 8) {
      score += 0.25;
      requirements.push('length');
    }
    if (/[a-z]/.test(password)) {
      score += 0.125;
      requirements.push('lowercase');
    }
    if (/[A-Z]/.test(password)) {
      score += 0.125;
      requirements.push('uppercase');
    }
    if (/\\d/.test(password)) {
      score += 0.125;
      requirements.push('number');
    }
    if (/[^a-zA-Z0-9]/.test(password)) {
      score += 0.25;
      requirements.push('special');
    }

    const strengthLevels = [
      { label: 'Weak', color: 'from-red-500 to-red-600', score: 0.25 },
      { label: 'Fair', color: 'from-yellow-500 to-yellow-600', score: 0.5 },
      { label: 'Good', color: 'from-blue-500 to-blue-600', score: 0.75 },
      { label: 'Strong', color: 'from-green-500 to-green-600', score: 1 }
    ];

    const level = strengthLevels.find(l => score >= l.score) || strengthLevels[0];
    
    return {
      score,
      label: level.label,
      color: level.color
    };
  }

  validateConfirmPassword() {
    const password = this.passwordInput.value;
    const confirm = this.confirmPasswordInput.value;

    if (confirm && password !== confirm) {
      this.confirmPasswordInput.classList.add('border-red-500');
      this.confirmPasswordInput.classList.remove('border-gray-300', 'focus:border-gray-600');
    } else {
      this.confirmPasswordInput.classList.remove('border-red-500');
      this.confirmPasswordInput.classList.add('border-gray-300', 'focus:border-gray-600');
    }
  }

  validateForm() {
    const email = this.emailInput.value.trim();
    const password = this.passwordInput.value;
    const confirmPassword = this.confirmPasswordInput.value;
    const name = `${this.firstNameInput.value.trim()} ${this.lastNameInput.value.trim()}`.trim();
    const role = this.roleSelect.value;
    const terms = this.termsCheckbox.checked;

    const errors = [];

    if (!name) errors.push('Name is required');
    if (!email || !/^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$/.test(email)) errors.push('Valid email required');
    if (!password || password.length < 8) errors.push('Password must be 8+ characters');
    if (password !== confirmPassword) errors.push('Passwords must match');
    if (!role) errors.push('Please select role');
    if (!terms) errors.push('Terms must be accepted');

    return { valid: errors.length === 0, errors };
  }

  async handleSubmit(e) {
    e.preventDefault();

    const validation = this.validateForm();
    if (!validation.valid) {
      window.EliteApp.showNotification(validation.errors[0], 'error');
      return;
    }

    const formData = {
      firstName: this.firstNameInput.value.trim(),
      lastName: this.lastNameInput.value.trim(),
      email: this.emailInput.value.trim(),
      password: this.passwordInput.value,
      role: this.roleSelect.value
    };

    try {
      this.submitBtn.disabled = true;
      this.submitBtn.innerHTML = '<div class="spinner-luxury inline-block mr-2"></div>Creating Account...';

      const response = await AuthAPI.register(
        formData.firstName,
        formData.lastName,
        formData.email,
        formData.password,
        formData.role
      );

      if (response.success) {
        window.EliteApp.showNotification(`Account created successfully! Welcome ${response.user.name}! Please return to the login page to sign in.`, 'success');
        setTimeout(() => {
          window.location.href = '/login';
        }, 5000);

      } else {
        window.EliteApp.showNotification(response.error || 'Registration failed', 'error');
      }
    } catch (error) {
      window.EliteApp.showNotification('Registration failed. Please try again.', 'error');
    } finally {
      this.submitBtn.disabled = false;
      this.submitBtn.textContent = 'Create Account';
    }
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new RegisterPage();
});

