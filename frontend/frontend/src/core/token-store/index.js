// Token storage utilities - centralized auth token management
// This keeps backend disconnected from frontend by managing tokens locally

export const tokenStore = {
  get: (key = 'accessToken') => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },

  set: (token, key = 'accessToken') => {
    try {
      localStorage.setItem(key, token);
      return true;
    } catch (error) {
      console.error('Error setting token:', error);
      return false;
    }
  },

  remove: (key = 'accessToken') => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing token:', error);
      return false;
    }
  },

  clear: () => {
    try {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return true;
    } catch (error) {
      console.error('Error clearing tokens:', error);
      return false;
    }
  },
};

export default tokenStore;

