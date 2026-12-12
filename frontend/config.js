const API = window.location.origin;

const originalFetch = window.fetch.bind(window);
let refreshRequest = null;
const authEndpoints = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout'
]);

window.fetch = async (input, options) => {
  const response = await originalFetch(input, options);
  let requestPath;

  try {
    const requestUrl = input instanceof Request ? input.url : input;
    requestPath = new URL(requestUrl, window.location.origin).pathname;
  } catch {
    return response;
  }

  if (response.status !== 401 || authEndpoints.has(requestPath)) {
    return response;
  }

  if (!refreshRequest) {
    refreshRequest = originalFetch(`${API}/auth/refresh`, {
      method: 'POST',
      credentials: 'include'
    })
      .then(refreshResponse => refreshResponse.ok)
      .catch(() => false)
      .finally(() => {
        refreshRequest = null;
      });
  }

  if (!(await refreshRequest)) {
    return response;
  }

  return originalFetch(input, options);
};
