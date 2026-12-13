function csrfToken() {
  return document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('csrftoken='))
    ?.split('=')[1];
}

export async function http<T>(
  path: string,
  method: 'GET' | 'POST' | 'DELETE',
  body?: object,
): Promise<T> {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  const token = csrfToken();
  if (method !== 'GET' && token) {
    headers.set('X-CSRFToken', token);
  }

  const response = await fetch('/api/' + path, {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message);
  }
  return result;
}
