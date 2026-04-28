/**
 * auth.js — Login, logout, and role-based access
 */

function login(role) {
  const users = getAll(KEYS.USERS);
  const user = users.find(u => u.role === role);
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    switch (role) {
      case 'admin': window.location.href = 'admin.html'; break;
      case 'teacher': window.location.href = 'teacher.html'; break;
      case 'student': window.location.href = 'student.html'; break;
    }
  }
}

function logout() {
  localStorage.removeItem(KEYS.CURRENT_USER);
  window.location.href = 'index.html';
}

function getCurrentUser() {
  const data = localStorage.getItem(KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
}

function checkAuth(requiredRole) {
  const user = getCurrentUser();
  if (!user || user.role !== requiredRole) {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

function getUserName(userId) {
  const user = getById(KEYS.USERS, userId);
  return user ? user.name : userId || '—';
}

function getLabName(labId) {
  const lab = getById(KEYS.LABS, labId);
  return lab ? lab.name : labId || '—';
}
