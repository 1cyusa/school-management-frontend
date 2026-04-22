// Finance Page Functionality
class FinancePage {
  constructor() {
    this.transactionsTable = document.getElementById('transactions-table');
    this.createInvoiceBtn = document.getElementById('create-invoice-btn');
    this.transactions = [];
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    this.loadTransactions();
    this.setupEventListeners();
    this.initSidebarHighlight();
  }

  initSidebarHighlight() {
    const links = document.querySelectorAll('.sidebar-link-luxury');
    links.forEach(link => {
      if (link.getAttribute('href') === '/finance') {
        link.classList.add('active');
      }
    });
  }

  setupEventListeners() {
    if (this.createInvoiceBtn) {
      this.createInvoiceBtn.addEventListener('click', () => this.showCreateInvoiceModal());
    }
  }

  loadTransactions() {
    this.transactions = [
      { id: 1, student: 'Emma Johnson', feeType: 'Term Fee', amount: 400, date: '2026-04-20', status: 'Paid' },
      { id: 2, student: 'Liam Smith', feeType: 'Monthly', amount: 100, date: '2026-04-19', status: 'Paid' },
      { id: 3, student: 'Olivia Brown', feeType: 'Yearly', amount: 1200, date: '2026-04-18', status: 'Pending' },
      { id: 4, student: 'Noah Davis', feeType: 'Transport', amount: 150, date: '2026-04-17', status: 'Paid' },
      { id: 5, student: 'Ava Wilson', feeType: 'Term Fee', amount: 400, date: '2026-04-16', status: 'Overdue' }
    ];
    this.renderTransactions();
  }

  renderTransactions() {
    const tbody = this.transactionsTable?.querySelector('tbody');
    if (!tbody) return;

    tbody.innerHTML = this.transactions.map(t => `
      <tr class="hover:bg-gray-50">
        <td class="px-4 py-3 font-medium text-gray-800">${t.student}</td>
        <td class="px-4 py-3 text-gray-600">${t.feeType}</td>
        <td class="px-4 py-3 text-gray-800">$${t.amount}</td>
        <td class="px-4 py-3 text-gray-600">${t.date}</td>
        <td class="px-4 py-3">
          <span class="px-2 py-1 rounded-full text-xs font-medium ${
            t.status === 'Paid' ? 'bg-green-100 text-green-800' :
            t.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }">${t.status}</span>
        </td>
      </tr>
    `).join('');
  }

  showCreateInvoiceModal() {
    window.EliteApp.showNotification('Opening invoice form...', 'info');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.financePage = new FinancePage();
});