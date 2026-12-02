/**
 * Session helpers shared by every protected page.
 */
const Auth = {
  getToken() { return localStorage.getItem('token'); },

  getUser() {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },

  saveSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  /**
   * Call at the top of every protected page.
   * Redirects to login if not authenticated, or to the correct
   * dashboard if the logged-in user's role doesn't match the page.
   */
  guard(requiredRole) {
    if (!this.isLoggedIn()) {
      window.location.href = 'index.html';
      return null;
    }
    const user = this.getUser();
    if (requiredRole && user.role !== requiredRole) {
      window.location.href = user.role === 'hr' ? 'hr-dashboard.html' : 'employee-dashboard.html';
      return null;
    }
    return user;
  },

  /**
   * Populates the navbar user chip + sidebar active link + logout button
   * on any page that includes the standard layout markup.
   */
  renderUserChip() {
    const user = this.getUser();
    if (!user) return;

    const nameEl = document.getElementById('chip-user-name');
    const roleEl = document.getElementById('chip-user-role');
    const avatarEl = document.getElementById('chip-avatar');

    if (nameEl) nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = user.role;
    if (avatarEl) avatarEl.textContent = getInitials(user.name);

    document.querySelectorAll('.btn-logout').forEach(btn => {
      btn.addEventListener('click', () => this.logout());
    });
  }
};

document.addEventListener('DOMContentLoaded', () => Auth.renderUserChip());
