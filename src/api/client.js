import axios from 'axios';

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5258/api/v1';

export const http = axios.create({
  baseURL: BASE_URL,
});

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

  if (data.title) {
    return data.title;
  }

  if (data.message) {
    return data.message;
  }

  return 'Something went wrong. Please try again.';
}
