// API service layer - all API calls go through here
// This keeps backend disconnected - frontend only knows about these service functions
import { fetchAPI } from '../core/lib/api';
import tokenStore from '../core/token-store';

// =====================================================
// AUTH API
// =====================================================

export const authAPI = {
  register: async (userData) => {
    const response = await fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    // Store tokens if provided
    if (response.tokens?.access?.token) {
      tokenStore.set(response.tokens.access.token);
    }
    if (response.tokens?.refresh?.token) {
      tokenStore.set(response.tokens.refresh.token, 'refreshToken');
    }
    if (response.accessToken) {
      tokenStore.set(response.accessToken);
    }

    return response;
  },

  login: async (credentials) => {
    const response = await fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // Store tokens if provided
    if (response.tokens?.access?.token) {
      tokenStore.set(response.tokens.access.token);
    }
    if (response.tokens?.refresh?.token) {
      tokenStore.set(response.tokens.refresh.token, 'refreshToken');
    }
    if (response.accessToken) {
      tokenStore.set(response.accessToken);
    }

    return response;
  },

  logout: async () => {
    try {
      await fetchAPI('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: tokenStore.get('refreshToken') }),
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenStore.clear();
    }
  },

  updateProfile: async (userData) => {
    return await fetchAPI('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  refresh: async () => {
    const refreshToken = tokenStore.get('refreshToken');
    if (!refreshToken) throw new Error('No refresh token available');
    const response = await fetchAPI('/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    // Backend returns { access: { token, expires }, refresh: { token, expires } }
    const accessToken = response.access?.token || response.accessToken;
    if (accessToken) {
      tokenStore.set(accessToken);
    }
    if (response.refresh?.token) {
      tokenStore.set(response.refresh.token, 'refreshToken');
    }
    return response;
  },

  getMe: async () => {
    return await fetchAPI('/auth/me');
  },

  forgotPassword: async (email) => {
    return fetchAPI('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  verifyResetToken: async (token) => {
    return fetchAPI('/auth/verify-reset-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  resetPassword: async (token, newPassword) => {
    return fetchAPI('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password: newPassword }),
    });
  },
  
  changePassword: async (currentPassword, newPassword, confirmNewPassword) => {
    return fetchAPI('/user/change-password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
    });
  },
};

// =====================================================
// USER API
// =====================================================

export const userAPI = {
  getAll: async () => {
    return await fetchAPI('/admin/users');
  },

  getById: async (userId) => {
    return await fetchAPI(`/admin/users/${userId}`);
  },

  update: async (userId, userData) => {
    return await fetchAPI(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  toggleStatus: async (userId, isActive, blockRemarks = null) => {
    return await fetchAPI(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive, block_remarks: blockRemarks }),
    });
  },
};

// =====================================================
// HOARDING API
// =====================================================

export const hoardingAPI = {
  getAll: async (filters = {}) => {
    const defaultFilters = { limit: 1000, ...filters };
    const queryParams = new URLSearchParams();
    Object.keys(defaultFilters).forEach(key => {
      if (defaultFilters[key] !== undefined && defaultFilters[key] !== null) {
        queryParams.append(key, defaultFilters[key]);
      }
    });

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/hoardings?${queryString}` : '/hoardings';

    return await fetchAPI(endpoint);
  },

  getById: async (hoardingId) => {
    return await fetchAPI(`/hoardings/${hoardingId}`);
  },

  create: async (hoardingData) => {
    if (hoardingData instanceof FormData) {
      const token = localStorage.getItem('accessToken') || '';
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5006/api'}/admin/hoardings`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: hoardingData
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `Creation failed: ${response.status}`);
      }
      return data;
    }

    return await fetchAPI('/admin/hoardings', {
      method: 'POST',
      body: JSON.stringify(hoardingData),
    });
  },

  update: async (hoardingId, hoardingData) => {
    if (hoardingData instanceof FormData) {
      const token = localStorage.getItem('accessToken') || '';
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5006/api'}/admin/hoardings/${hoardingId}`, {
        method: 'PUT',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: hoardingData
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `Update failed: ${response.status}`);
      }
      return data;
    }

    return await fetchAPI(`/admin/hoardings/${hoardingId}`, {
      method: 'PUT',
      body: JSON.stringify(hoardingData),
    });
  },

  toggleAvailability: async (hoardingId, isAvailable) => {
    return await fetchAPI(`/admin/hoardings/${hoardingId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_available: isAvailable }),
    }); // NOTE: Make sure this aligns with backend if `toggleAvailability` is needed. Admin update acts on the same.
  },

  delete: async (hoardingId) => {
    return await fetchAPI(`/admin/hoardings/${hoardingId}`, {
      method: 'DELETE',
    });
  },

  uploadImage: async (hoardingId, file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = localStorage.getItem('accessToken') || '';

    const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5006/api'}/admin/hoardings/${hoardingId}/upload-image`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || `Upload failed: ${res.status}`);
    }
    return data;
  },
};

