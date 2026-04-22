// Library Page Functionality
class LibraryPage {
  constructor() {
    this.booksTable = document.getElementById('books-table');
    this.addBookBtn = document.getElementById('add-book-btn');
    this.books = [];
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) { window.location.href = '/login'; return; }
    this.loadBooks();
    this.setupEventListeners();
    this.initSidebarHighlight();
  }

  initSidebarHighlight() {
    document.querySelectorAll('.sidebar-link-luxury').forEach(link => {
      if (link.getAttribute('href') === '/library') link.classList.add('active');
    });
  }

  setupEventListeners() {
    if (this.addBookBtn) this.addBookBtn.addEventListener('click', () => window.EliteApp.showNotification('Opening book form...', 'info'));
  }

  loadBooks() {
    this.books = [
      { id: 1, isbn: '978-0-123456-78-9', title: 'Introduction to Mathematics', author: 'John Smith', category: 'Math', status: 'Available' },
      { id: 2, isbn: '978-0-234567-89-0', title: 'World History Vol. 1', author: 'Jane Doe', category: 'History', status: 'Issued' },
      { id: 3, isbn: '978-0-345678-90-1', title: 'Physics Fundamentals', author: 'Albert Einstein', category: 'Science', status: 'Available' }
    ];
    this.renderBooks();
  }

  renderBooks() {
    const tbody = this.booksTable?.querySelector('tbody');
    if (!tbody) return;
    tbody.innerHTML = this.books.map(b => `<tr class="hover:bg-gray-50"><td class="px-4 py-3 text-gray-600">${b.isbn}</td><td class="px-4 py-3 font-medium text-gray-800">${b.title}</td><td class="px-4 py-3 text-gray-600">${b.author}</td><td class="px-4 py-3 text-gray-600">${b.category}</td><td class="px-4 py-3"><span class="px-2 py-1 rounded-full text-xs ${b.status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">${b.status}</span></td></tr>`).join('');
  }
}
document.addEventListener('DOMContentLoaded', () => { window.libraryPage = new LibraryPage(); });