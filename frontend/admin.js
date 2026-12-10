const accessMessage = document.getElementById('admin-access-message');
const createGameForm = document.getElementById('create-game-form');
const genreSelect = document.getElementById('game-genre');
const createGameMessage = document.getElementById('create-game-message');
const createGameButton = document.getElementById('create-game-button');

function showAccessMessage(message, isError = false, withLogin = false) {
  accessMessage.replaceChildren(document.createTextNode(message));
  accessMessage.classList.toggle('error', isError);
  if (withLogin) {
    accessMessage.append(document.createTextNode(' '));
    const link = document.createElement('a');
    link.href = 'login.html';
    link.textContent = 'Log in';
    accessMessage.appendChild(link);
  }
  accessMessage.hidden = false;
}

async function checkAdminAccess() {
  try {
    const response = await fetch(`${API}/auth/me`, { credentials: 'include' });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) {
      showAccessMessage('Log in with an admin account to use these tools.', false, true);
      return false;
    }
    if (!response.ok) throw new Error(result.message || 'Could not verify your account.');
    if (result.data?.ROLE !== 'admin') {
      showAccessMessage('Admin access is required to add games.', true);
      return false;
    }
    accessMessage.hidden = true;
    return true;
  } catch (error) {
    showAccessMessage(error.message || 'Could not verify admin access.', true);
    return false;
  }
}

async function loadGenres() {
  const response = await fetch(`${API}/games/genres`, { credentials: 'include' });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || 'Could not load game genres.');

  const genres = Array.isArray(result.data) ? result.data : [];
  genres.forEach(genre => {
    const option = document.createElement('option');
    option.value = genre.ID;
    option.textContent = genre.NAME;
    genreSelect.appendChild(option);
  });
  if (!genres.length) throw new Error('No genres are available. Add a genre before creating games.');
}

createGameForm.addEventListener('submit', async event => {
  event.preventDefault();
  createGameMessage.textContent = '';
  createGameMessage.classList.remove('form-error', 'form-success');
  createGameButton.disabled = true;

  const formData = new FormData(createGameForm);
  const payload = {
    title: String(formData.get('title') || '').trim(),
    genreId: Number(formData.get('genreId')),
    description: String(formData.get('description') || '').trim(),
    downloadUrl: String(formData.get('downloadUrl') || '').trim()
  };

  try {
    const response = await fetch(`${API}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401 || response.status === 403) {
      throw new Error(result.message || 'Admin access is required to add games.');
    }
    if (!response.ok) throw new Error(result.message || 'Could not add this game.');

    createGameMessage.replaceChildren(document.createTextNode(result.message || 'Game added. '));
    if (result.data?.ID) {
      const link = document.createElement('a');
      link.href = `game.html?id=${encodeURIComponent(result.data.ID)}`;
      link.textContent = 'View game details';
      createGameMessage.appendChild(link);
    }
    createGameMessage.classList.add('form-success');
    createGameForm.reset();
  } catch (error) {
    createGameMessage.textContent = error instanceof TypeError
      ? 'Could not reach the server. Please try again.'
      : error.message;
    createGameMessage.classList.add('form-error');
  } finally {
    createGameButton.disabled = false;
  }
});

async function initializeAdminPage() {
  const isAdmin = await checkAdminAccess();
  if (!isAdmin) return;
  try {
    await loadGenres();
    createGameForm.hidden = false;
  } catch (error) {
    showAccessMessage(error.message || 'Could not prepare the game form.', true);
  }
}

initializeAdminPage();
