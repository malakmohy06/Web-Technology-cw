document.getElementById('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = document.getElementById('login-message');
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const rememberMe = document.getElementById('remember-me').checked;

  message.textContent = '';
  if (!email || !password) {
    message.textContent = 'Enter your email and password.';
    message.classList.add('form-error');
    return;
  }

  try {
    const response = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, rememberMe })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Could not log in.');
    window.location.href = result.data?.ROLE === 'admin' ? '/admin.html' : '/';
  } catch (error) {
    message.textContent = error instanceof TypeError
      ? 'Could not reach the server. Please try again.'
      : error.message;
    message.classList.add('form-error');
  }
});

if (new URLSearchParams(window.location.search).has('registered')) {
  const message = document.getElementById('login-message');
  message.textContent = 'Account created. Log in to continue.';
  message.classList.add('form-success');
}
