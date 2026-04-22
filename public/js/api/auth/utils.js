// Auth API Utilities - School Management System
// Wrapper for all authentication API calls

import { apiFetch } from '../../app.js';

class AuthAPI {
  static async login(email, password) {
    const response = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (response.success) {
      window.EliteApp.saveAuth(response.token, response.user);
    }

    return response;
  }

  static async register(firstName, lastName, email, password, role) {
    const name = `${firstName} ${lastName}`.trim();
    const response = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    });

    if (response.success) {
      window.EliteApp.saveAuth(response.token, response.user);
    }

    return response;
  }

  static async forgotPassword(email) {
    return await apiFetch('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  }

  static async logout() {
    return await apiFetch('/api/auth/logout', {
      method: 'POST'
    });
  }

  static async getProfile() {
    return await apiFetch('/api/profile');
  }

  static async updateProfile(updates) {
    return await apiFetch('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  // Helper methods
  static isAuthenticated() {
    return !!window.EliteApp?.token;
  }

  static getCurrentUser() {
    return window.EliteApp?.user;
  }

  static getRole() {
    return window.EliteApp?.user?.role;
  }

  static isAdmin() {
    return this.getRole() === 'admin';
  }

  static isTeacher() {
    return ['admin', 'teacher'].includes(this.getRole());
  }
}

export default AuthAPI;

