const accessMessage = document.getElementById('admin-access-message');
const createGameForm = document.getElementById('create-game-form');
const genreSelect = document.getElementById('game-genre');
const createGameMessage = document.getElementById('create-game-message');
const createGameButton = document.getElementById('create-game-button');
const cancelEditButton = document.getElementById('cancel-edit-button');
const manageGamesSection = document.getElementById('manage-games-section');
const adminGamesList = document.getElementById('admin-games-list');
const adminGamesCount = document.getElementById('admin-games-count');
const adminGamesPageLabel = document.getElementById('admin-games-page');
const adminGamesPrevious = document.getElementById('admin-games-previous');
const adminGamesNext = document.getElementById('admin-games-next');
const manageGamesMessage = document.getElementById('manage-games-message');
const pageSize = 6;
let editingGameId = null;
let gamesPage = 1;
let gamesTotalPages = 1;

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
      showAccessMessage('Admin access is required to manage games.', true);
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

function showManageMessage(message, isError = false) {
  manageGamesMessage.textContent = message;
  manageGamesMessage.classList.remove('form-error', 'form-success');
  if (message) manageGamesMessage.classList.add(isError ? 'form-error' : 'form-success');
}

function makeAdminGameCard(game) {
  const card = document.createElement('article');
  card.className = 'admin-game-item';
  const info = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = game.TITLE;
  const genre = document.createElement('p');
  genre.className = 'admin-game-genre';
  genre.textContent = `${game.GENRE || 'Game'} · #${game.ID}`;
  info.append(title, genre);

  const actions = document.createElement('div');
  actions.className = 'admin-game-actions';
  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.className = 'admin-secondary-button';
  editButton.textContent = 'Edit';
  editButton.addEventListener('click', () => beginGameEdit(game.ID));
  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'admin-danger-button';
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', () => deleteAdminGame(game, deleteButton));
  actions.append(editButton, deleteButton);
  card.append(info, actions);
  return card;
}

