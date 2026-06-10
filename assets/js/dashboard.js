/* assets/js/dashboard.js */
import { getTasks } from './storage.js';

export function renderDashboard(userId) {
  const tasks = getTasks(userId);
  const totalTasks = tasks.length;
  
  // Get Today's Date in YYYY-MM-DD format (local time zone)
  const todayStr = new Date().toLocaleDateString('sv'); // sv locale returns YYYY-MM-DD

  // Filter Tasks by metrics
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length;
  
  const overdueTasks = tasks.filter(t => {
    return t.status !== 'completed' && t.dueDate && t.dueDate < todayStr;
  }).length;

  // Render Stats Card Values
  document.getElementById('stat-total-value').textContent = totalTasks;
  document.getElementById('stat-completed-value').textContent = completedTasks;
  document.getElementById('stat-pending-value').textContent = pendingTasks;
  document.getElementById('stat-overdue-value').textContent = overdueTasks;

  // Completion Rate Chart (SVG Progress Ring)
  const percent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const progressRing = document.getElementById('progress-ring-circle');
  if (progressRing) {
    // Radius of circle is 54, circumference is 2 * PI * r = 339.29
    const circumference = 339.29;
    progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    const offset = circumference - (percent / 100) * circumference;
    progressRing.style.strokeDashoffset = offset;
  }
  
  const percentText = document.getElementById('progress-percent-text');
  if (percentText) {
    percentText.textContent = `${percent}%`;
  }

  // Priority Distribution Chart
  const priorities = { high: 0, medium: 0, low: 0 };
  tasks.forEach(t => {
    if (t.status !== 'completed') {
      priorities[t.priority] = (priorities[t.priority] || 0) + 1;
    }
  });

  const totalPending = priorities.high + priorities.medium + priorities.low;
  
  const renderPriorityBar = (idPrefix, count) => {
    const barFill = document.getElementById(`${idPrefix}-bar-fill`);
    const countEl = document.getElementById(`${idPrefix}-count`);
    
    const priorityPercent = totalPending > 0 ? Math.round((count / totalPending) * 100) : 0;
    
    if (barFill) {
      // Trigger smooth transition by wrapping in setTimeout
      setTimeout(() => {
        barFill.style.width = `${priorityPercent}%`;
      }, 50);
    }
    if (countEl) {
      countEl.textContent = count;
    }
  };

  renderPriorityBar('prio-high', priorities.high);
  renderPriorityBar('prio-medium', priorities.medium);
  renderPriorityBar('prio-low', priorities.low);

  // Render Upcoming & Overdue Tasks List
  const miniList = document.getElementById('upcoming-tasks-list');
  if (miniList) {
    // Show pending tasks sorted by due date
    const pendingTasksList = tasks
      .filter(t => t.status !== 'completed')
      .sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      })
      .slice(0, 5); // display up to 5 items

    if (pendingTasksList.length === 0) {
      miniList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🎉</div>
          <div>Não há tarefas pendentes!</div>
          <p style="font-size: 0.75rem;">Você está em dia com todas as suas atividades.</p>
        </div>
      `;
    } else {
      miniList.innerHTML = pendingTasksList.map(t => {
        const isOverdue = t.dueDate && t.dueDate < todayStr;
        let dueLabel = 'Sem prazo';
        let dueClass = '';

        if (t.dueDate) {
          if (t.dueDate === todayStr) {
            dueLabel = 'Hoje';
            dueClass = 'today'; // Today visual status
          } else if (isOverdue) {
            dueLabel = `Atrasada (${formatDisplayDate(t.dueDate)})`;
            dueClass = 'overdue';
          } else {
            dueLabel = formatDisplayDate(t.dueDate);
          }
        }

        return `
          <div class="mini-task-item" data-task-id="${t.id}">
            <div class="mini-task-title-group">
              <span class="mini-task-title" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</span>
              <span class="mini-task-due ${dueClass}">
                <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                ${dueLabel}
              </span>
            </div>
            <span class="badge badge-priority-${t.priority}">${translatePriority(t.priority)}</span>
          </div>
        `;
      }).join('');

      // Add click listeners to navigate to tasks screen or focus on task when clicking
      miniList.querySelectorAll('.mini-task-item').forEach(item => {
        item.addEventListener('click', () => {
          // Trigger sidebar navigation click to tasks view
          const tasksNavItem = document.querySelector('.nav-item[data-view="tasks-view"]');
          if (tasksNavItem) {
            tasksNavItem.click();
            // Highlight this task in the main tasks screen
            setTimeout(() => {
              const taskCard = document.querySelector(`.task-card[data-id="${item.dataset.taskId}"]`);
              if (taskCard) {
                taskCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                taskCard.style.outline = '2px solid var(--primary)';
                setTimeout(() => {
                  taskCard.style.outline = 'none';
                }, 2000);
              }
            }, 300);
          }
        });
      });
    }
  }
}

// Helpers for translations and displays
function translatePriority(prio) {
  const map = { high: 'Alta', medium: 'Média', low: 'Baixa' };
  return map[prio] || prio;
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
