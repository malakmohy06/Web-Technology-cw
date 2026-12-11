const accountsAccessMessage = document.getElementById('accounts-access-message');
const accountsList = document.getElementById('accounts-list');
const accountsCount = document.getElementById('accounts-count');

function showAccountsMessage(message, type = '') {
  accountsAccessMessage.replaceChildren(document.createTextNode(message));
  accountsAccessMessage.classList.remove('is-error', 'is-success');
  if (type) accountsAccessMessage.classList.add(`is-${type}`);
  accountsAccessMessage.hidden = !message;
}

function makeAccountCard(account) {
  const card = document.createElement('article');
  card.className = 'account-card';

  const identity = document.createElement('div');
  identity.className = 'account-identity';

  const username = document.createElement('h2');
  username.textContent = account.USERNAME || 'Unnamed account';
  const email = document.createElement('p');
  email.className = 'account-email';
  email.textContent = account.EMAIL || 'No email address';
  identity.append(username, email);

  const actions = document.createElement('div');
  actions.className = 'account-actions';
  const role = document.createElement('span');
  const isPlayer = account.ROLE === 'user';
  role.className = `account-role${isPlayer ? '' : ' account-role-admin'}`;
  role.textContent = isPlayer ? 'Player' : 'Admin';
  actions.appendChild(role);

  if (isPlayer) {
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'account-remove-button';
    removeButton.textContent = 'Remove account';
    removeButton.addEventListener('click', () => removeAccount(account, removeButton));
    actions.appendChild(removeButton);
  }

  card.append(identity, actions);
  return card;
}

async function loadAccounts() {
  accountsList.setAttribute('aria-busy', 'true');
  accountsList.replaceChildren();
  accountsCount.textContent = '';
  showAccountsMessage('Checking admin access…');

  try {
    const sessionResponse = await fetch(`${API}/auth/me`, { credentials: 'include' });
    const sessionResult = await sessionResponse.json().catch(() => ({}));
    if (sessionResponse.status === 401) {
      showAccountsMessage('Log in with an admin account to view accounts.', 'error');
      return;
    }
    if (!sessionResponse.ok) {
      throw new Error(sessionResult.message || 'Could not verify admin access.');
    }
    if (sessionResult.data?.ROLE !== 'admin') {
      showAccountsMessage('Admin access is required to view accounts.', 'error');
      return;
    }

    showAccountsMessage('Loading accounts…');
    const response = await fetch(`${API}/users`, { credentials: 'include' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not load accounts.');

    const accounts = Array.isArray(result.data) ? result.data : [];
    accountsCount.textContent = `${accounts.length} ${accounts.length === 1 ? 'account' : 'accounts'}`;
    if (!accounts.length) {
      const empty = document.createElement('p');
      empty.className = 'accounts-empty';
      empty.textContent = 'There are no accounts to show.';
      accountsList.appendChild(empty);
    } else {
      accountsList.replaceChildren(...accounts.map(makeAccountCard));
    }
    showAccountsMessage('');
  } catch (error) {
    accountsList.replaceChildren();
    showAccountsMessage(error.message || 'Could not load accounts.', 'error');
  } finally {
    accountsList.setAttribute('aria-busy', 'false');
  }
}

async function removeAccount(account, button) {
  const confirmed = window.confirm(
    `Remove ${account.USERNAME || 'this player account'}? This also removes their comments and backlog entries.`
  );
  if (!confirmed) return;

  button.disabled = true;
  showAccountsMessage('Removing account…');
  try {
    const response = await fetch(`${API}/users/${encodeURIComponent(account.ID)}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not remove the account.');

    await loadAccounts();
    showAccountsMessage(result.message || 'Account removed successfully.', 'success');
  } catch (error) {
    showAccountsMessage(error.message || 'Could not remove the account.', 'error');
    button.disabled = false;
  }
}

loadAccounts();