// =====================================================
// BOOKING API
// =====================================================

export const bookingAPI = {
  getAll: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        queryParams.append(key, filters[key]);
      }
    });

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/bookings?${queryString}` : '/bookings';

    return await fetchAPI(endpoint);
  },

  getById: async (bookingId) => {
    return await fetchAPI(`/bookings/${bookingId}`);
  },

  create: async (bookingData) => {
    return await fetchAPI('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  },

  checkAvailability: async (hoardingId, startDate, endDate) => {
    const queryParams = new URLSearchParams({
      hoarding_id: hoardingId,
      start_date: startDate,
      end_date: endDate
    });
    return await fetchAPI(`/availability-check?${queryParams.toString()}`);
  },

  cancel: async (bookingId) => {
    return await fetchAPI(`/bookings/${bookingId}/cancel`, {
      method: 'PUT',
    });
  },

  updateStatus: async (bookingId, status) => {
    return await fetchAPI(`/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  uploadAdContent: async (formData) => {
    // We cannot use fetchAPI directly because fetchAPI stringifies JSON bodies and sets Content-Type to application/json
    // FormData requires browser to set Content-Type to multipart/form-data with the correct boundary
    const token = localStorage.getItem('accessToken');
    if (!token) throw new Error("No authentication token found");
    const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5006/api'}/ad-content/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to upload ad content');
    }
    return response.json();
  },
};

// =====================================================
// CITY API
// =====================================================

export const cityAPI = {
  getAll: async () => {
    return await fetchAPI('/cities?limit=1000');
  },

  getById: async (cityId) => {
    return await fetchAPI(`/cities/${cityId}`);
  },

  create: async (cityData) => {
    return await fetchAPI('/cities', {
      method: 'POST',
      body: JSON.stringify(cityData),
    });
  },

  update: async (cityId, cityData) => {
    return await fetchAPI(`/cities/${cityId}`, {
      method: 'PUT',
      body: JSON.stringify(cityData),
    });
  },

  delete: async (cityId) => {
    return await fetchAPI(`/cities/${cityId}`, {
      method: 'DELETE',
    });
  },
};

// =====================================================
// LOCATION API
// =====================================================

export const locationAPI = {
  getAll: async (cityId = null) => {
    const endpoint = cityId ? `/locations?limit=1000&city_id=${cityId}` : '/locations?limit=1000';
    return await fetchAPI(endpoint);
  },

  getById: async (locationId) => {
    return await fetchAPI(`/locations/${locationId}`);
  },

  create: async (locationData) => {
    return await fetchAPI('/locations', {
      method: 'POST',
      body: JSON.stringify(locationData),
    });
  },

  update: async (locationId, locationData) => {
    return await fetchAPI(`/locations/${locationId}`, {
      method: 'PUT',
      body: JSON.stringify(locationData),
    });
  },

  delete: async (locationId) => {
    return await fetchAPI(`/locations/${locationId}`, {
      method: 'DELETE',
    });
  },
};

// =====================================================
// REVIEW API
// =====================================================

