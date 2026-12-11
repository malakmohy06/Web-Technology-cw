const gameGrid = document.getElementById('game-grid');
const countLabel = document.getElementById('catalogue-count');
const pageIndicator = document.getElementById('page-indicator');
const previousButton = document.getElementById('previous-page');
const nextButton = document.getElementById('next-page');
const filterForm = document.getElementById('catalogue-filters');
const searchInput = document.getElementById('game-search');
const genreFilter = document.getElementById('genre-filter');
const filterMessage = document.getElementById('filter-message');
const take = 6;
let currentPage = 1;
let totalPages = 1;

function showMessage(message, isError = false) {
  gameGrid.replaceChildren();
  const panel = document.createElement('div');
  panel.className = isError ? 'state-message error' : 'state-message';
  panel.textContent = message;
  gameGrid.appendChild(panel);
}

function makeCard(game) {
  const card = document.createElement('article');
  card.className = 'game-card';

  if (game.IMAGE_URL) {
    const image = document.createElement('img');
    image.className = 'game-card-image';
    image.src = game.IMAGE_URL;
    image.alt = `${game.TITLE} artwork`;
    image.addEventListener('error', () => image.remove(), { once: true });
    card.appendChild(image);
  }

  const content = document.createElement('div');
  content.className = 'game-card-content';

  const topline = document.createElement('div');
  topline.className = 'card-topline';
  const genre = document.createElement('span');
  genre.className = 'genre-pill';
  genre.textContent = game.GENRE || 'Game';
  const gameId = document.createElement('span');
  gameId.className = 'game-id';
  gameId.textContent = `#${game.ID}`;
  topline.append(genre, gameId);

  const title = document.createElement('h3');
  title.textContent = game.TITLE;

  const ratingLine = document.createElement('div');
  ratingLine.className = 'rating-line';
  const ratingCount = Number(game.RATING_COUNT) || 0;
  const rating = Number(game.AVERAGE_RATING) || 0;
  if (ratingCount > 0) {
    const stars = document.createElement('span');
    stars.className = 'rating-stars';
    stars.setAttribute('aria-label', `Average rating ${rating} out of 5`);
    stars.textContent = '★'.repeat(Math.max(0, Math.min(5, rating))) + '☆'.repeat(5 - Math.max(0, Math.min(5, rating)));
    const label = document.createElement('span');
    label.textContent = `${rating}/5 · ${ratingCount} ${ratingCount === 1 ? 'rating' : 'ratings'}`;
    ratingLine.append(stars, label);
  } else {
    const label = document.createElement('span');
    label.className = 'rating-empty';
    label.textContent = 'Not rated yet';
    ratingLine.appendChild(label);
  }

  content.append(topline, title);

  if (game.CAPTION) {
    const caption = document.createElement('p');
    caption.className = 'game-caption';
    caption.textContent = game.CAPTION;
    content.appendChild(caption);
  }
  content.appendChild(ratingLine);

  const detailsLink = document.createElement('a');
  detailsLink.className = 'card-details-link';
  detailsLink.href = `game.html?id=${encodeURIComponent(game.ID)}`;
  detailsLink.textContent = 'View details →';
  content.appendChild(detailsLink);
  card.appendChild(content);
  return card;
}

async function loadGames(page = 1) {
  currentPage = page;
  gameGrid.setAttribute('aria-busy', 'true');
  showMessage('Loading games…');
  countLabel.textContent = 'Loading the collection…';
  previousButton.disabled = true;
  nextButton.disabled = true;

  try {
    const params = new URLSearchParams({ page: String(currentPage), take: String(take) });
    const search = searchInput.value.trim();
    if (search) params.set('search', search);
    if (genreFilter.value) params.set('genreId', genreFilter.value);

    const response = await fetch(`${API}/games?${params.toString()}`, {
      credentials: 'include'
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not load games.');

    const games = Array.isArray(result.data) ? result.data : [];
    totalPages = Math.max(1, Number(result.totalPages) || 1);
    gameGrid.replaceChildren();
    if (games.length === 0) {
      const hasFilters = Boolean(search || genreFilter.value);
      showMessage(hasFilters ? 'No games match those filters.' : 'No games in the collection yet. Check back soon!');
    } else {
      games.forEach(game => gameGrid.appendChild(makeCard(game)));
    }

    const total = Number(result.total) || 0;
    countLabel.textContent = `${total} ${total === 1 ? 'game' : 'games'} to discover`;
    pageIndicator.textContent = `Page ${currentPage} of ${totalPages}`;
    previousButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages;
  } catch (error) {
    countLabel.textContent = 'The collection is taking a little break.';
    showMessage(error.message || 'Could not load games. Is the backend running?', true);
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'retry-button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => loadGames(currentPage));
    gameGrid.firstElementChild.appendChild(document.createElement('br'));
    gameGrid.firstElementChild.appendChild(retry);
    pageIndicator.textContent = `Page ${currentPage}`;
  } finally {
    gameGrid.setAttribute('aria-busy', 'false');
  }
}

async function loadGenres() {
  try {
    const response = await fetch(`${API}/games/genres`);
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not load genres.');

    const genres = Array.isArray(result.data) ? result.data : [];
    genres.forEach(genre => {
      const option = document.createElement('option');
      option.value = genre.ID;
      option.textContent = genre.NAME;
      genreFilter.appendChild(option);
    });
    filterMessage.textContent = '';
  } catch {
    genreFilter.disabled = true;
    filterMessage.textContent = 'Genre filter is unavailable right now.';
  }
}

filterForm.addEventListener('submit', event => {
  event.preventDefault();
  loadGames(1);
});
genreFilter.addEventListener('change', () => loadGames(1));
document.getElementById('clear-game-filters').addEventListener('click', () => {
  searchInput.value = '';
  genreFilter.value = '';
  loadGames(1);
});

previousButton.addEventListener('click', () => {
  if (currentPage > 1) loadGames(currentPage - 1);
});
nextButton.addEventListener('click', () => {
  if (currentPage < totalPages) loadGames(currentPage + 1);
});

async function startCountdown() {
  const display = document.getElementById('countdown-display');

  try {
    const response = await fetch(`${API}/countdown`);
    if (!response.ok) throw new Error('Countdown unavailable.');
    const { remainingMs } = await response.json();
    const endAt = performance.now() + Math.max(0, Number(remainingMs) || 0);
    let timer;

    function updateCountdown() {
      const secondsLeft = Math.ceil(Math.max(0, endAt - performance.now()) / 1000);
      const days = Math.floor(secondsLeft / 86400);
      const hours = Math.floor((secondsLeft % 86400) / 3600);
      const minutes = Math.floor((secondsLeft % 3600) / 60);
      const seconds = secondsLeft % 60;

      display.textContent = secondsLeft === 0
        ? 'It is release day in Egypt!'
        : `${days}d ${hours}h ${minutes}m ${seconds}s`;

      if (secondsLeft === 0) clearInterval(timer);
    }

    updateCountdown();
    if (remainingMs > 0) timer = setInterval(updateCountdown, 1000);
  } catch (error) {
    display.textContent = 'Countdown unavailable.';
  }
}

startCountdown();
loadGenres();
loadGames();
