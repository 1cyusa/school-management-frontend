// Messages Page Functionality
class MessagesPage {
  constructor() {
    this.conversationsList = document.getElementById('conversations-list');
    this.newMessageBtn = document.getElementById('new-message-btn');
    this.conversations = [];
    this.init();
  }

  init() {
    if (!window.EliteApp.isAuthenticated) { window.location.href = '/login'; return; }
    this.loadConversations();
    this.setupEventListeners();
  }

  setupEventListeners() {
    if (this.newMessageBtn) this.newMessageBtn.addEventListener('click', () => window.EliteApp.showNotification('Opening compose message...', 'info'));
  }

  loadConversations() {
    this.conversations = [
      { id: 1, name: 'Principal Anderson', role: 'Admin', lastMessage: 'Please review the meeting notes', time: '10 min ago', unread: 2 },
      { id: 2, name: 'Mrs. Johnson', role: 'Teacher', lastMessage: 'Thank you for the update', time: '1 hour ago', unread: 0 },
      { id: 3, name: 'Parent Group', role: 'Parents', lastMessage: 'Question about homework', time: '2 hours ago', unread: 5 },
      { id: 4, name: 'Mr. Smith', role: 'Teacher', lastMessage: 'Exam schedule confirmed', time: 'Yesterday', unread: 0 }
    ];
    this.renderConversations();
  }

  renderConversations() {
    if (!this.conversationsList) return;
    this.conversationsList.innerHTML = this.conversations.map(c => `
      <div class="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 cursor-pointer" onclick="window.messagesPage.selectConversation(${c.id})">
        <div class="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-700 font-bold">${c.name.charAt(0)}</div>
        <div class="flex-grow">
          <div class="flex justify-between">
            <span class="font-medium text-gray-800">${c.name}</span>
            <span class="text-xs text-gray-500">${c.time}</span>
          </div>
          <p class="text-sm text-gray-500 truncate">${c.lastMessage}</p>
        </div>
        ${c.unread > 0 ? `<span class="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">${c.unread}</span>` : ''}
      </div>
    `).join('');
  }

  selectConversation(id) {
    window.EliteApp.showNotification('Opening conversation...', 'info');
  }
}
document.addEventListener('DOMContentLoaded', () => { window.messagesPage = new MessagesPage(); });