import axios from 'axios';

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5258/api/v1';

export const http = axios.create({
  baseURL: BASE_URL,
});

// Every endpoint now requires authentication (BaseController carries a class-level
// [Authorize(Policy = "CookieOrBearer")]), so every request needs the JWT this app
// stores after login. Read it fresh each time rather than caching it on the instance,
// since AuthContext writes/clears it directly in storage.
const AUTH_STORAGE_KEY = 'cl_auth';

http.interceptors.request.use((config) => {
  const token = readStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function readStoredToken() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw).accessToken : null;
  } catch {
    return null;
  }
}

// A 401 means the stored token is missing/expired. Drop it and send the user back to
// login — a full reload so AuthContext's state starts clean from the empty storage.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

// Normalizes whatever shape the API's error payload takes (ASP.NET
// ProblemDetails, FluentValidation errors, or a plain string) into one
// readable message so callers don't need to know the backend's shape.
export function extractErrorMessage(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || 'Something went wrong. Please try again.';
  }

  if (typeof data === 'string') {
    return data;
  }

  if (data.errors) {
    if (Array.isArray(data.errors)) {
      return data.errors
        .map((e) => e.errorMessage || e.message || JSON.stringify(e))
        .join(' ');
    }
    if (typeof data.errors === 'object') {
      return Object.values(data.errors).flat().join(' ');
    }
  }

  // ExceptionMiddleware.cs serializes its ValidationException as { message, failures },
  // where message is always the generic "One or more validation failures occurred." —
  // the actual per-field reasons (e.g. "Name is Required") are only in `failures`
  // ({ fieldName: ["reason", ...] }), so check that before falling back to data.message.
  if (data.failures && typeof data.failures === 'object') {
    const messages = Object.values(data.failures).flat();
    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  if (data.title) {
    return data.title;
  }

  if (data.message) {
    return data.message;
  }

  return 'Something went wrong. Please try again.';
}
