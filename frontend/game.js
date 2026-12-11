const gameId = new URLSearchParams(window.location.search).get('id');
const detailsState = document.getElementById('details-state');
const detailsCard = document.getElementById('game-details');
const ratingList = document.getElementById('rating-list');
const commentList = document.getElementById('comment-list');
const contributionSection = document.getElementById('community-contribution');
const contributionForms = document.getElementById('community-forms');
const communityAccess = document.getElementById('community-access');
const backlogButton = document.getElementById('add-backlog-button');
const backlogMessage = document.getElementById('backlog-message');
const moderationMessage = document.getElementById('moderation-message');
let isAdmin = false;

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

function createModerationButton(recordType, recordId, username) {
  if (!isAdmin) return null;
  const button = document.createElement('button');
  const label = recordType === 'comments' ? 'comment' : 'rating';
  button.type = 'button';
  button.className = 'moderation-remove';
  button.textContent = 'Remove';
  button.setAttribute('aria-label', `Remove ${label} by ${username}`);
  button.addEventListener('click', async () => {
    if (!window.confirm(`Remove this ${label}?`)) return;
    button.disabled = true;
    moderationMessage.textContent = '';
    moderationMessage.classList.remove('form-error', 'form-success');
    try {
      const response = await fetch(`${API}/games/${recordType}/${encodeURIComponent(recordId)}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || `Could not remove this ${label}.`);
      moderationMessage.textContent = result.message || `${label} removed.`;
      moderationMessage.classList.add('form-success');
      moderationMessage.hidden = false;
      await loadDetails();
    } catch (error) {
      moderationMessage.textContent = error instanceof TypeError
        ? 'Could not reach the server. Please try again.'
        : error.message;
      moderationMessage.classList.add('form-error');
      moderationMessage.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
  return button;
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
    const removeButton = createModerationButton('ratings', rating.ID, rating.USERNAME);
    if (removeButton) heading.appendChild(removeButton);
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
    const removeButton = createModerationButton('comments', comment.ID, comment.USERNAME);
    if (removeButton) heading.appendChild(removeButton);
    item.append(heading, body);
    commentList.appendChild(item);
  });
}

function showLoginPrompt(message = 'Log in or create an account to save games, rate, and comment.') {
  communityAccess.replaceChildren(document.createTextNode(`${message} `));
  const loginLink = document.createElement('a');
  loginLink.href = 'login.html';
  loginLink.textContent = 'Log in';
  const separator = document.createTextNode(' · ');
  const signupLink = document.createElement('a');
  signupLink.href = 'signup.html';
  signupLink.textContent = 'Create account';
  communityAccess.append(loginLink, separator, signupLink);
  communityAccess.hidden = false;
  contributionForms.hidden = true;
  backlogButton.hidden = true;
}

async function loadContributionAccess() {
  contributionSection.hidden = false;
  isAdmin = false;
  try {
    const response = await fetch(`${API}/auth/me`, { credentials: 'include' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.data) {
      showLoginPrompt();
      return;
    }
    communityAccess.hidden = true;
    contributionForms.hidden = false;
    backlogButton.hidden = false;
    isAdmin = result.data.ROLE === 'admin';
  } catch {
    communityAccess.textContent = 'Could not check your sign-in. Refresh the page and try again.';
    communityAccess.hidden = false;
    contributionForms.hidden = true;
  }
}

backlogButton.addEventListener('click', async () => {
  backlogButton.disabled = true;
  backlogMessage.textContent = '';
  backlogMessage.classList.remove('form-error', 'form-success');

  try {
    const response = await fetch(`${API}/backlog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ gameId: Number(gameId) })
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) {
      showLoginPrompt(result.message || 'Your session has ended. Log in to continue.');
      return;
    }
    if (!response.ok && response.status !== 409) {
      throw new Error(result.message || 'Could not add this game to your backlog.');
    }

    backlogMessage.textContent = result.message || 'Game added to backlog.';
    backlogMessage.classList.add('form-success');
  } catch (error) {
    backlogMessage.textContent = error instanceof TypeError
      ? 'Could not reach the server. Please try again.'
      : error.message;
    backlogMessage.classList.add('form-error');
  } finally {
    backlogButton.disabled = false;
  }
});

async function submitContribution(form, endpoint, payload, messageId) {
  const message = document.getElementById(messageId);
  const button = form.querySelector('button[type="submit"]');
  message.textContent = '';
  message.classList.remove('form-error', 'form-success');
  button.disabled = true;

  try {
    const response = await fetch(`${API}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) {
      showLoginPrompt(result.message || 'Your session has ended. Log in to continue.');
      return;
    }
    if (!response.ok) throw new Error(result.message || 'Could not submit your response.');

    message.textContent = result.message || 'Thanks for sharing!';
    message.classList.add('form-success');
    form.reset();
    await loadDetails();
  } catch (error) {
    message.textContent = error instanceof TypeError
      ? 'Could not reach the server. Please try again.'
      : error.message;
    message.classList.add('form-error');
  } finally {
    button.disabled = false;
  }
}

document.getElementById('rating-form').addEventListener('submit', event => {
  event.preventDefault();
  const rating = Number(new FormData(event.currentTarget).get('rating'));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return;
  submitContribution(event.currentTarget, `/games/${gameId}/ratings`, { rating }, 'rating-message');
});

document.getElementById('comment-form').addEventListener('submit', event => {
  event.preventDefault();
  const comment = new FormData(event.currentTarget).get('comment').trim();
  if (!comment) return;
  submitContribution(event.currentTarget, `/games/${gameId}/comments`, { comment }, 'comment-message');
});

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
    const artwork = document.getElementById('game-artwork');
    artwork.hidden = !game.IMAGE_URL;
    if (game.IMAGE_URL) {
      artwork.onerror = () => { artwork.hidden = true; };
      artwork.src = game.IMAGE_URL;
      artwork.alt = `${game.TITLE} artwork`;
    }
    const caption = document.getElementById('game-caption');
    caption.textContent = game.CAPTION || '';
    caption.hidden = !game.CAPTION;
    document.getElementById('game-description').textContent = game.DESCRIPTION || 'No description has been added for this game yet.';
    renderRatingSummary(game);
    if (game.DOWNLOAD_URL) {
      const link = document.getElementById('download-link');
      link.href = game.DOWNLOAD_URL;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.hidden = false;
    }
    await loadContributionAccess();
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
