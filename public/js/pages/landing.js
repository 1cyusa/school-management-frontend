// Landing Page Functionality
// Handles animations, scroll effects, auth status display, CTA interactions

class LandingPage {
  constructor() {
    this.heroBtn = document.querySelector('.hero-luxury .btn-luxury');
    this.features = document.querySelectorAll('.feature-luxury');
    
    this.init();
  }

  init() {
    if (window.EliteApp.isAuthenticated) {
      const dashboardLink = document.querySelector('a[href="/dashboard"]');
      if (dashboardLink) {
        dashboardLink.classList.add('animate-pulse');
        dashboardLink.textContent = 'Go to Dashboard';
      }
    }

    this.initScrollAnimations();
    this.initHeroInteractions();
    this.initFeatureHoverEffects();
    this.initChatWidget();
  }

  initChatWidget() {
    const chatToggle = document.getElementById('chat-toggle');
    const chatWidget = document.getElementById('chat-widget');
    const chatClose = document.getElementById('chat-close');

    if (chatToggle && chatWidget) {
      chatToggle.addEventListener('click', () => {
        chatWidget.classList.toggle('hidden');
      });
    }

    if (chatClose && chatWidget) {
      chatClose.addEventListener('click', () => {
        chatWidget.classList.add('hidden');
      });
    }
  }

  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('animate-slide-in-up');
          }, index * 100);
        }
      });
    }, { threshold: 0.1 });

    this.features.forEach(feature => observer.observe(feature));
    document.querySelectorAll('.stat-card-luxury, .testimonial-card').forEach(card => observer.observe(card));
  }

  initHeroInteractions() {
    if (this.heroBtn) {
      this.heroBtn.addEventListener('mouseenter', () => {
        this.heroBtn.style.transform = 'scale(1.05)';
      });
      
      this.heroBtn.addEventListener('mouseleave', () => {
        this.heroBtn.style.transform = 'scale(1)';
      });
    }
  }

  initFeatureHoverEffects() {
    this.features.forEach(feature => {
      feature.addEventListener('mouseenter', () => {
        feature.style.transform = 'translateY(-10px)';
      });
      
      feature.addEventListener('mouseleave', () => {
        feature.style.transform = 'translateY(0)';
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new LandingPage();
});

