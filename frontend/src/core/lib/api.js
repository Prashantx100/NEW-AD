// API configuration and base setup
// This file initializes API client and keeps backend connection config centralized

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5006/api';
const API_DEBUG = import.meta.env.DEV && import.meta.env.VITE_API_DEBUG === 'true';

function debugLog(...args) {
  if (API_DEBUG) {
    console.log(...args);
  }
}

function debugError(...args) {
  if (API_DEBUG) {
    console.error(...args);
  }
}

/**
 * Base fetch function with error handling
 * This keeps the frontend disconnected - it just makes HTTP calls
 */
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // Important for cookies
  };

  // Add auth token to headers if available
  const token = localStorage.getItem('accessToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    debugLog(`[API] Fetching: ${url}`, config);
    const response = await fetch(url, config);

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      if (response.ok) {
        return { success: true };
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!response.ok) {
      debugError('[API ERROR SERVER DETAILS]:', JSON.stringify(data));
      const errorMessage = data.message || data.error || `HTTP error! status: ${response.status} Details: ${JSON.stringify(data)}`;
      throw new Error(errorMessage);
    }

    // Our new standard backend sends success: true, message: '...', data: { ... }
    // If there is a top-level data property, we unwrap it so frontend models remain unchanged
    // Also attach pagination if it exists
    if (data && data.success && data.data !== undefined) {
      if (data.pagination) {
        data.data.pagination = data.pagination;
      }
      return data.data;
    }

    return data;
  } catch (error) {
    // If 401 Unauthorized and message is "Please authenticate", try to refresh token
    if (error.message === 'Please authenticate' && !options._retry) {
      debugLog('[API] Token might be expired. Attempting refresh...');
      options._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh-token`, { // Make sure this hits the correct endpoint
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        });
        
        const refreshData = await refreshResponse.json();
        const newAccessToken = refreshData?.data?.access?.token || refreshData?.access?.token || refreshData?.accessToken;
        
        if (newAccessToken) {
          localStorage.setItem('accessToken', newAccessToken);
          if (refreshData?.data?.refresh?.token) {
             localStorage.setItem('refreshToken', refreshData.data.refresh.token);
          }
          // Retry original request
          return fetchAPI(endpoint, options);
        }
      } catch (refreshErr) {
        debugError('[API] Refresh failed:', refreshErr);
        // Fallthrough to throw original error
      }
    }

    debugError('[API] Request Failed:', {
      url,
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
}

export { fetchAPI, API_BASE_URL };
export default fetchAPI;
