/* assets/js/tasks.js */
import { getTasks, saveTask, deleteTask } from './storage.js';
import { openModal, closeModal, showToast } from './ui.js';

let lastDeletedTask = null; // Memory container to support Undo operations

export function initTasks(userId, onTasksChanged) {
  const taskForm = document.getElementById('task-form');
  const addTaskBtn = document.getElementById('add-task-btn');
  const gridViewBtn = document.getElementById('grid-view-btn');
  const listViewBtn = document.getElementById('list-view-btn');
  const searchInput = document.getElementById('task-search');
  
  const filterStatus = document.getElementById('filter-status');
  const filterPriority = document.getElementById('filter-priority');
  const filterCategory = document.getElementById('filter-category');
  const sortSelect = document.getElementById('sort-tasks');

  let currentView = localStorage.getItem('todo_view_preference') || 'grid';

  // Toggle View layout
  const setViewLayout = (view) => {
    currentView = view;
    localStorage.setItem('todo_view_preference', view);
    
    if (view === 'grid') {
      gridViewBtn.classList.add('active');
      listViewBtn.classList.remove('active');
    } else {
      listViewBtn.classList.add('active');
      gridViewBtn.classList.remove('active');
    }
    renderTasks(userId, currentView);
  };

  if (gridViewBtn) gridViewBtn.addEventListener('click', () => setViewLayout('grid'));
  if (listViewBtn) listViewBtn.addEventListener('click', () => setViewLayout('list'));

  // Trigger filters
  const triggerFilterChange = () => {
    renderTasks(userId, currentView);
  };

  if (searchInput) searchInput.addEventListener('input', triggerFilterChange);
  if (filterStatus) filterStatus.addEventListener('change', triggerFilterChange);
  if (filterPriority) filterPriority.addEventListener('change', triggerFilterChange);
  if (filterCategory) filterCategory.addEventListener('change', triggerFilterChange);
  if (sortSelect) sortSelect.addEventListener('change', triggerFilterChange);

  // Add Task Button
  if (addTaskBtn) {
    addTaskBtn.addEventListener('click', () => {
      // Clear edit values
      document.getElementById('task-id').value = '';
      document.getElementById('modal-task-title').textContent = 'Nova Tarefa';
      taskForm.reset();
      
      // Default due date to today
      const todayStr = new Date().toLocaleDateString('sv');
      document.getElementById('task-due-date').value = todayStr;
      
      openModal('task-modal');
    });
  }

  // Handle Form Submit (Insert & Update)
  if (taskForm) {
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Clear errors
      taskForm.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));
      
      const id = document.getElementById('task-id').value;
      const title = document.getElementById('task-title').value.trim();
      const description = document.getElementById('task-desc').value.trim();
      const dueDate = document.getElementById('task-due-date').value;
      const priority = document.getElementById('task-priority').value;
      const category = document.getElementById('task-category').value;
      const status = document.getElementById('task-status').value;
      
      if (!title) {
        const titleInput = document.getElementById('task-title');
        const group = titleInput.closest('.form-group');
        group.classList.add('has-error');
        group.querySelector('.form-error-msg').textContent = 'O título da tarefa é obrigatório.';
        return;
      }

      const taskData = {
        title,
        description,
        dueDate,
        priority,
        category,
        status
      };

      if (id) {
        taskData.id = id;
      }

      saveTask(userId, taskData);
      closeModal('task-modal');
      taskForm.reset();
      
      showToast(
        id ? 'Tarefa atualizada' : 'Tarefa criada',
        `"${title}" foi salva com sucesso.`,
        'success'
      );
      
      renderTasks(userId, currentView);
      if (onTasksChanged) onTasksChanged();
    });
  }

  // Apply default view preference
  setViewLayout(currentView);
}

