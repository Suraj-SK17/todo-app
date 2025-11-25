// To-Do App (plain ES6)
// localStorage key: "todo.tasks.v1"
// stored value is a JSON string of an object:
// { tasks: [ { id, text, createdAt (ISO), completed (bool) }, ... ] }
// If the data is corrupted or unparsable, the app will reset to an empty list and log an error.

const STORAGE_KEY = 'todo.tasks.v1';
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const listEl = document.getElementById('task-list');
const validationEl = document.getElementById('validation');
const emptyEl = document.getElementById('empty');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const undoBtn = document.getElementById('undo-delete');

let tasks = []; // in-memory task list
let currentFilter = 'all';
let lastDeleted = null; // store last deleted for undo

/* ---------- Storage functions ---------- */
function loadTasksFromStorage(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.tasks)) throw new Error('Invalid data shape');
    return parsed.tasks;
  } catch (err) {
    console.error('Failed to parse tasks from localStorage — resetting. Error:', err);
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

function saveTasksToStorage(){
  const payload = { tasks };
  // store as JSON string. Format: { tasks: [ { id, text, createdAt, completed }, ... ] }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

/* ---------- Utility ---------- */
function uid(){
  return 't-' + Date.now() + '-' + Math.floor(Math.random()*1000);
}
function formatDate(iso){
  const d = new Date(iso);
  return d.toLocaleString();
}

/* ---------- Rendering ---------- */
function render(){
  // clear
  listEl.innerHTML = '';
  const visible = tasks.filter(t => {
    if (currentFilter === 'active') return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    return true;
  });

  if (visible.length === 0){
    emptyEl.style.display = 'block';
  } else {
    emptyEl.style.display = 'none';
  }

  visible.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item enter';
    li.dataset.id = task.id;

    // checkbox
    const cbWrap = document.createElement('label');
    cbWrap.className = 'checkbox';
    cbWrap.title = task.completed ? 'Mark as incomplete' : 'Mark as complete';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = task.completed;
    cb.setAttribute('aria-label', 'Toggle complete');
    cb.addEventListener('change', () => {
      task.completed = cb.checked;
      saveTasksToStorage();
      render();
    });
    cbWrap.appendChild(cb);

    // content
    const content = document.createElement('div');
    content.className = 'task-content';

    const text = document.createElement('div');
    text.className = 'task-text' + (task.completed ? ' completed' : '');
    text.textContent = task.text;
    text.tabIndex = 0;
    text.title = 'Double-click or click edit to modify';
    // enable double click to edit
    text.addEventListener('dblclick', () => enterEditMode(task.id, li));

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = formatDate(task.createdAt);

    content.appendChild(text);
    content.appendChild(meta);

    // actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.innerHTML = svgIcon('edit');
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label','Edit task');
    editBtn.addEventListener('click', () => enterEditMode(task.id, li));

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.innerHTML = svgIcon('trash');
    delBtn.title = 'Delete task';
    delBtn.setAttribute('aria-label','Delete task');
    delBtn.addEventListener('click', () => deleteTask(task.id, li));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    // editing indicator (hidden by default)
    const editIndicator = document.createElement('div');
    editIndicator.className = 'editing-indicator';
    editIndicator.style.display = 'none';
    editIndicator.textContent = 'Editing';

    li.appendChild(cbWrap);
    li.appendChild(content);
    li.appendChild(actions);
    li.appendChild(editIndicator);

    listEl.appendChild(li);
  });

  // update undo button state
  undoBtn.disabled = !lastDeleted;
}

/* ---------- Icons ---------- */
function svgIcon(name){
  const icons = {
    edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/></svg>',
    save: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zM12 19a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" fill="currentColor"/></svg>'
  };
  return icons[name] || '';
}

/* ---------- CRUD operations ---------- */
function addTask(text){
  const trimmed = text.trim();
  if (!trimmed){
    validationEl.textContent = 'Please enter a non-empty task.';
    return false;
  }
  const newTask = { id: uid(), text: trimmed, createdAt: new Date().toISOString(), completed: false };
  tasks.push(newTask);
  saveTasksToStorage();
  render();
  validationEl.textContent = '';
  return true;
}

function deleteTask(id, liEl){
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  // confirm inline (browser confirm acceptable)
  if (!confirm('Delete this task?')) return;
  // store deleted for undo
  lastDeleted = tasks[idx];
  tasks.splice(idx,1);
  // animate removal
  if (liEl){
    liEl.classList.add('removing');
    setTimeout(() => {
      saveTasksToStorage();
      render();
    }, 180);
  } else {
    saveTasksToStorage();
    render();
  }
}

function undoDelete(){
  if (!lastDeleted) return;
  tasks.push(lastDeleted);
  lastDeleted = null;
  saveTasksToStorage();
  render();
}

/* ---------- Edit mode ---------- */
function enterEditMode(id, liEl){
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const contentDiv = liEl.querySelector('.task-content');
  const textDiv = liEl.querySelector('.task-text');
  const meta = liEl.querySelector('.meta');
  const actions = liEl.querySelector('.task-actions');
  const editIndicator = liEl.querySelector('.editing-indicator');

  // hide existing text and actions
  textDiv.style.display = 'none';
  meta.style.display = 'none';
  actions.style.display = 'none';
  editIndicator.style.display = 'block';

  // create edit input
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'edit-input';
  editInput.value = task.text;
  editInput.setAttribute('aria-label','Edit task text');
  contentDiv.insertBefore(editInput, meta);

  editInput.focus();
  // select all for easier editing
  editInput.setSelectionRange(0, editInput.value.length);

  function finish(save){
    if (save){
      const trimmed = editInput.value.trim();
      if (!trimmed){
        alert('Task cannot be empty.');
        editInput.focus();
        return;
      }
      task.text = trimmed;
      saveTasksToStorage();
    }
    // cleanup DOM
    editInput.remove();
    textDiv.style.display = '';
    meta.style.display = '';
    actions.style.display = '';
    editIndicator.style.display = 'none';
    render();
  }

  function onKey(e){
    if (e.key === 'Enter'){
      finish(true);
    } else if (e.key === 'Escape'){
      finish(false);
    }
  }

  editInput.addEventListener('keydown', onKey);

  // clicking outside input commits (blur saves)
  editInput.addEventListener('blur', () => finish(true));
}

/* ---------- Filters & actions ---------- */
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    filterButtons.forEach(b => b.setAttribute('aria-selected','false'));
    btn.classList.add('active');
    btn.setAttribute('aria-selected','true');
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearCompletedBtn.addEventListener('click', () => {
  if (!confirm('Remove all completed tasks?')) return;
  tasks = tasks.filter(t => !t.completed);
  saveTasksToStorage();
  render();
});

undoBtn.addEventListener('click', () => {
  undoDelete();
});

/* ---------- Form behavior ---------- */
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (addTask(input.value)) {
    input.value = '';
    input.focus();
  }
});

// add with Enter key while focused on input is handled by form submit
input.addEventListener('input', () => {
  if (input.value.trim().length > 0) validationEl.textContent = '';
});

/* ---------- Initialization ---------- */
function init(){
  tasks = loadTasksFromStorage();
  render();
  // accessibility: allow Enter on task text to enter edit
  listEl.addEventListener('keydown', (e) => {
    if (e.target.classList.contains('task-text') && (e.key === 'Enter')) {
      const li = e.target.closest('.task-item');
      enterEditMode(li.dataset.id, li);
    }
  });

  // simple keyboard shortcut: Ctrl+Z to undo last delete
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      undoDelete();
    }
  });
}

init();
