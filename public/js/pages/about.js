// About Page Functionality
// Handles page interactions and animations

class AboutPage {
  constructor() {
    this.init();
  }

  init() {
    this.initScrollAnimations();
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

    // Observe elements
    document.querySelectorAll('.animate-fade-in-scale, .animate-slide-in-up').forEach(el => {
      observer.observe(el);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new AboutPage();
});