async function loadAdminGames(page = 1) {
  gamesPage = page;
  adminGamesList.setAttribute('aria-busy', 'true');
  adminGamesList.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'activity-empty';
  loading.textContent = 'Loading games…';
  adminGamesList.appendChild(loading);
  adminGamesPrevious.disabled = true;
  adminGamesNext.disabled = true;

  try {
    const response = await fetch(`${API}/games?page=${page}&take=${pageSize}`, { credentials: 'include' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not load the game list.');
    const games = Array.isArray(result.data) ? result.data : [];
    const total = Number(result.total) || 0;
    gamesTotalPages = Math.max(1, Number(result.totalPages) || 1);
    if (gamesPage > gamesTotalPages) {
      return await loadAdminGames(gamesTotalPages);
    }
    adminGamesCount.textContent = `${total} ${total === 1 ? 'game' : 'games'}`;
    adminGamesPageLabel.textContent = `Page ${gamesPage} of ${gamesTotalPages}`;
    if (games.length) {
      adminGamesList.replaceChildren(...games.map(makeAdminGameCard));
    } else {
      const empty = document.createElement('p');
      empty.className = 'activity-empty';
      empty.textContent = 'There are no games in the collection yet.';
      adminGamesList.replaceChildren(empty);
    }
    adminGamesPrevious.disabled = gamesPage <= 1;
    adminGamesNext.disabled = gamesPage >= gamesTotalPages;
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'activity-empty form-error';
    message.textContent = error.message || 'Could not load the game list.';
    adminGamesList.replaceChildren(message);
    adminGamesPageLabel.textContent = `Page ${gamesPage}`;
  } finally {
    adminGamesList.setAttribute('aria-busy', 'false');
  }
}

async function beginGameEdit(gameId) {
  showManageMessage('');
  try {
    const response = await fetch(`${API}/games/${encodeURIComponent(gameId)}`, { credentials: 'include' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not load this game for editing.');
    const game = result.data;
    const genreOption = Array.from(genreSelect.options).find(option => option.textContent === game.GENRE);
    if (!genreOption) throw new Error('The game’s genre is no longer available.');

    createGameForm.elements.title.value = game.TITLE || '';
    createGameForm.elements.genreId.value = genreOption.value;
    createGameForm.elements.caption.value = game.CAPTION || '';
    createGameForm.elements.description.value = game.DESCRIPTION || '';
    createGameForm.elements.imageUrl.value = game.IMAGE_URL || '';
    createGameForm.elements.downloadUrl.value = game.DOWNLOAD_URL || '';
    editingGameId = game.ID;
    document.getElementById('admin-title').textContent = 'Edit game';
    document.querySelector('.admin-intro').textContent = `Update the details for ${game.TITLE}.`;
    createGameButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    createGameMessage.textContent = '';
    createGameMessage.classList.remove('form-error', 'form-success');
    createGameForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    createGameForm.elements.title.focus();
  } catch (error) {
    showManageMessage(error.message || 'Could not open this game for editing.', true);
  }
}

function resetGameEditor() {
  editingGameId = null;
  createGameForm.reset();
  document.getElementById('admin-title').textContent = 'Add a game';
  document.querySelector('.admin-intro').textContent = 'Add a game and its details to the Gaming Hub collection.';
  createGameButton.textContent = 'Add game';
  cancelEditButton.hidden = true;
  createGameMessage.textContent = '';
  createGameMessage.classList.remove('form-error', 'form-success');
}

async function deleteAdminGame(game, button) {
  if (!window.confirm(`Delete “${game.TITLE}” from the collection?`)) return;
  button.disabled = true;
  showManageMessage('');
  try {
    const response = await fetch(`${API}/games/${encodeURIComponent(game.ID)}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not delete this game.');
    showManageMessage(result.message || 'Game deleted.');
    if (editingGameId === game.ID) resetGameEditor();
    await loadAdminGames(gamesPage);
  } catch (error) {
    showManageMessage(error.message || 'Could not delete this game.', true);
    button.disabled = false;
  }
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
    caption: String(formData.get('caption') || '').trim(),
    description: String(formData.get('description') || '').trim(),
    imageUrl: String(formData.get('imageUrl') || '').trim(),
    downloadUrl: String(formData.get('downloadUrl') || '').trim()
  };

  try {
    const response = await fetch(`${API}${editingGameId ? `/games/${encodeURIComponent(editingGameId)}` : '/games'}`, {
      method: editingGameId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401 || response.status === 403) {
      throw new Error(result.message || 'Admin access is required to change games.');
    }
    if (!response.ok) throw new Error(result.message || (editingGameId ? 'Could not update this game.' : 'Could not add this game.'));

    const changedGameId = editingGameId || result.data?.ID;
    const successText = result.message || (editingGameId ? 'Game updated. ' : 'Game added. ');
    resetGameEditor();
    createGameMessage.replaceChildren(document.createTextNode(`${successText} `));
    if (changedGameId) {
      const link = document.createElement('a');
      link.href = `game.html?id=${encodeURIComponent(changedGameId)}`;
      link.textContent = 'View game details';
      createGameMessage.appendChild(link);
    }
    createGameMessage.classList.add('form-success');
    await loadAdminGames(1);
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
    manageGamesSection.hidden = false;
    await loadAdminGames();
  } catch (error) {
    showAccessMessage(error.message || 'Could not prepare the game form.', true);
  }
}

cancelEditButton.addEventListener('click', resetGameEditor);
adminGamesPrevious.addEventListener('click', () => {
  if (gamesPage > 1) loadAdminGames(gamesPage - 1);
});
adminGamesNext.addEventListener('click', () => {
  if (gamesPage < gamesTotalPages) loadAdminGames(gamesPage + 1);
});

initializeAdminPage();