export const reviewAPI = {
  getAll: async (page = 1, limit = 100) => {
    const response = await fetchAPI(`/reviews?page=${page}&limit=${limit}`);
    return Array.isArray(response) ? response : (response?.data ?? []);
  },

  create: async ({ booking_id, rating, comment }) => {
    return await fetchAPI('/reviews', {
      method: 'POST',
      body: JSON.stringify({ booking_id, rating, comment }),
    });
  },
};

// =====================================================
// CROSSROAD API
// =====================================================

export const crossroadAPI = {
  getAll: async (locationId = null) => {
    const endpoint = locationId ? `/crossroads?limit=1000&location_id=${locationId}` : '/crossroads?limit=1000';
    return await fetchAPI(endpoint);
  },

  getById: async (crossroadId) => {
    return await fetchAPI(`/crossroads/${crossroadId}`);
  },

  create: async (crossroadData) => {
    return await fetchAPI('/crossroads', {
      method: 'POST',
      body: JSON.stringify(crossroadData),
    });
  },

  update: async (crossroadId, crossroadData) => {
    return await fetchAPI(`/crossroads/${crossroadId}`, {
      method: 'PUT',
      body: JSON.stringify(crossroadData),
    });
  },

  delete: async (crossroadId) => {
    return await fetchAPI(`/crossroads/${crossroadId}`, {
      method: 'DELETE',
    });
  },
};

// =====================================================
// SIZE API
// =====================================================

export const sizeAPI = {
  getAll: async () => {
    return await fetchAPI('/sizes?limit=1000');
  },

  getById: async (sizeId) => {
    return await fetchAPI(`/sizes/${sizeId}`);
  },

  create: async (sizeData) => {
    return await fetchAPI('/sizes', {
      method: 'POST',
      body: JSON.stringify(sizeData),
    });
  },

  update: async (sizeId, sizeData) => {
    return await fetchAPI(`/sizes/${sizeId}`, {
      method: 'PUT',
      body: JSON.stringify(sizeData),
    });
  },

  delete: async (sizeId) => {
    return await fetchAPI(`/sizes/${sizeId}`, {
      method: 'DELETE',
    });
  },
};

export const adminAPI = {
  getBookings: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        queryParams.append(key, filters[key]);
      }
    });

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/admin/bookings?${queryString}` : '/admin/bookings';

    return await fetchAPI(endpoint);
  },

  markPaymentSuccess: async (bookingId) => {
    return await fetchAPI(`/admin/bookings/${bookingId}/payment-success`, { method: 'PATCH' });
  },

  approveAdContent: async (id) => {
    return await fetchAPI(`/admin/ad-content/${id}/approve`, { method: 'PATCH' });
  },

  rejectAdContent: async (id, reason) => {
    return await fetchAPI(`/admin/ad-content/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) });
  },

  uploadLiveProof: async (trackingId, file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = localStorage.getItem('accessToken') || '';

    const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5006/api'}/admin/track-status/${trackingId}/upload`, {
      method: 'POST',
      headers: Object.assign({}, token ? { 'Authorization': `Bearer ${token}` } : {}),
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to upload live proof image');
    }
    return response.json();
  },

  getReportHistory: async (page = 1, limit = 10) => {
    return await fetchAPI(`/admin/reports/history?page=${page}&limit=${limit}`);
  },

  generateReport: async (startDate, endDate) => {
    const url = `/admin/reports/generate?startDate=${startDate}&endDate=${endDate}`;
    return await fetchAPI(url);
  },

  getReportById: async (id) => {
    return await fetchAPI(`/admin/reports/${id}`);
  },

  markReportDownloaded: async (id) => {
    return await fetchAPI(`/admin/reports/${id}/downloaded`, { method: 'PATCH' });
  }
};

export default {
  auth: authAPI,
  user: userAPI,
  hoarding: hoardingAPI,
  booking: bookingAPI,
  city: cityAPI,
  location: locationAPI,
  crossroad: crossroadAPI,
  size: sizeAPI,
  admin: adminAPI,
  review: reviewAPI,
};
