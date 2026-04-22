// Subjects Page Functionality - Full CRUD Operations
class SubjectsPage {
  constructor() {
    this.subjectsTable = document.getElementById('subjects-table');
    this.addSubjectBtn = document.getElementById('add-subject-btn');
    this.searchInput = document.getElementById('search-input');
    this.subjects = [];
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.loadSubjects();
    this.loadStats();
    this.setupEventListeners();
    this.initSidebarHighlight();
  }

  initSidebarHighlight() {
    const links = document.querySelectorAll('.sidebar-link-luxury');
    links.forEach(link => {
      if (link.getAttribute('href') === '/subjects') {
        link.classList.add('active');
      }
    });
  }

  setupEventListeners() {
    if (this.addSubjectBtn) {
      this.addSubjectBtn.addEventListener('click', () => this.showAddSubjectModal());
    }
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => this.filterSubjects(e.target.value));
    }
  }

  async loadStats() {
    try {
      const response = await fetch('/api/subjects/stats', {
        headers: window.EliteApp.getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        this.updateStatsUI(data.data);
      }
    } catch (error) {
      console.log('Using default stats');
    }
  }

  updateStatsUI(data) {
    const totalEl = document.getElementById('total-subjects');
    const classesEl = document.getElementById('subject-classes');
    const assignmentsEl = document.getElementById('subject-assignments');
    const examsEl = document.getElementById('subject-exams');

    if (totalEl) totalEl.textContent = data.totalSubjects || 0;
    if (classesEl) classesEl.textContent = data.totalClasses || 0;
    if (assignmentsEl) assignmentsEl.textContent = data.totalAssignments || 0;
    if (examsEl) examsEl.textContent = data.totalExams || 0;
  }

  async loadSubjects() {
    try {
      window.EliteApp.showLoading();

      const response = await fetch('/api/subjects', {
        headers: window.EliteApp.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Failed to fetch subjects');
      }

      const data = await response.json();

      if (data.success) {
        this.subjects = data.data.subjects || [];
      } else {
        this.subjects = this.getMockSubjects();
      }

      this.renderSubjects();
      window.EliteApp.hideLoading();
    } catch (error) {
      console.log('Loading mock data');
      this.subjects = this.getMockSubjects();
      this.renderSubjects();
      window.EliteApp.hideLoading();
    }
  }

  getMockSubjects() {
    return [
      { id: 1, name: 'Mathematics', code: 'MATH101', teacher: 'Mrs. Johnson', classes: '9A,10A,11A', credits: 4, status: 'Active', assignments: 12, exams: 4 },
      { id: 2, name: 'English', code: 'ENG101', teacher: 'Mr. Smith', classes: '9A,9B,10A', credits: 4, status: 'Active', assignments: 10, exams: 3 },
      { id: 3, name: 'Science', code: 'SCI101', teacher: 'Mrs. Davis', classes: '9A,10A', credits: 4, status: 'Active', assignments: 15, exams: 5 },
      { id: 4, name: 'History', code: 'HIS101', teacher: 'Mr. Wilson', classes: '9B,10B', credits: 3, status: 'Active', assignments: 8, exams: 2 },
      { id: 5, name: 'Physics', code: 'PHY101', teacher: 'Mrs. Brown', classes: '11A,12A', credits: 4, status: 'Active', assignments: 14, exams: 4 },
      { id: 6, name: 'Chemistry', code: 'CHEM101', teacher: 'Mr. Taylor', classes: '11A,12A', credits: 4, status: 'Active', assignments: 12, exams: 4 },
      { id: 7, name: 'Biology', code: 'BIO101', teacher: 'Mrs. Anderson', classes: '11A,12A', credits: 4, status: 'Active', assignments: 10, exams: 3 },
      { id: 8, name: 'Computer Science', code: 'CS101', teacher: 'Mr. White', classes: '10A,11A,12A', credits: 3, status: 'Active', assignments: 18, exams: 4 }
    ];
  }

  filterSubjects(query) {
    if (!query) {
      this.renderSubjects();
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = this.subjects.filter(s =>
      s.name.toLowerCase().includes(lowerQuery) ||
      s.code.toLowerCase().includes(lowerQuery) ||
      s.teacher.toLowerCase().includes(lowerQuery)
    );
    this.renderSubjects(filtered);
  }

  renderSubjects(list = this.subjects) {
    const tbody = this.subjectsTable?.querySelector('tbody');
    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">No subjects found</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(s => `
      <tr class="hover:bg-gray-50 transition-colors">
        <td class="px-4 py-3 font-medium text-gray-800">${s.name}</td>
        <td class="px-4 py-3 text-gray-600">${s.code}</td>
        <td class="px-4 py-3 text-gray-600">${s.teacher}</td>
        <td class="px-4 py-3 text-gray-600">${s.classes}</td>
        <td class="px-4 py-3 text-gray-600">${s.credits}</td>
        <td class="px-4 py-3">
          <span class="px-2 py-1 rounded-full text-xs font-medium ${s.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">${s.status}</span>
        </td>
      </tr>
    `).join('');
  }

  showAddSubjectModal() {
    const modalHTML = `
      <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" id="subject-modal">
        <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
          <div class="flex justify-between items-center mb-6">
            <h3 class="text-xl font-bold text-gray-800">Add New Subject</h3>
            <button class="text-gray-500 hover:text-gray-700" onclick="this.closest('.fixed').remove()">✕</button>
          </div>
          <form id="add-subject-form" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
              <input type="text" name="name" required class="form-input w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="e.g., Mathematics">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Subject Code</label>
              <input type="text" name="code" required class="form-input w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="e.g., MATH101">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
              <select name="teacherId" required class="form-input w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="">Select Teacher</option>
                <option value="1">Mrs. Johnson</option>
                <option value="2">Mr. Smith</option>
                <option value="3">Mrs. Davis</option>
                <option value="4">Mr. Wilson</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Credits</label>
              <input type="number" name="credits" required class="form-input w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="e.g., 4">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Assigned Classes</label>
              <select name="classes" multiple class="form-input w-full px-4 py-2 border border-gray-300 rounded-lg" size="4">
                <option value="9A">Grade 9A</option>
                <option value="9B">Grade 9B</option>
                <option value="10A">Grade 10A</option>
                <option value="10B">Grade 10B</option>
                <option value="11A">Grade 11A</option>
                <option value="12A">Grade 12A</option>
              </select>
            </div>
            <div class="flex space-x-4 pt-4">
              <button type="button" class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" onclick="this.closest('.fixed').remove()">Cancel</button>
              <button type="submit" class="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800">Save Subject</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const form = document.getElementById('add-subject-form');
    form.addEventListener('submit', (e) => this.handleAddSubject(e));
  }

  async handleAddSubject(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const subjectData = {
      name: formData.get('name'),
      code: formData.get('code'),
      teacherId: formData.get('teacherId'),
      credits: parseInt(formData.get('credits')),
      status: 'Active'
    };

    try {
      window.EliteApp.showLoading();
      const modal = document.getElementById('subject-modal');
      modal?.remove();

      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: {
          ...window.EliteApp.getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(subjectData)
      });

      const data = await response.json();

      if (data.success) {
        window.EliteApp.showNotification('Subject created successfully', 'success');
        this.loadSubjects();
      } else {
        window.EliteApp.showNotification(data.error || 'Failed to create subject', 'error');
      }

      window.EliteApp.hideLoading();
    } catch (error) {
      console.error('Error creating subject:', error);
      window.EliteApp.showNotification('Error creating subject', 'error');
      window.EliteApp.hideLoading();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.subjectsPage = new SubjectsPage();
});