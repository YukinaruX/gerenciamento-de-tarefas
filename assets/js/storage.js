/* assets/js/storage.js */

// Helper to generate unique IDs
function generateUUID() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// User Storage Operations
export function getUsers() {
  const users = localStorage.getItem('todo_users');
  return users ? JSON.parse(users) : [];
}

export function saveUser(user) {
  const users = getUsers();
  const newUser = {
    id: generateUUID(),
    ...user,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  localStorage.setItem('todo_users', JSON.stringify(users));
  return newUser;
}

// Task Storage Operations (Isolated by User ID)
export function getTasks(userId) {
  if (!userId) return [];
  const tasks = localStorage.getItem(`todo_tasks_${userId}`);
  if (!tasks) {
    // If no tasks found, seed initial tasks for a better onboarding dashboard
    return seedTasks(userId);
  }
  return JSON.parse(tasks);
}

export function saveTasks(userId, tasks) {
  localStorage.setItem(`todo_tasks_${userId}`, JSON.stringify(tasks));
}

export function saveTask(userId, taskData) {
  const tasks = getTasks(userId);
  let savedTask;
  
  if (taskData.id) {
    // Edit existing task
    const index = tasks.findIndex(t => t.id === taskData.id);
    if (index !== -1) {
      tasks[index] = {
        ...tasks[index],
        ...taskData,
        updatedAt: new Date().toISOString()
      };
      savedTask = tasks[index];
    }
  } else {
    // Create new task
    savedTask = {
      id: generateUUID(),
      ...taskData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    tasks.push(savedTask);
  }
  
  saveTasks(userId, tasks);
  return savedTask;
}

export function deleteTask(userId, taskId) {
  const tasks = getTasks(userId);
  const updatedTasks = tasks.filter(t => t.id !== taskId);
  saveTasks(userId, updatedTasks);
}

// Seed Mock Tasks for Onboarding
function seedTasks(userId) {
  const today = new Date();
  
  // Format dates relative to today
  const formatDate = (daysOffset) => {
    const d = new Date(today);
    d.setDate(today.getDate() + daysOffset);
    return d.toISOString().split('T')[0];
  };

  const seedData = [
    {
      id: 'seed-1',
      title: 'Finalizar relatório do trimestre',
      description: 'Concluir a análise dos dados do segundo trimestre e enviar para a diretoria comercial.',
      dueDate: formatDate(2), // 2 days in the future
      priority: 'high',
      category: 'work',
      status: 'in-progress',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'seed-2',
      title: 'Comprar mantimentos para a semana',
      description: 'Itens prioritários: café moído, frutas frescas, leite de aveia e pão integral.',
      dueDate: formatDate(0), // Today
      priority: 'low',
      category: 'shopping',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'seed-3',
      title: 'Treino funcional de alta intensidade',
      description: 'Treino HIIT de 40 minutos focado em pernas e cardio.',
      dueDate: formatDate(0), // Today
      priority: 'medium',
      category: 'fitness',
      status: 'completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'seed-4',
      title: 'Rever conceitos de JavaScript ES Modules',
      description: 'Rever as diretivas import/export e encapsulamento em módulos nativos sem bundlers.',
      dueDate: formatDate(-1), // Yesterday (Overdue!)
      priority: 'medium',
      category: 'education',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  saveTasks(userId, seedData);
  return seedData;
}

// Active User Session Management
export function getActiveSession() {
  const session = localStorage.getItem('todo_active_session');
  return session ? JSON.parse(session) : null;
}

export function setActiveSession(user) {
  if (user) {
    localStorage.setItem('todo_active_session', JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username
    }));
  } else {
    localStorage.removeItem('todo_active_session');
  }
}
