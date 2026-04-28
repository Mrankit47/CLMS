/**
 * admin.js — Admin Dashboard Logic
 */

let selectedDay = 'Monday';

document.addEventListener('DOMContentLoaded', () => {
  const user = checkAuth('admin');
  if (!user) return;
  renderUserGreeting(user);
  initSidebar();
  initNavigation();
  renderDashboardHome();
  renderComputers();
  renderLabs();
  renderScheduleTabs();
  renderSchedule();
  renderIssues();
});

/* ── Section Navigation ── */
function initNavigation() {
  const links = document.querySelectorAll('.sidebar-nav a[data-section]');
  const titleMap = {
    'dashboard-home': 'Dashboard',
    'computers-section': 'Computers',
    'labs-section': 'Labs',
    'schedule-section': 'Schedule',
    'maintenance-section': 'Maintenance'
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
      // Close sidebar on mobile
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebar-overlay').classList.remove('show');
    });
  });
}

/* ═══════════════════════════
   DASHBOARD HOME
   ═══════════════════════════ */
function renderDashboardHome() {
  const computers = getAll(KEYS.COMPUTERS);
  const total = computers.length;
  const working = computers.filter(c => c.status === 'working').length;
  const faulty = computers.filter(c => c.status === 'faulty').length;
  const assigned = computers.filter(c => c.assignedTo).length;

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card"><div class="stat-icon blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg></div><div class="stat-info"><h4>Total Computers</h4><div class="number">${total}</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><div class="stat-info"><h4>Working</h4><div class="number">${working}</div></div></div>
    <div class="stat-card"><div class="stat-icon red"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></div><div class="stat-info"><h4>Faulty</h4><div class="number">${faulty}</div></div></div>
    <div class="stat-card"><div class="stat-icon amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg></div><div class="stat-info"><h4>Assigned</h4><div class="number">${assigned}</div></div></div>
  `;

  // Recent issues
  const issues = getAll(KEYS.ISSUES).slice(-5).reverse();
  const tbody = document.getElementById('recent-issues-body');
  if (!issues.length) { tbody.innerHTML = `<tr><td colspan="5">${emptyState('No issues reported yet')}</td></tr>`; return; }
  tbody.innerHTML = issues.map(i => `<tr><td>${i.id}</td><td>${i.computerId}</td><td>${i.description}</td><td>${statusBadge(i.status)}</td><td>${i.date}</td></tr>`).join('');
}

/* ═══════════════════════════
   COMPUTERS
   ═══════════════════════════ */
function renderComputers() {
  const search = (document.getElementById('computer-search')?.value || '').toLowerCase();
  const filter = document.getElementById('computer-filter')?.value || '';
  let computers = getAll(KEYS.COMPUTERS);
  if (search) computers = computers.filter(c => c.id.toLowerCase().includes(search) || getLabName(c.lab).toLowerCase().includes(search));
  if (filter) computers = computers.filter(c => c.status === filter);
  const tbody = document.getElementById('computers-body');
  if (!computers.length) { tbody.innerHTML = `<tr><td colspan="5">${emptyState('No computers found')}</td></tr>`; return; }
  tbody.innerHTML = computers.map(c => `<tr>
    <td><strong>${c.id}</strong></td>
    <td>${getLabName(c.lab)}</td>
    <td>${statusBadge(c.status)}</td>
    <td>${getUserName(c.assignedTo)}</td>
    <td><div class="actions-cell">
      <button class="btn btn-outline btn-sm" onclick="openEditComputerModal('${c.id}')">Edit</button>
      <button class="btn btn-outline btn-sm" onclick="changeComputerStatus('${c.id}')" title="Change Status">Status</button>
      <button class="btn btn-outline btn-sm" style="color:var(--danger)" onclick="deleteComputer('${c.id}')">Delete</button>
    </div></td>
  </tr>`).join('');
}

function openAddComputerModal() {
  const labs = getAll(KEYS.LABS);
  const students = getAll(KEYS.USERS).filter(u => u.role === 'student');
  const body = `
    <div class="form-group"><label>Computer ID</label><input id="m-comp-id" placeholder="e.g. PC-011"/></div>
    <div class="form-group"><label>Lab</label><select id="m-comp-lab">${labs.map(l => `<option value="${l.id}">${l.name}</option>`).join('')}</select></div>
    <div class="form-group"><label>Status</label><select id="m-comp-status"><option value="working">Working</option><option value="faulty">Faulty</option><option value="maintenance">Maintenance</option></select></div>
    <div class="form-group"><label>Assigned To</label><select id="m-comp-assign"><option value="">Unassigned</option>${students.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></div>`;
  const footer = `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="addComputer()">Add Computer</button>`;
  showModal('Add Computer', body, footer);
}

function addComputer() {
  const id = document.getElementById('m-comp-id').value.trim();
  const lab = document.getElementById('m-comp-lab').value;
  const status = document.getElementById('m-comp-status').value;
  const assignedTo = document.getElementById('m-comp-assign').value;
  if (!id) { showToast('Please enter a Computer ID', 'error'); return; }
  if (getById(KEYS.COMPUTERS, id)) { showToast('Computer ID already exists', 'error'); return; }
  addItem(KEYS.COMPUTERS, { id, lab, status, assignedTo });
  closeModal();
  renderComputers();
  renderDashboardHome();
  showToast('Computer added successfully');
}

function openEditComputerModal(id) {
  const c = getById(KEYS.COMPUTERS, id);
  if (!c) return;
  const labs = getAll(KEYS.LABS);
  const students = getAll(KEYS.USERS).filter(u => u.role === 'student');
  const body = `
    <div class="form-group"><label>Computer ID</label><input id="m-comp-id" value="${c.id}" disabled style="background:var(--bg)"/></div>
    <div class="form-group"><label>Lab</label><select id="m-comp-lab">${labs.map(l => `<option value="${l.id}" ${l.id===c.lab?'selected':''}>${l.name}</option>`).join('')}</select></div>
    <div class="form-group"><label>Status</label><select id="m-comp-status"><option value="working" ${c.status==='working'?'selected':''}>Working</option><option value="faulty" ${c.status==='faulty'?'selected':''}>Faulty</option><option value="maintenance" ${c.status==='maintenance'?'selected':''}>Maintenance</option></select></div>
    <div class="form-group"><label>Assigned To</label><select id="m-comp-assign"><option value="">Unassigned</option>${students.map(s => `<option value="${s.id}" ${s.id===c.assignedTo?'selected':''}>${s.name}</option>`).join('')}</select></div>`;
  const footer = `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveEditComputer('${id}')">Save</button>`;
  showModal('Edit Computer', body, footer);
}

function saveEditComputer(id) {
  updateItem(KEYS.COMPUTERS, id, {
    lab: document.getElementById('m-comp-lab').value,
    status: document.getElementById('m-comp-status').value,
    assignedTo: document.getElementById('m-comp-assign').value
  });
  closeModal();
  renderComputers();
  renderDashboardHome();
  showToast('Computer updated successfully');
}

function changeComputerStatus(id) {
  const c = getById(KEYS.COMPUTERS, id);
  if (!c) return;
  const body = `<div class="form-group"><label>Change Status for ${id}</label><select id="m-new-status"><option value="working" ${c.status==='working'?'selected':''}>Working</option><option value="faulty" ${c.status==='faulty'?'selected':''}>Faulty</option><option value="maintenance" ${c.status==='maintenance'?'selected':''}>Maintenance</option></select></div>`;
  const footer = `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveStatus('${id}')">Update</button>`;
  showModal('Change Status', body, footer);
}

function saveStatus(id) {
  updateItem(KEYS.COMPUTERS, id, { status: document.getElementById('m-new-status').value });
  closeModal();
  renderComputers();
  renderDashboardHome();
  showToast('Status updated');
}

function deleteComputer(id) {
  showConfirm(`Are you sure you want to delete computer <strong>${id}</strong>?`, () => {
    deleteItem(KEYS.COMPUTERS, id);
    renderComputers();
    renderDashboardHome();
    showToast('Computer deleted', 'warning');
  });
}

/* ═══════════════════════════
   LABS
   ═══════════════════════════ */
function renderLabs() {
  const labs = getAll(KEYS.LABS);
  const computers = getAll(KEYS.COMPUTERS);
  const tbody = document.getElementById('labs-body');
  if (!labs.length) { tbody.innerHTML = `<tr><td colspan="6">${emptyState('No labs created')}</td></tr>`; return; }
  tbody.innerHTML = labs.map(l => {
    const count = computers.filter(c => c.lab === l.id).length;
    return `<tr>
      <td>${l.id}</td><td><strong>${l.name}</strong></td><td>${l.location}</td><td>${l.capacity}</td><td>${count}</td>
      <td><div class="actions-cell">
        <button class="btn btn-outline btn-sm" onclick="openEditLabModal('${l.id}')">Edit</button>
        <button class="btn btn-outline btn-sm" style="color:var(--danger)" onclick="deleteLab('${l.id}')">Delete</button>
      </div></td>
    </tr>`;
  }).join('');
}

function openAddLabModal() {
  const body = `
    <div class="form-group"><label>Lab Name</label><input id="m-lab-name" placeholder="e.g. Computer Lab C"/></div>
    <div class="form-group"><label>Location</label><input id="m-lab-loc" placeholder="e.g. Block C, Room 101"/></div>
    <div class="form-group"><label>Capacity</label><input id="m-lab-cap" type="number" placeholder="e.g. 30"/></div>`;
  const footer = `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="addLab()">Add Lab</button>`;
  showModal('Add Lab', body, footer);
}

function addLab() {
  const name = document.getElementById('m-lab-name').value.trim();
  const location = document.getElementById('m-lab-loc').value.trim();
  const capacity = parseInt(document.getElementById('m-lab-cap').value) || 0;
  if (!name) { showToast('Please enter a lab name', 'error'); return; }
  addItem(KEYS.LABS, { id: generateId('lab'), name, location, capacity });
  closeModal();
  renderLabs();
  showToast('Lab created successfully');
}

function openEditLabModal(id) {
  const l = getById(KEYS.LABS, id);
  if (!l) return;
  const body = `
    <div class="form-group"><label>Lab Name</label><input id="m-lab-name" value="${l.name}"/></div>
    <div class="form-group"><label>Location</label><input id="m-lab-loc" value="${l.location}"/></div>
    <div class="form-group"><label>Capacity</label><input id="m-lab-cap" type="number" value="${l.capacity}"/></div>`;
  const footer = `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveEditLab('${id}')">Save</button>`;
  showModal('Edit Lab', body, footer);
}

function saveEditLab(id) {
  updateItem(KEYS.LABS, id, {
    name: document.getElementById('m-lab-name').value.trim(),
    location: document.getElementById('m-lab-loc').value.trim(),
    capacity: parseInt(document.getElementById('m-lab-cap').value) || 0
  });
  closeModal();
  renderLabs();
  showToast('Lab updated');
}

function deleteLab(id) {
  showConfirm('Are you sure you want to delete this lab?', () => {
    deleteItem(KEYS.LABS, id);
    renderLabs();
    showToast('Lab deleted', 'warning');
  });
}

/* ═══════════════════════════
   SCHEDULE
   ═══════════════════════════ */
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function renderScheduleTabs() {
  const container = document.getElementById('day-tabs');
  container.innerHTML = DAYS.map(d => `<button class="${d===selectedDay?'active':''}" onclick="selectDay('${d}')">${d}</button>`).join('');
}

function selectDay(day) {
  selectedDay = day;
  renderScheduleTabs();
  renderSchedule();
}

function renderSchedule() {
  const schedules = getAll(KEYS.SCHEDULES).filter(s => s.day === selectedDay);
  const tbody = document.getElementById('schedule-body');
  if (!schedules.length) { tbody.innerHTML = `<tr><td colspan="5">${emptyState('No schedule for ' + selectedDay)}</td></tr>`; return; }
  tbody.innerHTML = schedules.map(s => `<tr>
    <td>${s.time}</td><td>${getLabName(s.lab)}</td><td>${getUserName(s.teacher)}</td><td>${s.subject}</td>
    <td><button class="btn btn-outline btn-sm" style="color:var(--danger)" onclick="deleteSchedule('${s.id}')">Remove</button></td>
  </tr>`).join('');
}

function openAddScheduleModal() {
  const labs = getAll(KEYS.LABS);
  const teachers = getAll(KEYS.USERS).filter(u => u.role === 'teacher');
  const body = `
    <div class="form-group"><label>Day</label><select id="m-sch-day">${DAYS.map(d => `<option value="${d}" ${d===selectedDay?'selected':''}>${d}</option>`).join('')}</select></div>
    <div class="form-group"><label>Time Slot</label><input id="m-sch-time" placeholder="e.g. 09:00 - 10:00"/></div>
    <div class="form-group"><label>Lab</label><select id="m-sch-lab">${labs.map(l => `<option value="${l.id}">${l.name}</option>`).join('')}</select></div>
    <div class="form-group"><label>Teacher</label><select id="m-sch-teacher">${teachers.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</select></div>
    <div class="form-group"><label>Subject</label><input id="m-sch-subject" placeholder="e.g. Data Structures"/></div>`;
  const footer = `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="addSchedule()">Add Slot</button>`;
  showModal('Add Schedule Slot', body, footer);
}

function addSchedule() {
  const day = document.getElementById('m-sch-day').value;
  const time = document.getElementById('m-sch-time').value.trim();
  const lab = document.getElementById('m-sch-lab').value;
  const teacher = document.getElementById('m-sch-teacher').value;
  const subject = document.getElementById('m-sch-subject').value.trim();
  if (!time || !subject) { showToast('Please fill all fields', 'error'); return; }
  addItem(KEYS.SCHEDULES, { id: generateId('sch'), day, time, lab, teacher, subject });
  closeModal();
  selectedDay = day;
  renderScheduleTabs();
  renderSchedule();
  showToast('Schedule slot added');
}

function deleteSchedule(id) {
  showConfirm('Remove this schedule slot?', () => {
    deleteItem(KEYS.SCHEDULES, id);
    renderSchedule();
    showToast('Slot removed', 'warning');
  });
}

/* ═══════════════════════════
   MAINTENANCE / ISSUES
   ═══════════════════════════ */
function renderIssues() {
  const issues = getAll(KEYS.ISSUES);
  const tbody = document.getElementById('issues-body');
  if (!issues.length) { tbody.innerHTML = `<tr><td colspan="7">${emptyState('No issues reported')}</td></tr>`; return; }
  tbody.innerHTML = issues.map(i => `<tr>
    <td>${i.id}</td><td>${i.computerId}</td><td>${getUserName(i.reportedBy)}</td><td>${i.description}</td><td>${statusBadge(i.status)}</td><td>${i.date}</td>
    <td>${i.status !== 'resolved' ? `<button class="btn btn-success btn-sm" onclick="resolveIssue('${i.id}')">Resolve</button>` : '<span style="color:var(--text-muted)">Done</span>'}</td>
  </tr>`).join('');
}

function resolveIssue(id) {
  updateItem(KEYS.ISSUES, id, { status: 'resolved' });
  renderIssues();
  renderDashboardHome();
  showToast('Issue marked as resolved');
}
