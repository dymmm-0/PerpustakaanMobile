import { API_URL } from '../config';

let authToken = null;

export class ApiError extends Error {
  constructor(message, status = 0, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function setAuthToken(token) {
  authToken = token || null;
}

async function request(path, { method = 'GET', body, timeout = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const raw = await response.text();
    let payload = null;
    if (raw) {
      try {
        payload = JSON.parse(raw);
      } catch {
        throw new ApiError('Respons server tidak valid.', response.status);
      }
    }

    if (!response.ok || !payload?.success) {
      throw new ApiError(
        payload?.message || `Permintaan gagal (${response.status}).`,
        response.status,
        payload?.errors || null
      );
    }

    return payload.data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError('Koneksi ke server timeout. Periksa jaringan dan alamat API.', 0);
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      'Tidak dapat terhubung ke server. Periksa jaringan dan pastikan Laragon berjalan.',
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  health: () => request('/health'),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateProfile: (payload) => request('/profile', { method: 'PUT', body: payload }),

  dashboard: () => request('/dashboard'),

  getBooks: ({ search = '', categoryId = null } = {}) => {
    const params = [];
    if (search.trim()) params.push(`search=${encodeURIComponent(search.trim())}`);
    if (categoryId) params.push(`category_id=${categoryId}`);
    const query = params.length ? `?${params.join('&')}` : '';
    return request(`/books${query}`);
  },
  getBook: (isbn) => request(`/books/${encodeURIComponent(isbn)}`),
  createBook: (payload) => request('/books', { method: 'POST', body: payload }),
  updateBook: (isbn, payload) =>
    request(`/books/${encodeURIComponent(isbn)}`, { method: 'PUT', body: payload }),
  deleteBook: (isbn) =>
    request(`/books/${encodeURIComponent(isbn)}`, { method: 'DELETE' }),

  getCategories: () => request('/categories'),
  createCategory: (payload) => request('/categories', { method: 'POST', body: payload }),
  updateCategory: (id, payload) =>
    request(`/categories/${id}`, { method: 'PUT', body: payload }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  getBorrowings: () => request('/borrowings'),
  createBorrowing: (isbn) => request('/borrowings', { method: 'POST', body: { isbn } }),
  updateBorrowing: (id, status) =>
    request(`/borrowings/${id}`, { method: 'PUT', body: { status } }),
};