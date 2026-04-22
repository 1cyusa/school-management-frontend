// Dashboard Page Functionality
// Handles charts (Chart.js), stats fetching, sidebar navigation, activity feed

class DashboardPage {
  constructor() {
    this.sidebarLinks = document.querySelectorAll('.sidebar-link-luxury');
    this.statsElements = {
      students: document.getElementById('total-students'),
      classes: document.getElementById('active-classes'),
      attendance: document.getElementById('attendance-rate'),
      grade: document.getElementById('avg-grade')
    };
    this.chartCanvases = {
      attendance: document.getElementById('attendance-chart'),
      grade: document.getElementById('grade-chart'),
      enrollment: document.getElementById('enrollment-chart')
    };

    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.initSidebar();
    this.initAddNewButton();
    this.loadStats();
    this.initCharts();
    this.loadRecentActivity();
  }

  initAddNewButton() {
    const addNewBtn = document.querySelector('.btn-luxury');
    if (addNewBtn && addNewBtn.textContent.includes('Add New')) {
      addNewBtn.addEventListener('click', () => this.showAddNewModal());
    }
  }

  showAddNewModal() {
    const existingModal = document.getElementById('add-new-modal');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.id = 'add-new-modal';
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl p-6 w-full max-w-md animate-fade-in-scale shadow-2xl">
        <h2 class="text-2xl font-bold mb-6 text-gray-800">Add New</h2>
        <div class="space-y-3">
          <a href="/students" class="block p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
            <span class="text-2xl mr-3">👨‍🎓</span>
            <span class="font-medium text-gray-800">Student</span>
          </a>
          <a href="/teachers" class="block p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors">
            <span class="text-2xl mr-3">👨‍🏫</span>
            <span class="font-medium text-gray-800">Teacher</span>
          </a>
          <a href="/classes" class="block p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors">
            <span class="text-2xl mr-3">📚</span>
            <span class="font-medium text-gray-800">Class</span>
          </a>
          <a href="/subjects" class="block p-4 bg-yellow-50 hover:bg-yellow-100 rounded-xl transition-colors">
            <span class="text-2xl mr-3">📖</span>
            <span class="font-medium text-gray-800">Subject</span>
          </a>
        </div>
        <button onclick="document.getElementById('add-new-modal').remove()" class="mt-6 w-full py-3 bg-gray-200 hover:bg-gray-300 rounded-xl transition-colors text-gray-700 font-medium">
          Cancel
        </button>
      </div>
    `;

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    document.body.appendChild(modal);
  }

  initSidebar() {
    this.sidebarLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        this.sidebarLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        const targetSection = link.getAttribute('href');
        if (targetSection === '#overview') {
          // Overview already active
        }
        // Add more section logic here
      });
    });
  }

  async loadStats() {
    try {
      const response = await fetch('/api/dashboard/stats', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to fetch stats');

      const data = await response.json();
      
      if (data.success && this.statsElements.students) {
        this.statsElements.students.textContent = data.data.totalStudents.toLocaleString();
        this.statsElements.classes.textContent = data.data.totalClasses;
        this.statsElements.attendance.textContent = data.data.averageAttendance + '%';
        this.statsElements.grade.textContent = data.data.averageGPA;
      }
    } catch (error) {
      console.error('Stats load error:', error);
      window.EliteApp.showNotification('Failed to load statistics', 'error');
    }
  }

  async initCharts() {
    try {
      const response = await fetch('/api/dashboard/charts', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to fetch chart data');

      const data = await response.json();
      
      if (data.success) {
        this.createAttendanceChart(data.data.attendanceTrend);
        this.createGradeChart(data.data.gradeDistribution);
        this.createEnrollmentChart(data.data.enrollmentByGrade);
      }
    } catch (error) {
      console.error('Charts init error:', error);
      window.EliteApp.showNotification('Charts unavailable', 'warning');
    }
  }

  createAttendanceChart(data) {
    const ctx = this.chartCanvases.attendance?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Attendance %',
          data: data.data,
          borderColor: '#1a202c',
          backgroundColor: 'rgba(26, 32, 44, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#4a5568',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#1a202c',
            bodyColor: '#4a5568',
            borderColor: '#e2e8f0',
            borderWidth: 1
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 90,
            max: 100,
            ticks: { color: '#718096' },
            grid: { color: 'rgba(226, 232, 240, 0.3)' }
          },
          x: {
            ticks: { color: '#718096' },
            grid: { color: 'rgba(226, 232, 240, 0.3)' }
          }
        }
      }
    });
  }

  createGradeChart(data) {
    const ctx = this.chartCanvases.grade?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.labels,
        datasets: [{
          data: data.data,
          backgroundColor: [
            '#1a202c', '#2d3748', '#4a5568', '#718096', '#a0aec0'
          ],
          borderColor: '#ffffff',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#1a202c',
              padding: 20,
              usePointStyle: true
            }
          }
        }
      }
    });
  }

  createEnrollmentChart(data) {
    const ctx = this.chartCanvases.enrollment?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Students',
          data: data.data,
          backgroundColor: 'rgba(26, 32, 44, 0.8)',
          borderColor: '#1a202c',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: '#718096' },
            grid: { color: 'rgba(226, 232, 240, 0.3)' }
          },
          x: {
            ticks: { color: '#718096' },
            grid: { color: 'rgba(226, 232, 240, 0.3)' }
          }
        }
      }
    });
  }

  async loadRecentActivity() {
    // Activity loaded in stats endpoint
    // Could be expanded with separate endpoint
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DashboardPage();
});