export function renderTasks(userId, viewMode = 'grid') {
  const tasksContainer = document.getElementById('tasks-container-list');
  if (!tasksContainer) return;

  const todayStr = new Date().toLocaleDateString('sv');
  const tasks = getTasks(userId);

  // Capture filter values
  const searchQuery = document.getElementById('task-search')?.value.trim().toLowerCase() || '';
  const statusFilter = document.getElementById('filter-status')?.value || 'all';
  const priorityFilter = document.getElementById('filter-priority')?.value || 'all';
  const categoryFilter = document.getElementById('filter-category')?.value || 'all';
  const sortBy = document.getElementById('sort-tasks')?.value || 'due-asc';

  // Apply filters
  let filteredTasks = tasks.filter(t => {
    // Search filter
    const matchesSearch = t.title.toLowerCase().includes(searchQuery) || 
                          t.description.toLowerCase().includes(searchQuery);
    
    // Status filter
    let matchesStatus = true;
    if (statusFilter !== 'all') {
      matchesStatus = t.status === statusFilter;
    }

    // Priority filter
    let matchesPriority = true;
    if (priorityFilter !== 'all') {
      matchesPriority = t.priority === priorityFilter;
    }

    // Category filter
    let matchesCategory = true;
    if (categoryFilter !== 'all') {
      matchesCategory = t.category === categoryFilter;
    }

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  // Apply sorting
  filteredTasks.sort((a, b) => {
    if (sortBy === 'due-asc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    } else if (sortBy === 'due-desc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return b.dueDate.localeCompare(a.dueDate);
    } else if (sortBy === 'priority-desc') {
      const weight = { high: 3, medium: 2, low: 1 };
      return weight[b.priority] - weight[a.priority];
    } else if (sortBy === 'priority-asc') {
      const weight = { high: 3, medium: 2, low: 1 };
      return weight[a.priority] - weight[b.priority];
    } else if (sortBy === 'title-asc') {
      return a.title.localeCompare(b.title);
    } else if (sortBy === 'title-desc') {
      return b.title.localeCompare(a.title);
    }
    return 0;
  });

  // Toggle Display class (grid vs list)
  tasksContainer.className = viewMode === 'grid' ? 'tasks-grid' : 'tasks-list';

  if (filteredTasks.length === 0) {
    tasksContainer.innerHTML = `
      <div class="dash-card scale-in" style="grid-column: 1 / -1; align-items: center; justify-content: center; padding: 4rem 2rem;">
        <span style="font-size: 3rem; margin-bottom: 1rem;">🔍</span>
        <h3>Nenhuma tarefa encontrada</h3>
        <p style="color: var(--text-muted); text-align: center; max-width: 300px; margin-top: 0.5rem;">
          Tente ajustar seus termos de busca ou filtros para ver os resultados.
        </p>
      </div>
    `;
    return;
  }

  // Generate task cards DOM
  tasksContainer.innerHTML = filteredTasks.map(t => {
    const isCompleted = t.status === 'completed';
    const isOverdue = t.dueDate && t.dueDate < todayStr && !isCompleted;
    const isToday = t.dueDate && t.dueDate === todayStr && !isCompleted;
    
    let dueClass = '';
    let dueLabel = 'Sem prazo';
    
    if (t.dueDate) {
      if (isOverdue) {
        dueLabel = `Atrasada (${formatDisplayDate(t.dueDate)})`;
        dueClass = 'overdue';
      } else if (isToday) {
        dueLabel = 'Hoje';
        dueClass = 'today';
      } else {
        dueLabel = formatDisplayDate(t.dueDate);
      }
    }

    return `
      <div class="task-card fade-in ${isCompleted ? 'completed' : ''}" data-id="${t.id}">
        <div class="task-card-header">
          <span class="badge badge-cat-${t.category}">${translateCategory(t.category)}</span>
          <div class="task-card-actions">
            <button class="task-action-btn edit-btn" title="Editar Tarefa">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"></path>
              </svg>
            </button>
            <button class="task-action-btn delete-btn" title="Excluir Tarefa">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="task-card-body">
          <label class="task-checkbox-wrapper">
            <input type="checkbox" class="task-checkbox-input" ${isCompleted ? 'checked' : ''}>
            <span class="task-checkbox-mark"></span>
          </label>
          
          <div class="task-card-text">
            <span class="task-title-text">${escapeHtml(t.title)}</span>
            ${t.description ? `<p class="task-desc-text">${escapeHtml(t.description)}</p>` : ''}
          </div>
        </div>
        
        <div class="task-card-footer">
          <span class="task-due-date ${dueClass}">
            <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            ${dueLabel}
          </span>
          <span class="badge badge-priority-${t.priority}">${translatePriority(t.priority)}</span>
        </div>
      </div>
    `;
  }).join('');

  // Bind Actions Events to generated cards
  filteredTasks.forEach(t => {
    const cardEl = tasksContainer.querySelector(`.task-card[data-id="${t.id}"]`);
    if (!cardEl) return;

    // 1. Toggle status Checkbox
    const checkbox = cardEl.querySelector('.task-checkbox-input');
    checkbox.addEventListener('change', (e) => {
      const nextStatus = e.target.checked ? 'completed' : 'pending';
      const updated = { ...t, status: nextStatus };
      saveTask(userId, updated);
      
      // Feedback toast
      showToast(
        nextStatus === 'completed' ? 'Tarefa concluída!' : 'Tarefa reativada',
        `"${t.title}" alterada para ${nextStatus === 'completed' ? 'Concluída' : 'Pendente'}.`,
        nextStatus === 'completed' ? 'success' : 'info'
      );

      // Trigger re-render
      renderTasks(userId, viewMode);
      
      // Trigger dashboard updates
      const dashboardTab = document.getElementById('dashboard-view');
      if (dashboardTab && dashboardTab.classList.contains('active')) {
        // Redraw dashboard if visible (though in SPA we render global changes)
      }
      
      // Dispatch callback to trigger dashboard updates
      const updateTrigger = document.createEvent('Event');
      updateTrigger.initEvent('taskStateChanged', true, true);
      document.dispatchEvent(updateTrigger);
    });

    // 2. Edit Button Click
    const editBtn = cardEl.querySelector('.edit-btn');
    editBtn.addEventListener('click', () => {
      document.getElementById('task-id').value = t.id;
      document.getElementById('task-title').value = t.title;
      document.getElementById('task-desc').value = t.description;
      document.getElementById('task-due-date').value = t.dueDate || '';
      document.getElementById('task-priority').value = t.priority;
      document.getElementById('task-category').value = t.category;
      document.getElementById('task-status').value = t.status;
      
      document.getElementById('modal-task-title').textContent = 'Editar Tarefa';
      openModal('task-modal');
    });

    // 3. Delete Button Click
    const deleteBtn = cardEl.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
      lastDeletedTask = { ...t }; // save reference
      
      deleteTask(userId, t.id);
      renderTasks(userId, viewMode);
      
      // Toast notification with Undo action
      showToast(
        'Tarefa excluída',
        `"${t.title}" foi removida.`,
        'warning',
        {
          text: 'Desfazer',
          callback: () => {
            if (lastDeletedTask) {
              saveTask(userId, lastDeletedTask);
              renderTasks(userId, viewMode);
              
              const updateTrigger = document.createEvent('Event');
              updateTrigger.initEvent('taskStateChanged', true, true);
              document.dispatchEvent(updateTrigger);
              
              showToast('Restaurada', `"${lastDeletedTask.title}" foi restaurada com sucesso.`, 'success');
              lastDeletedTask = null;
            }
          }
        }
      );

      // Trigger dashboard update
      const updateTrigger = document.createEvent('Event');
      updateTrigger.initEvent('taskStateChanged', true, true);
      document.dispatchEvent(updateTrigger);
    });
  });
}

// Translate Helpers
function translatePriority(prio) {
  const map = { high: 'Alta', medium: 'Média', low: 'Baixa' };
  return map[prio] || prio;
}

function translateCategory(cat) {
  const map = {
    work: 'Trabalho',
    personal: 'Pessoal',
    shopping: 'Compras',
    fitness: 'Saúde',
    education: 'Estudo',
    other: 'Outros'
  };
  return map[cat] || cat;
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
