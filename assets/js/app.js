/* assets/js/app.js */
import { getActiveSession } from './storage.js';
import { initTheme, setupModalTriggers } from './ui.js';
import { initAuth } from './auth.js';
import { renderDashboard } from './dashboard.js';
import { initTasks, renderTasks } from './tasks.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Theme (Light/Dark)
  initTheme();
  
  // 2. Setup Modals close triggers
  setupModalTriggers();

  // Application State
  let currentUser = getActiveSession();

  // DOM Views references
  const authSection = document.getElementById('auth-view');
  const appSection = document.getElementById('app-view');
  
  // Main view content tabs
  const views = {
    'dashboard-view': document.getElementById('dashboard-view'),
    'tasks-view': document.getElementById('tasks-view')
  };

  // Nav Items
  const navItems = document.querySelectorAll('.nav-item[data-view]');
  const sidebar = document.getElementById('sidebar');
  const menuBtn = document.getElementById('menu-btn');
  const overlay = document.getElementById('mobile-overlay');

  // Mobile menu events
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      if (overlay) overlay.style.display = 'block';
    });
  }

  const closeMobileSidebar = () => {
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.style.display = 'none';
  };

  if (overlay) {
    overlay.addEventListener('click', closeMobileSidebar);
  }

  // Navigation controller
  const navigateTo = (viewId) => {
    // Hide all views
    Object.keys(views).forEach(key => {
      if (views[key]) views[key].classList.remove('active');
    });

    // Show selected view
    if (views[viewId]) {
      views[viewId].classList.add('active');
    }

    // Update nav active status
    navItems.forEach(item => {
      if (item.getAttribute('data-view') === viewId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Close mobile menu
    closeMobileSidebar();

    // Trigger rendering details
    if (currentUser) {
      if (viewId === 'dashboard-view') {
        renderDashboard(currentUser.id);
      } else if (viewId === 'tasks-view') {
        // Read view preference (grid/list) and render
        const viewPref = localStorage.getItem('todo_view_preference') || 'grid';
        renderTasks(currentUser.id, viewPref);
      }
    }
  };

  // Setup sidebar navigation clicks
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = item.getAttribute('data-view');
      navigateTo(targetView);
    });
  });

  // User Profile Render
  const updateUserProfileDOM = (user) => {
    if (!user) return;
    
    // User profile tags
    const profileName = document.getElementById('profile-name-text');
    const profileRole = document.getElementById('profile-role-text');
    const avatar = document.getElementById('avatar-text');
    
    if (profileName) profileName.textContent = user.name;
    if (profileRole) profileRole.textContent = `@${user.username}`;
    if (avatar) {
      // Get initials (up to 2 letters)
      const names = user.name.split(' ');
      const initials = names.map(n => n[0]).slice(0, 2).join('').toUpperCase();
      avatar.textContent = initials || 'U';
    }
  };

  // App Layout Controller
  const showAppLayout = (user) => {
    currentUser = user;
    updateUserProfileDOM(user);

    authSection.style.display = 'none';
    appSection.style.display = 'grid'; // Grid defined in base.css dashboard-layout
    
    // Initialize task handlers
    initTasks(user.id, () => {
      // Callback when task actions happen (e.g. CRUD save) -> triggers data sync
      if (views['dashboard-view'].classList.contains('active')) {
        renderDashboard(user.id);
      }
    });

    // Navigate to default view (Dashboard)
    navigateTo('dashboard-view');
  };

  const showAuthLayout = () => {
    currentUser = null;
    appSection.style.display = 'none';
    authSection.style.display = 'flex'; // Flex layout centered
    
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) loginForm.classList.add('active');
    if (registerForm) registerForm.classList.remove('active');
  };

  // 3. Initialize Authentication handlers
  initAuth(
    (user) => showAppLayout(user), // Success Callback
    () => showAuthLayout()         // Logout Callback
  );

  // 4. Listen to global state updates (e.g., status checklist changes from other sections)
  document.addEventListener('taskStateChanged', () => {
    if (currentUser) {
      if (views['dashboard-view'].classList.contains('active')) {
        renderDashboard(currentUser.id);
      }
    }
  });

  // Check initial login session
  if (currentUser) {
    showAppLayout(currentUser);
  } else {
    showAuthLayout();
  }
});
