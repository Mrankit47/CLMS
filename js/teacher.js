/**
 * teacher.js — Teacher Dashboard Logic
 */

const TDAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let teacherSelectedDay = 'Monday';

document.addEventListener('DOMContentLoaded', () => {
  const user = checkAuth('teacher');
  if (!user) return;
  renderUserGreeting(user);
  initSidebar();
  initTeacherNav();
  renderTeacherHome(user);
  renderTeacherScheduleTabs(user);
  renderTeacherSchedule(user);
  renderTeacherLabs(user);
  populateTeacherIssueForm();
});

function initTeacherNav() {
  const links = document.querySelectorAll('.sidebar-nav a[data-section]');
  const titleMap = {
    'teacher-home': 'Dashboard',
    'teacher-schedule': 'My Schedule',
    'teacher-labs': 'Assigned Labs',
    'teacher-report': 'Report Issue'
  };
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const sectionId = link.dataset.section;
      document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
      document.getElementById(sectionId).classList.add('active');
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      document.getElementById('page-title').textContent = titleMap[sectionId] || 'Dashboard';
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebar-overlay').classList.remove('show');
    });
  });
}

/* ── Dashboard Home ── */
function renderTeacherHome(user) {
  const schedules = getAll(KEYS.SCHEDULES).filter(s => s.teacher === user.id);
  const assignedLabs = [...new Set(schedules.map(s => s.lab))];
  const issues = getAll(KEYS.ISSUES).filter(i => i.reportedBy === user.id);

  document.getElementById('teacher-stats').innerHTML = `
    <div class="stat-card"><div class="stat-icon blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><div class="stat-info"><h4>Classes/Week</h4><div class="number">${schedules.length}</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div><div class="stat-info"><h4>Assigned Labs</h4><div class="number">${assignedLabs.length}</div></div></div>
    <div class="stat-card"><div class="stat-icon amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><div class="stat-info"><h4>Issues Reported</h4><div class="number">${issues.length}</div></div></div>
  `;

  // Today's schedule
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today = dayNames[new Date().getDay()];
  const todaySchedule = schedules.filter(s => s.day === today);
  const tbody = document.getElementById('teacher-today-body');
  if (!todaySchedule.length) { tbody.innerHTML = `<tr><td colspan="3">${emptyState('No classes today')}</td></tr>`; return; }
  tbody.innerHTML = todaySchedule.map(s => `<tr><td>${s.time}</td><td>${getLabName(s.lab)}</td><td>${s.subject}</td></tr>`).join('');
}

/* ── Schedule ── */
function renderTeacherScheduleTabs(user) {
  const container = document.getElementById('teacher-day-tabs');
  container.innerHTML = TDAYS.map(d => `<button class="${d===teacherSelectedDay?'active':''}" onclick="selectTeacherDay('${d}')">${d}</button>`).join('');
}

function selectTeacherDay(day) {
  teacherSelectedDay = day;
  const user = getCurrentUser();
  renderTeacherScheduleTabs(user);
  renderTeacherSchedule(user);
}

function renderTeacherSchedule(user) {
  const schedules = getAll(KEYS.SCHEDULES).filter(s => s.teacher === user.id && s.day === teacherSelectedDay);
  const tbody = document.getElementById('teacher-schedule-body');
  if (!schedules.length) { tbody.innerHTML = `<tr><td colspan="3">${emptyState('No classes on ' + teacherSelectedDay)}</td></tr>`; return; }
  tbody.innerHTML = schedules.map(s => `<tr><td>${s.time}</td><td>${getLabName(s.lab)}</td><td>${s.subject}</td></tr>`).join('');
}

/* ── Assigned Labs & Computers ── */
function renderTeacherLabs(user) {
  const schedules = getAll(KEYS.SCHEDULES).filter(s => s.teacher === user.id);
  const labIds = [...new Set(schedules.map(s => s.lab))];
  const computers = getAll(KEYS.COMPUTERS).filter(c => labIds.includes(c.lab));
  const tbody = document.getElementById('teacher-computers-body');
  if (!computers.length) { tbody.innerHTML = `<tr><td colspan="4">${emptyState('No computers in assigned labs')}</td></tr>`; return; }
  tbody.innerHTML = computers.map(c => `<tr><td><strong>${c.id}</strong></td><td>${getLabName(c.lab)}</td><td>${statusBadge(c.status)}</td><td>${getUserName(c.assignedTo)}</td></tr>`).join('');
}

/* ── Report Issue ── */
function populateTeacherIssueForm() {
  const computers = getAll(KEYS.COMPUTERS);
  const select = document.getElementById('teacher-issue-computer');
  select.innerHTML = computers.map(c => `<option value="${c.id}">${c.id} — ${getLabName(c.lab)}</option>`).join('');
}

function teacherReportIssue() {
  const user = getCurrentUser();
  const computerId = document.getElementById('teacher-issue-computer').value;
  const desc = document.getElementById('teacher-issue-desc').value.trim();
  if (!desc) { showToast('Please describe the issue', 'error'); return; }
  addItem(KEYS.ISSUES, {
    id: generateId('issue'),
    computerId,
    reportedBy: user.id,
    description: desc,
    status: 'open',
    date: new Date().toISOString().split('T')[0]
  });
  document.getElementById('teacher-issue-desc').value = '';
  showToast('Issue reported successfully');
  renderTeacherHome(user);
}
