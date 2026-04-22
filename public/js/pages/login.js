// Login Page Functionality
// Handles login form submission, password visibility, demo credentials validation

class LoginPage {
  constructor() {
    this.form = document.getElementById('login-form');
    this.emailInput = document.getElementById('email');
    this.passwordInput = document.getElementById('password');
    this.submitBtn = document.getElementById('login-submit');
    this.rememberMe = document.getElementById('remember-me');

    this.init();
  }

  init() {
    if (window.EliteApp.isAuthenticated) {
      window.location.href = '/dashboard';
      return;
    }

    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    this.passwordInput.addEventListener('input', () => this.togglePasswordVisibility());
    
    // Demo credential auto-fill
    this.initDemoFill();
  }

  initDemoFill() {
    // Auto-fill demo credentials when clicking the credentials box
    const demoBox = document.querySelector('.bg-white\\/10.backdrop-blur-sm');
    if (demoBox) {
      demoBox.addEventListener('click', () => {
        this.emailInput.value = 'cangebrunain@gmail.com';
        this.passwordInput.value = '12345678';
        this.passwordInput.focus();
      });
    }
  }

  async handleSubmit(e) {
    e.preventDefault();

    const email = this.emailInput.value.trim();
    const password = this.passwordInput.value;

    if (!email || !password) {
      window.EliteApp.showNotification('Please enter email and password', 'error');
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Save auth token and user data
      window.EliteApp.saveAuth(data.token, data.user);
      window.EliteApp.showNotification('Login successful! Redirecting...', 'success');
      
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 500);
    } catch (error) {
      window.EliteApp.showNotification(error.message, 'error');
    }
  }

  togglePasswordVisibility() {
    const toggleIcon = this.passwordInput.parentElement.querySelector('.toggle-password');
    if (!toggleIcon) return;

    toggleIcon.addEventListener('click', () => {
      const type = this.passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      this.passwordInput.setAttribute('type', type);
      toggleIcon.textContent = type === 'password' ? '👁️' : '🙈';
    });
  }
}

// Initialize when DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  new LoginPage();
});

