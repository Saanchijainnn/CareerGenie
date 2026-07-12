const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('careergenie_token');

  const headers = {
    ...options.headers,
  };

  // Do not set Content-Type if we're sending FormData (e.g. file uploads)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  // Handle PDF downloads or binary streams
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/pdf')) {
    if (!response.ok) {
      throw new Error(`Failed to download report: status ${response.status}`);
    }
    return response.blob();
  }

  let data = {};
  try {
    data = await response.json();
  } catch (err) {
    // Empty or non-JSON body
  }

  if (!response.ok) {
    const errorMsg = data.error?.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.code = data.error?.code || 'API_ERROR';
    throw error;
  }

  return data;
};
