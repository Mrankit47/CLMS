/**
 * storage.js — localStorage CRUD helpers for CLMS
 */

const KEYS = {
  USERS: 'clms_users',
  COMPUTERS: 'clms_computers',
  LABS: 'clms_labs',
  SCHEDULES: 'clms_schedules',
  ISSUES: 'clms_issues',
  CURRENT_USER: 'clms_currentUser'
};

/* ── Generate unique ID ── */
function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
}

/* ── Generic CRUD ── */
function getAll(key) {
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function getById(key, id) {
  return getAll(key).find(item => item.id === id) || null;
}

function addItem(key, item) {
  const items = getAll(key);
  items.push(item);
  localStorage.setItem(key, JSON.stringify(items));
  return item;
}

function updateItem(key, id, data) {
  let items = getAll(key);
  items = items.map(item => item.id === id ? { ...item, ...data } : item);
  localStorage.setItem(key, JSON.stringify(items));
  return items.find(i => i.id === id);
}

function deleteItem(key, id) {
  let items = getAll(key);
  items = items.filter(item => item.id !== id);
  localStorage.setItem(key, JSON.stringify(items));
}

function saveAll(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

/* ── Seed initial data if empty ── */
function initializeData() {
  if (localStorage.getItem('clms_initialized')) return;

  const users = [
    { id: 'admin1', name: 'Admin User', role: 'admin', email: 'admin@clms.edu' },
    { id: 'teacher1', name: 'Dr. Sharma', role: 'teacher', email: 'sharma@clms.edu' },
    { id: 'teacher2', name: 'Prof. Gupta', role: 'teacher', email: 'gupta@clms.edu' },
    { id: 'student1', name: 'Ankit Kumar', role: 'student', email: 'ankit@clms.edu', assignedComputer: 'PC-001', assignedLab: 'lab1' },
    { id: 'student2', name: 'Priya Singh', role: 'student', email: 'priya@clms.edu', assignedComputer: 'PC-006', assignedLab: 'lab2' },
    { id: 'student3', name: 'Rahul Verma', role: 'student', email: 'rahul@clms.edu', assignedComputer: 'PC-003', assignedLab: 'lab1' }
  ];

  const labs = [
    { id: 'lab1', name: 'Computer Lab A', location: 'Block A, Room 101', capacity: 30 },
    { id: 'lab2', name: 'Computer Lab B', location: 'Block B, Room 205', capacity: 25 },
    { id: 'lab3', name: 'Network Lab', location: 'Block A, Room 302', capacity: 20 }
  ];

  const computers = [
    { id: 'PC-001', lab: 'lab1', status: 'working', assignedTo: 'student1' },
    { id: 'PC-002', lab: 'lab1', status: 'working', assignedTo: '' },
    { id: 'PC-003', lab: 'lab1', status: 'faulty', assignedTo: 'student3' },
    { id: 'PC-004', lab: 'lab1', status: 'maintenance', assignedTo: '' },
    { id: 'PC-005', lab: 'lab2', status: 'working', assignedTo: '' },
    { id: 'PC-006', lab: 'lab2', status: 'working', assignedTo: 'student2' },
    { id: 'PC-007', lab: 'lab2', status: 'faulty', assignedTo: '' },
    { id: 'PC-008', lab: 'lab3', status: 'working', assignedTo: '' },
    { id: 'PC-009', lab: 'lab3', status: 'working', assignedTo: '' },
    { id: 'PC-010', lab: 'lab3', status: 'maintenance', assignedTo: '' }
  ];

  const schedules = [
    { id: 'sch1', day: 'Monday', time: '09:00 - 10:00', lab: 'lab1', teacher: 'teacher1', subject: 'Data Structures' },
    { id: 'sch2', day: 'Monday', time: '10:00 - 11:00', lab: 'lab2', teacher: 'teacher2', subject: 'Web Development' },
    { id: 'sch3', day: 'Tuesday', time: '11:00 - 12:00', lab: 'lab1', teacher: 'teacher1', subject: 'Python Programming' },
    { id: 'sch4', day: 'Wednesday', time: '09:00 - 10:00', lab: 'lab3', teacher: 'teacher2', subject: 'Networking' },
    { id: 'sch5', day: 'Thursday', time: '14:00 - 15:00', lab: 'lab1', teacher: 'teacher1', subject: 'Database Systems' },
    { id: 'sch6', day: 'Friday', time: '10:00 - 11:00', lab: 'lab2', teacher: 'teacher1', subject: 'Data Structures' },
    { id: 'sch7', day: 'Saturday', time: '09:00 - 10:00', lab: 'lab1', teacher: 'teacher2', subject: 'Operating Systems' }
  ];

  const issues = [
    { id: 'issue1', computerId: 'PC-003', reportedBy: 'student3', description: 'Monitor flickering intermittently', status: 'open', date: '2026-04-25' },
    { id: 'issue2', computerId: 'PC-007', reportedBy: 'student2', description: 'Keyboard not responding', status: 'open', date: '2026-04-26' },
    { id: 'issue3', computerId: 'PC-004', reportedBy: 'teacher1', description: 'Blue screen error on startup', status: 'resolved', date: '2026-04-20' }
  ];

  saveAll(KEYS.USERS, users);
  saveAll(KEYS.LABS, labs);
  saveAll(KEYS.COMPUTERS, computers);
  saveAll(KEYS.SCHEDULES, schedules);
  saveAll(KEYS.ISSUES, issues);
  localStorage.setItem('clms_initialized', 'true');
}

// Initialize on load
initializeData();
