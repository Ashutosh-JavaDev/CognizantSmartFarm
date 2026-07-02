/* ============================================================
   SmartFarm - script.js
   Theme toggle (light/dark), navbar, sidebar behavior
   ============================================================ */

(function () {
  'use strict';

  /* ---- 1. Theme Management ---- */
  const THEME_KEY = 'sf_theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    const icon = document.getElementById('themeIcon');
    const label = document.getElementById('themeLabel');
    if (theme === 'dark') {
      if (icon) icon.className = 'bi bi-sun-fill';
      if (label) label.textContent = 'Light Mode';
    } else {
      if (icon) icon.className = 'bi bi-moon-fill';
      if (label) label.textContent = 'Dark Mode';
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  /* ---- 2. Active Nav Highlighting ---- */
  function setActiveNav() {
    const current = window.location.pathname.split('/').pop();
    document.querySelectorAll('.nav-link, .sidebar-nav .nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href && href.split('/').pop() === current) {
        link.classList.add('active');
      }
    });
  }

  /* ---- 3. Smooth Scroll for Anchors ---- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ---- 4. Stats Counter Animation (Landing) ---- */
  function animateCounters() {
    const counters = document.querySelectorAll('.counter-num');
    if (!counters.length) return;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10);
          const duration = 1500;
          const step = target / (duration / 16);
          let current = 0;
          const timer = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(timer); }
            el.textContent = Math.floor(current).toLocaleString() + (el.getAttribute('data-suffix') || '');
          }, 16);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  /* ---- 5. Toast Notification Helper ---- */
  window.showToast = function (message, type = 'success') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.style.cssText = 'position:fixed;top:80px;right:20px;z-index:9999;';
      document.body.appendChild(container);
    }
    const id = 'toast_' + Date.now();
    const bg = type === 'success' ? '#2d7a3a' : type === 'error' ? '#dc3545' : '#f0a500';
    container.insertAdjacentHTML('beforeend', `
      <div id="${id}" class="toast align-items-center show" role="alert"
           style="background:${bg};color:#fff;min-width:280px;border-radius:12px;margin-bottom:8px;">
        <div class="d-flex">
          <div class="toast-body fw-500">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto"
                  onclick="document.getElementById('${id}').remove()"></button>
        </div>
      </div>`);
    setTimeout(() => { const t = document.getElementById(id); if (t) t.remove(); }, 4000);
  };

  /* ---- 6. Sidebar Toggle (Mobile offcanvas) ---- */
  function initSidebarToggle() {
    const toggleBtn = document.getElementById('sidebarToggleBtn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const offcanvasEl = document.getElementById('sidebarOffcanvas');
        if (offcanvasEl) {
          const bsOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl);
          bsOffcanvas.toggle();
        }
      });
    }
  }

  /* ---- 7. Logout ---- */
  window.logout = function () {
    localStorage.removeItem('sf_user');
    localStorage.removeItem('sf_role');
    window.location.href = '../login.html';
  };

  window.logoutFromRoot = function () {
    localStorage.removeItem('sf_user');
    localStorage.removeItem('sf_role');
    window.location.href = 'login.html';
  };

  /* ---- Init ---- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setActiveNav();
    initSmoothScroll();
    animateCounters();
    initSidebarToggle();

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  });

})();
