// script.js - Task Manager Pro

// ----- State -----
let tasks = [];
let currentFilter = 'all'; // all | active | completed

// ----- DOM Elements -----
const taskInput = document.getElementById('new-task-input') || document.getElementById('taskInput');
const addTaskBtn = document.getElementById('add-task-btn') || document.getElementById('addTaskBtn');
const taskList = document.getElementById('task-list') || document.getElementById('taskList');
const toastContainer = document.getElementById('toast') || document.getElementById('toastContainer');
const statTotal = document.getElementById('stat-total') || document.getElementById('statTotal');
const statActive = document.getElementById('stat-active') || document.getElementById('statActive');
const statCompleted = document.getElementById('stat-completed') || document.getElementById('statCompleted');
const filterButtons = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('empty-state');
const totalCountHeader = document.querySelector('.total-count') || document.getElementById('totalCount');

// ----- Utilities -----
const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 5);

const showToast = (msg) => {
  if (!toastContainer) return;
  toastContainer.textContent = msg;
  toastContainer.classList.add('show');
  setTimeout(() => toastContainer.classList.remove('show'), 2000);
};

// ----- Local Storage -----
const saveToLocalStorage = () => {
  localStorage.setItem('tasks', JSON.stringify(tasks));
};

const loadFromLocalStorage = () => {
  const stored = localStorage.getItem('tasks');
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch (e) {
      tasks = [];
    }
  }
};

// ----- Rendering -----
const renderTasks = () => {
  // Clear list
  taskList.innerHTML = '';
  const filtered = tasks.filter((t) => {
    if (currentFilter === 'active') return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    return true; // all
  });

  if (filtered.length === 0) {
    emptyState && emptyState.classList.remove('hidden');
  } else {
    emptyState && emptyState.classList.add('hidden');
  }

  filtered.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-card';
    li.dataset.id = task.id;
    if (task.completed) li.classList.add('completed');

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.className = 'task-checkbox';
    checkbox.setAttribute('aria-label', 'Mark task as completed');

    // Title
    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title;
    titleSpan.title = 'Double-click to edit';
    titleSpan.tabIndex = 0;

    // Actions container
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.innerHTML = '&#9998;'; // pencil icon
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.className = 'edit-btn';

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '&#128465;'; // trash icon
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.className = 'delete-btn';

    actionsDiv.append(editBtn, deleteBtn);
    li.append(checkbox, titleSpan, actionsDiv);
    taskList.appendChild(li);
  });

  updateStatistics();
};

const updateStatistics = () => {
  const total = tasks.length;
  const active = tasks.filter((t) => !t.completed).length;
  const completed = total - active;
  statTotal.textContent = total;
  statActive.textContent = active;
  statCompleted.textContent = completed;
  if (totalCountHeader) totalCountHeader.textContent = `${total} Tasks`;
};

// ----- CRUD Operations -----
const addTask = (title) => {
  const trimmed = title.trim();
  if (!trimmed) return;
  const newTask = { id: generateId(), title: trimmed, completed: false };
  tasks.push(newTask);
  saveToLocalStorage();
  renderTasks();
  showToast('Task added');
};

const editTask = (id, newTitle) => {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.title = newTitle.trim() || task.title;
  saveToLocalStorage();
  renderTasks();
  showToast('Task edited');
};

const deleteTask = (id) => {
  if (!confirm('Are you sure you want to delete this task?')) return;
  tasks = tasks.filter((t) => t.id !== id);
  saveToLocalStorage();
  renderTasks();
  showToast('Task deleted');
};

const toggleComplete = (id) => {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveToLocalStorage();
  renderTasks();
  showToast(task.completed ? 'Task completed' : 'Task marked active');
};

// ----- Filtering -----
const setFilter = (filter) => {
  currentFilter = filter;
  filterButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
    btn.setAttribute('aria-pressed', btn.dataset.filter === filter);
  });
  renderTasks();
};

// ----- Event Listeners -----
addTaskBtn && addTaskBtn.addEventListener('click', () => {
  addTask(taskInput.value);
  taskInput.value = '';
});

// Allow Enter key to add task
taskInput && taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addTaskBtn.click();
  }
});

// Filter buttons
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

// Delegated task actions (checkbox, edit, delete, double-click edit)
taskList && taskList.addEventListener('click', (e) => {
  const li = e.target.closest('li.task-card');
  if (!li) return;
  const id = li.dataset.id;
  if (e.target.matches('input.task-checkbox')) {
    toggleComplete(id);
    return;
  }
  if (e.target.matches('.delete-btn')) {
    deleteTask(id);
    return;
  }
  if (e.target.matches('.edit-btn')) {
    const newTitle = prompt('Edit task title:', li.querySelector('.task-title').textContent);
    if (newTitle !== null) editTask(id, newTitle);
    return;
  }
});

// Double‑click on title to edit (keyboard accessible via Enter key as well)
taskList && taskList.addEventListener('dblclick', (e) => {
  const titleEl = e.target.closest('.task-title');
  if (!titleEl) return;
  const li = titleEl.closest('li.task-card');
  const id = li.dataset.id;
  const newTitle = prompt('Edit task title:', titleEl.textContent);
  if (newTitle !== null) editTask(id, newTitle);
});

taskList && taskList.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList.contains('task-title')) {
    e.preventDefault();
    const li = e.target.closest('li.task-card');
    const id = li.dataset.id;
    const newTitle = prompt('Edit task title:', e.target.textContent);
    if (newTitle !== null) editTask(id, newTitle);
  }
});

// ----- Initialization -----
const init = () => {
  // Set current date in header
  const dateSpan = document.querySelector('.current-date') || document.getElementById('currentDate');
  if (dateSpan) {
    const now = new Date();
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    dateSpan.textContent = now.toLocaleDateString(undefined, options);
  }
  loadFromLocalStorage();
  renderTasks();
};

document.addEventListener('DOMContentLoaded', init);
