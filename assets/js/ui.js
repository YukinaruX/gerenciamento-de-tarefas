/* assets/js/ui.js */

// Theme Management
export function initTheme() {
  const savedTheme = localStorage.getItem('todo_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('todo_theme', newTheme);
    });
  }
}

// Modal Management
export function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    // Set focus to the first text input inside the modal, if present
    const firstInput = modal.querySelector('input:not([type="hidden"]), select, textarea');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 150);
    }
  }
}

export function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

// Bind close events on overlays and close buttons
export function setupModalTriggers() {
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });

  document.querySelectorAll('.modal-close-btn, .btn-close-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const overlay = e.target.closest('.modal-overlay');
      if (overlay) {
        closeModal(overlay.id);
      }
    });
  });
}

// Toast Notifications Management
export function showToast(title, message, type = 'info', action = null) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let actionHtml = '';
  if (action) {
    actionHtml = `<button class="toast-undo-btn">${action.text}</button>`;
  }

  toast.innerHTML = `
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
    <div class="toast-actions">
      ${actionHtml}
      <span class="toast-close">&times;</span>
    </div>
  `;

  container.appendChild(toast);

  // Trigger Action Callback (e.g. Undo delete)
  if (action) {
    const actionBtn = toast.querySelector('.toast-undo-btn');
    actionBtn.addEventListener('click', () => {
      action.callback();
      dismissToast(toast);
    });
  }

  // Bind Close Button Click
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => {
    dismissToast(toast);
  });

  // Auto Dismiss Toast
  const timeoutId = setTimeout(() => {
    dismissToast(toast);
  }, 4000);

  // Store timeoutId on the toast element in case it's manually dismissed earlier
  toast.dataset.timeoutId = timeoutId;
}

function dismissToast(toast) {
  if (toast.dataset.timeoutId) {
    clearTimeout(parseInt(toast.dataset.timeoutId, 10));
  }
  
  toast.style.animation = 'none'; // reset animation
  toast.offsetHeight; // trigger reflow
  toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  toast.style.opacity = '0';
  toast.style.transform = 'translateY(-20px)';
  
  toast.addEventListener('transitionend', () => {
    toast.remove();
  });
}
