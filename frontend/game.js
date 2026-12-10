const gameId = new URLSearchParams(window.location.search).get('id');
const detailsState = document.getElementById('details-state');
const detailsCard = document.getElementById('game-details');
const ratingList = document.getElementById('rating-list');
const commentList = document.getElementById('comment-list');

function addEmptyState(target, text) {
  const message = document.createElement('p');
  message.className = 'activity-empty';
  message.textContent = text;
  target.replaceChildren(message);
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
}

function renderRatingSummary(game) {
  const score = Math.max(0, Math.min(5, Number(game.AVERAGE_RATING) || 0));
  const count = Number(game.RATING_COUNT) || 0;
  const stars = document.createElement('span');
  stars.className = 'rating-stars';
  stars.setAttribute('aria-label', `${score} out of 5`);
  stars.textContent = '★'.repeat(score) + '☆'.repeat(5 - score);
  const text = document.createElement('span');
  text.textContent = count ? `${score}/5 · ${count} ${count === 1 ? 'rating' : 'ratings'}` : 'Not rated yet';
  document.getElementById('game-rating').replaceChildren(stars, text);
}

function renderRatings(ratings) {
  if (!ratings.length) return addEmptyState(ratingList, 'No ratings yet.');
  ratingList.replaceChildren();
  ratings.forEach(rating => {
    const item = document.createElement('article');
    item.className = 'activity-item';
    const heading = document.createElement('div');
    heading.className = 'activity-heading';
    const name = document.createElement('strong');
    name.textContent = rating.USERNAME;
    const score = document.createElement('span');
    score.className = 'rating-stars';
    score.setAttribute('aria-label', `${rating.RATING} out of 5`);
    score.textContent = `${'★'.repeat(rating.RATING)}${'☆'.repeat(5 - rating.RATING)} ${rating.RATING}/5`;
    heading.append(name, score);
    const date = document.createElement('time');
    date.className = 'activity-date';
    date.textContent = formatDate(rating.CREATED_AT);
    item.append(heading, date);
    ratingList.appendChild(item);
  });
}

function renderComments(comments) {
  if (!comments.length) return addEmptyState(commentList, 'No comments yet.');
  commentList.replaceChildren();
  comments.forEach(comment => {
    const item = document.createElement('article');
    item.className = 'activity-item';
    const heading = document.createElement('div');
    heading.className = 'activity-heading';
    const name = document.createElement('strong');
    name.textContent = comment.USERNAME;
    const date = document.createElement('time');
    date.className = 'activity-date';
    date.textContent = formatDate(comment.CREATED_AT);
    date.dateTime = comment.CREATED_AT || '';
    const body = document.createElement('p');
    body.className = 'activity-text';
    body.textContent = comment.COMMENT_TEXT;
    heading.append(name, date);
    item.append(heading, body);
    commentList.appendChild(item);
  });
}

async function loadDetails() {
  if (!/^[1-9]\d*$/.test(gameId || '')) {
    detailsState.textContent = 'That game link is not valid.';
    detailsState.classList.add('error');
    return;
  }

  try {
    const [gameResponse, ratingsResponse, commentsResponse] = await Promise.all([
      fetch(`${API}/games/${gameId}`, { credentials: 'include' }),
      fetch(`${API}/games/${gameId}/ratings`, { credentials: 'include' }),
      fetch(`${API}/games/${gameId}/comments`, { credentials: 'include' })
    ]);
    const [gameResult, ratingsResult, commentsResult] = await Promise.all([
      gameResponse.json().catch(() => ({})),
      ratingsResponse.json().catch(() => ({})),
      commentsResponse.json().catch(() => ({}))
    ]);
    if (!gameResponse.ok) throw new Error(gameResult.message || 'Could not load this game.');
    if (!ratingsResponse.ok) throw new Error(ratingsResult.message || 'Could not load ratings.');
    if (!commentsResponse.ok) throw new Error(commentsResult.message || 'Could not load comments.');

    const game = gameResult.data;
    document.title = `${game.TITLE} · Gaming Hub`;
    document.getElementById('game-genre').textContent = game.GENRE || 'Game';
    document.getElementById('game-title').textContent = game.TITLE;
    document.getElementById('game-description').textContent = game.DESCRIPTION || 'No description has been added for this game yet.';
    renderRatingSummary(game);
    if (game.DOWNLOAD_URL) {
      const link = document.getElementById('download-link');
      link.href = game.DOWNLOAD_URL;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.hidden = false;
    }
    renderRatings(Array.isArray(ratingsResult.data) ? ratingsResult.data : []);
    renderComments(Array.isArray(commentsResult.data) ? commentsResult.data : []);
    detailsState.hidden = true;
    detailsCard.hidden = false;
  } catch (error) {
    detailsState.textContent = error.message || 'Could not load this game.';
    detailsState.classList.add('error');
  }
}

loadDetails();
