/**
 * Renders the sidebar + navbar shared across every dashboard page.
 * Call initLayout(role, activeKey, pageTitle) at the bottom of each page.
 */
const NAV_ITEMS = {
  hr: [
    { key: 'dashboard', icon: '📊', label: 'Dashboard', href: 'hr-dashboard.html' },
    { key: 'employees', icon: '👥', label: 'Employees', href: 'view-employees.html' },
    { key: 'add-employee', icon: '➕', label: 'Add Employee', href: 'add-employee.html' },
    { key: 'assign-task', icon: '📝', label: 'Assign Task', href: 'assign-task.html' },
    { key: 'leaves', icon: '🗓️', label: 'Leave Requests', href: 'manage-leaves.html' }
  ],
  employee: [
    { key: 'dashboard', icon: '📊', label: 'Dashboard', href: 'employee-dashboard.html' },
    { key: 'my-tasks', icon: '✅', label: 'My Tasks', href: 'my-tasks.html' },
    { key: 'apply-leave', icon: '📝', label: 'Apply Leave', href: 'apply-leave.html' },
    { key: 'leave-status', icon: '🗓️', label: 'Leave Status', href: 'leave-status.html' },
    { key: 'profile', icon: '👤', label: 'My Profile', href: 'profile.html' }
  ]
};

function initLayout(role, activeKey, pageTitle) {
  const sidebar = document.getElementById('sidebar');
  const navbar = document.getElementById('navbar');
  if (!sidebar || !navbar) return;

  const items = NAV_ITEMS[role] || [];
  const navHtml = items.map(item => `
    <a href="${item.href}" class="${item.key === activeKey ? 'active' : ''}">
      <span class="icon">${item.icon}</span> ${item.label}
    </a>
  `).join('');

  sidebar.innerHTML = `
    <div class="sidebar-brand">
      <div class="logo-icon">ET</div>
      <div class="sidebar-brand-text">Employee T&L<small>${role === 'hr' ? 'HR Portal' : 'Employee Portal'}</small></div>
    </div>
    <nav class="sidebar-nav">${navHtml}</nav>
    <div class="sidebar-footer">
      <button class="btn-logout"><span>🚪</span> Logout</button>
    </div>
  `;

  navbar.innerHTML = `
    <div style="display:flex; align-items:center; gap:14px;">
      <button class="menu-toggle">☰</button>
      <div class="navbar-title">${pageTitle}</div>
    </div>
    <div class="navbar-right">
      <div class="user-chip">
        <div class="avatar" id="chip-avatar">?</div>
        <div>
          <div class="user-name" id="chip-user-name">-</div>
          <div class="user-role" id="chip-user-role">-</div>
        </div>
      </div>
    </div>
  `;

  // Re-run helpers now that the elements exist in the DOM
  if (typeof Auth !== 'undefined') Auth.renderUserChip();
  if (typeof initSidebarToggle === 'function') initSidebarToggle();
}
