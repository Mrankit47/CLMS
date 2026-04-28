/**
 * student.js — Student Dashboard Logic
 */

const SDAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let studentSelectedDay = 'Monday';

document.addEventListener('DOMContentLoaded', () => {
  const user = checkAuth('student');
  if (!user) return;
  renderUserGreeting(user);
  initSidebar();
  initStudentNav();
  renderStudentHome(user);
  renderStudentComputer(user);
  renderStudentScheduleTabs(user);
  renderStudentSchedule(user);
  populateStudentIssueForm(user);
  renderStudentIssues(user);
});

function initStudentNav() {
  const links = document.querySelectorAll('.sidebar-nav a[data-section]');
  const titleMap = {
    'student-home': 'Dashboard',
    'student-computer': 'My Computer',
    'student-schedule': 'Lab Schedule',
    'student-report': 'Report Issue',
    'student-issues': 'My Issues'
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
function renderStudentHome(user) {
  const fullUser = getById(KEYS.USERS, user.id);
  const computer = fullUser?.assignedComputer ? getById(KEYS.COMPUTERS, fullUser.assignedComputer) : null;
  const myIssues = getAll(KEYS.ISSUES).filter(i => i.reportedBy === user.id);
  const openIssues = myIssues.filter(i => i.status === 'open').length;

  document.getElementById('student-stats').innerHTML = `
    <div class="stat-card"><div class="stat-icon blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg></div><div class="stat-info"><h4>My Computer</h4><div class="number">${fullUser?.assignedComputer || '—'}</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div><div class="stat-info"><h4>My Lab</h4><div class="number">${fullUser?.assignedLab ? getLabName(fullUser.assignedLab) : '—'}</div></div></div>
    <div class="stat-card"><div class="stat-icon ${computer?.status === 'working' ? 'green' : 'red'}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><div class="stat-info"><h4>PC Status</h4><div class="number">${computer ? statusBadge(computer.status) : '—'}</div></div></div>
    <div class="stat-card"><div class="stat-icon amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><div class="stat-info"><h4>Open Issues</h4><div class="number">${openIssues}</div></div></div>
  `;
}

/* ── My Computer ── */
function renderStudentComputer(user) {
  const fullUser = getById(KEYS.USERS, user.id);
  const container = document.getElementById('student-computer-info');
  if (!fullUser?.assignedComputer) {
    container.innerHTML = emptyState('No computer assigned to you yet');
    return;
  }
  const computer = getById(KEYS.COMPUTERS, fullUser.assignedComputer);
  if (!computer) { container.innerHTML = emptyState('Computer not found'); return; }
  const lab = getById(KEYS.LABS, computer.lab);
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem">
      <div><span style="font-size:.8rem;color:var(--text-muted);display:block;margin-bottom:.25rem">Computer ID</span><strong>${computer.id}</strong></div>
      <div><span style="font-size:.8rem;color:var(--text-muted);display:block;margin-bottom:.25rem">Lab</span><strong>${lab ? lab.name : '—'}</strong></div>
      <div><span style="font-size:.8rem;color:var(--text-muted);display:block;margin-bottom:.25rem">Location</span><strong>${lab ? lab.location : '—'}</strong></div>
      <div><span style="font-size:.8rem;color:var(--text-muted);display:block;margin-bottom:.25rem">Status</span>${statusBadge(computer.status)}</div>
    </div>`;
}

/* ── Lab Schedule ── */
function renderStudentScheduleTabs(user) {
  const container = document.getElementById('student-day-tabs');
  container.innerHTML = SDAYS.map(d => `<button class="${d===studentSelectedDay?'active':''}" onclick="selectStudentDay('${d}')">${d}</button>`).join('');
}

function selectStudentDay(day) {
  studentSelectedDay = day;
  const user = getCurrentUser();
  renderStudentScheduleTabs(user);
  renderStudentSchedule(user);
}

function renderStudentSchedule(user) {
  const fullUser = getById(KEYS.USERS, user.id);
  const labId = fullUser?.assignedLab;
  let schedules = getAll(KEYS.SCHEDULES).filter(s => s.day === studentSelectedDay);
  if (labId) schedules = schedules.filter(s => s.lab === labId);
  const tbody = document.getElementById('student-schedule-body');
  if (!schedules.length) { tbody.innerHTML = `<tr><td colspan="4">${emptyState('No schedule for ' + studentSelectedDay)}</td></tr>`; return; }
  tbody.innerHTML = schedules.map(s => `<tr><td>${s.time}</td><td>${getLabName(s.lab)}</td><td>${getUserName(s.teacher)}</td><td>${s.subject}</td></tr>`).join('');
}

/* ── Report Issue ── */
function populateStudentIssueForm(user) {
  const fullUser = getById(KEYS.USERS, user.id);
  const select = document.getElementById('student-issue-computer');
  if (fullUser?.assignedComputer) {
    select.innerHTML = `<option value="${fullUser.assignedComputer}">${fullUser.assignedComputer} (My Computer)</option>`;
  } else {
    const computers = getAll(KEYS.COMPUTERS);
    select.innerHTML = computers.map(c => `<option value="${c.id}">${c.id} — ${getLabName(c.lab)}</option>`).join('');
  }
}

function studentReportIssue() {
  const user = getCurrentUser();
  const computerId = document.getElementById('student-issue-computer').value;
  const desc = document.getElementById('student-issue-desc').value.trim();
  if (!desc) { showToast('Please describe the issue', 'error'); return; }
  addItem(KEYS.ISSUES, {
    id: generateId('issue'),
    computerId,
    reportedBy: user.id,
    description: desc,
    status: 'open',
    date: new Date().toISOString().split('T')[0]
  });
  document.getElementById('student-issue-desc').value = '';
  showToast('Issue reported successfully');
  renderStudentHome(user);
  renderStudentIssues(user);
}

/* ── My Issues ── */
function renderStudentIssues(user) {
  const issues = getAll(KEYS.ISSUES).filter(i => i.reportedBy === user.id);
  const tbody = document.getElementById('student-issues-body');
  if (!issues.length) { tbody.innerHTML = `<tr><td colspan="4">${emptyState('You have not reported any issues')}</td></tr>`; return; }
  tbody.innerHTML = issues.map(i => `<tr><td>${i.computerId}</td><td>${i.description}</td><td>${statusBadge(i.status)}</td><td>${i.date}</td></tr>`).join('');
}
