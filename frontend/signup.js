document.getElementById('signup-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = document.getElementById('signup-message');
  const username = document.getElementById('username').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  message.textContent = '';
  message.classList.remove('form-error', 'form-success');

  if (username.length < 2) {
    message.textContent = 'Username must have at least 2 characters.';
    message.classList.add('form-error');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    message.textContent = 'Enter a valid email address.';
    message.classList.add('form-error');
    return;
  }
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password)) {
    message.textContent = 'Password needs 8+ characters, uppercase, lowercase, a number, and a symbol.';
    message.classList.add('form-error');
    return;
  }

  try {
    const response = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, email, password })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not create the account.');
    window.location.href = 'login.html?registered=1';
  } catch (error) {
    message.textContent = error instanceof TypeError
      ? 'Could not reach the server. Please try again.'
      : error.message;
    message.classList.add('form-error');
  }
});
