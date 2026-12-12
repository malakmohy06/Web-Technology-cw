async function updateNavigationForSession() {
  const slot = document.getElementById('nav-auth');
  if (!slot) return;

  try {
    const response = await fetch(`${API}/auth/me`, { credentials: 'include' });
    if (!response.ok) return;
    const result = await response.json().catch(() => ({}));
    const user = result.data;
    if (!user) return;

    const greeting = document.createElement('span');
    greeting.className = 'nav-greeting';
    greeting.textContent = `Hi, ${user.USERNAME}`;
    const navigationItems = [greeting];
    if (user.ROLE === 'admin') {
      const adminLink = document.createElement('a');
      adminLink.className = 'admin-nav-link';
      adminLink.href = 'admin.html';
      adminLink.textContent = 'Admin tools';
      navigationItems.push(adminLink);

      const accountsLink = document.createElement('a');
      accountsLink.className = 'admin-nav-link';
      accountsLink.href = 'admin-users.html';
      accountsLink.textContent = 'Accounts';
      navigationItems.push(accountsLink);
    }
    const logoutButton = document.createElement('button');
    logoutButton.className = 'nav-logout';
    logoutButton.type = 'button';
    logoutButton.textContent = 'Log out';
    logoutButton.addEventListener('click', async () => {
      logoutButton.disabled = true;
      try {
        await fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include' });
      } finally {
        window.location.reload();
      }
    });
    navigationItems.push(logoutButton);
    slot.replaceChildren(...navigationItems);
  } catch {
    // Keep the public catalogue available if the session check cannot connect.
  }
}

updateNavigationForSession();
