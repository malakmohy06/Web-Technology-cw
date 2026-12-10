const backlogGrid = document.getElementById('backlog-grid');
const countLabel = document.getElementById('backlog-count');
const pageLabel = document.getElementById('backlog-page');
const previousButton = document.getElementById('backlog-previous');
const nextButton = document.getElementById('backlog-next');
const backlogTake = 6;
const statuses = ['Plan to Play', 'Playing', 'Completed'];
let currentPage = 1;
let totalPages = 1;

function showBacklogMessage(message, { isError = false, withLogin = false, retry = false } = {}) {
  const panel = document.createElement('div');
  panel.className = isError ? 'state-message error' : 'state-message';
  panel.appendChild(document.createTextNode(message));

  if (withLogin) {
    panel.append(' ');
    const loginLink = document.createElement('a');
    loginLink.href = 'login.html';
    loginLink.textContent = 'Log in';
    const signupLink = document.createElement('a');
    signupLink.href = 'signup.html';
    signupLink.textContent = 'Create an account';
    panel.append(loginLink, document.createTextNode(' · '), signupLink);
  }

  if (retry) {
    const retryButton = document.createElement('button');
    retryButton.type = 'button';
    retryButton.className = 'retry-button';
    retryButton.textContent = 'Try again';
    retryButton.addEventListener('click', () => loadBacklog(currentPage));
    panel.append(document.createElement('br'), retryButton);
  }

  backlogGrid.replaceChildren(panel);
}

function createBacklogCard(game) {
  const card = document.createElement('article');
  card.className = 'game-card backlog-card';

  const topline = document.createElement('div');
  topline.className = 'card-topline';
  const genre = document.createElement('span');
  genre.className = 'genre-pill';
  genre.textContent = game.GENRE || 'Game';
  const gameId = document.createElement('span');
  gameId.className = 'game-id';
  gameId.textContent = `#${game.ID}`;
  topline.append(genre, gameId);

  const title = document.createElement('h2');
  title.textContent = game.TITLE;
  const detailsLink = document.createElement('a');
  detailsLink.className = 'card-details-link';
  detailsLink.href = `game.html?id=${encodeURIComponent(game.ID)}`;
  detailsLink.textContent = 'View details →';

  const statusField = document.createElement('label');
  statusField.className = 'backlog-status-field';
  statusField.textContent = 'Status';
  const select = document.createElement('select');
  select.className = 'backlog-status';
  select.setAttribute('aria-label', `Status for ${game.TITLE}`);
  statuses.forEach(status => {
    const option = document.createElement('option');
    option.value = status;
    option.textContent = status;
    select.appendChild(option);
  });
  select.value = statuses.includes(game.STATUS) ? game.STATUS : statuses[0];
  let savedStatus = select.value;
  statusField.appendChild(select);

  const actions = document.createElement('div');
  actions.className = 'backlog-status-actions';
  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'backlog-button';
  saveButton.textContent = 'Save status';
  saveButton.disabled = true;
  const message = document.createElement('p');
  message.className = 'form-message backlog-card-message';
  message.setAttribute('role', 'status');
  message.setAttribute('aria-live', 'polite');

  select.addEventListener('change', () => {
    saveButton.disabled = select.value === savedStatus;
    message.textContent = '';
    message.classList.remove('form-error', 'form-success');
  });

  saveButton.addEventListener('click', async () => {
    saveButton.disabled = true;
    message.textContent = '';
    message.classList.remove('form-error', 'form-success');
    try {
      const response = await fetch(`${API}/backlog/${encodeURIComponent(game.ID)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: select.value })
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) {
        showBacklogMessage(result.message || 'Your session has ended.', { withLogin: true });
        return;
      }
      if (!response.ok) throw new Error(result.message || 'Could not update this game.');
      message.textContent = result.message || 'Status updated.';
      message.classList.add('form-success');
      savedStatus = select.value;
      saveButton.disabled = true;
    } catch (error) {
      message.textContent = error instanceof TypeError
        ? 'Could not reach the server. Please try again.'
        : error.message;
      message.classList.add('form-error');
      saveButton.disabled = false;
    }
  });

  actions.append(saveButton, message);
  card.append(topline, title, detailsLink, statusField, actions);
  return card;
}

async function loadBacklog(page = 1) {
  currentPage = page;
  backlogGrid.setAttribute('aria-busy', 'true');
  countLabel.textContent = 'Loading your games…';
  pageLabel.textContent = `Page ${page}`;
  previousButton.disabled = true;
  nextButton.disabled = true;
  showBacklogMessage('Loading your backlog…');

  try {
    const response = await fetch(`${API}/backlog?page=${page}&take=${backlogTake}`, {
      credentials: 'include'
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) {
      countLabel.textContent = 'Your personal collection';
      showBacklogMessage(result.message || 'Log in to see your saved games.', { withLogin: true });
      pageLabel.textContent = 'Page 1';
      return;
    }
    if (!response.ok) throw new Error(result.message || 'Could not load your backlog.');

    const games = Array.isArray(result.data) ? result.data : [];
    const total = Number(result.total) || 0;
    totalPages = Math.max(1, Number(result.totalPages) || 1);
    countLabel.textContent = `${total} ${total === 1 ? 'game' : 'games'} saved`;
    pageLabel.textContent = `Page ${currentPage} of ${totalPages}`;
    if (games.length) {
      backlogGrid.replaceChildren(...games.map(createBacklogCard));
    } else {
      const panel = document.createElement('div');
      panel.className = 'state-message';
      panel.append('Your backlog is empty. ', Object.assign(document.createElement('a'), {
        href: '/#games',
        textContent: 'Explore games'
      }));
      backlogGrid.replaceChildren(panel);
    }
    previousButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages;
  } catch (error) {
    countLabel.textContent = 'Your personal collection';
    showBacklogMessage(error.message || 'Could not load your backlog.', { isError: true, retry: true });
    pageLabel.textContent = `Page ${currentPage}`;
  } finally {
    backlogGrid.setAttribute('aria-busy', 'false');
  }
}

previousButton.addEventListener('click', () => {
  if (currentPage > 1) loadBacklog(currentPage - 1);
});
nextButton.addEventListener('click', () => {
  if (currentPage < totalPages) loadBacklog(currentPage + 1);
});

loadBacklog();
