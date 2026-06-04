import axios from 'axios';
import { getGitHubToken, getSettings } from './settings';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Create axios instance with default config
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Add authorization header and cache preference to requests
 */
api.interceptors.request.use((config) => {
  // For auth endpoints (signin/signup), don't add any Authorization header or other headers
  // These endpoints should be completely clean
  if (config.url.includes('/auth/signin') || config.url.includes('/auth/signup')) {
    return config;
  }

  // Get tokens
  const authToken = localStorage.getItem('authToken');
  const githubToken = getGitHubToken();
  const settings = getSettings();

  // For authenticated endpoints, use auth token in Authorization header
  // For GitHub API operations, use GitHub token in X-GitHub-Token header
  // This prevents conflicts between authentication and GitHub API tokens
  
  // Add auth token for authenticated endpoints (contact, cache, dashboard, admin, favorites, /auth/me)
  // Check for both with and without trailing slash to handle all cases
  if (authToken && (
    config.url.includes('/contact') || 
    config.url.includes('/cache') || 
    config.url.includes('/dashboard') ||
    config.url.includes('/admin') ||
    config.url.includes('/favorites') ||
    config.url.includes('/auth/me')
  )) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }

  // Add GitHub token in separate header for GitHub API operations
  // This allows 5000 requests/hour instead of 60 for unauthenticated requests
  if (githubToken && !config.url.includes('/auth/signin') && !config.url.includes('/auth/signup')) {
    config.headers['X-GitHub-Token'] = githubToken;
  }

  // Add cache preference header
  config.headers['x-use-cache'] = settings.useCache ? 'true' : 'false';

  return config;
});

/**
 * Response interceptor to handle 401 errors (unauthorized)
 * If we get a 401, the token is invalid/expired, so clear it
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If we get a 401 Unauthorized, the token is invalid or expired
    if (error.response?.status === 401) {
      // Don't clear token for signin/signup endpoints (those are expected to fail)
      const url = error.config?.url || '';
      if (!url.includes('/auth/signin') && !url.includes('/auth/signup')) {
        console.log('⚠️ 401 Unauthorized - token may be invalid or expired');
        // Clear token - App.jsx will handle redirect
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Get GitHub API rate limit information
 */
export const getRateLimit = async () => {
  const response = await api.get('/search/rate-limit');
  return response.data;
};

/**
 * Search GitHub users
 * @param {Object} params - Search parameters
 * @param {string} params.username - GitHub username
 * @param {string} params.name - Real name
 * @param {string} params.location - User location
 * @param {string} params.language - Programming language
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.per_page - Results per page (default: 30, max: 100)
 */
export const searchUsers = async ({ username, name, location, city, language, multi_preset, page = 1, per_page = 30 }) => {
  // Build params object - include all fields, backend will filter empty ones
  const params = {};
  
  // Include all parameters, even if empty (backend handles filtering)
  if (username !== undefined) params.username = username || '';
  if (name !== undefined) params.name = name || '';
  if (location !== undefined) params.location = location || '';
  if (city !== undefined) params.city = city || '';
  if (language !== undefined) params.language = language || '';
  if (multi_preset !== undefined && multi_preset) params.multi_preset = multi_preset;
  
  // Add pagination
  params.page = page;
  params.per_page = per_page;

  // Validate at least one parameter has a value
  const hasValue = (params.username && params.username.trim()) ||
                   (params.name && params.name.trim()) ||
                   (params.location && params.location.trim()) ||
                   (params.city && params.city.trim()) ||
                   (params.language && params.language.trim());

  if (!hasValue) {
    throw new Error('At least one search parameter is required (username, name, location, city, or language)');
  }

  try {
    console.log('🔍 Frontend: Sending search request with params:', params);
    const response = await api.get('/search', { params });
    console.log('✅ Frontend: Search response received:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Frontend: Search error:', error);
    console.error('   Response:', error.response?.data);
    console.error('   Status:', error.response?.status);
    throw error;
  }
};

/**
 * Get detailed user information
 * @param {string} username - GitHub username
 */
export const getUserDetails = async (username) => {
  const response = await api.get(`/user/${username}`);
  return response.data;
};

/**
 * Get basic user information for multiple users
 * @param {string[]} usernames - Array of GitHub usernames
 */
export const getBatchUserDetails = async (usernames) => {
  const response = await api.post('/user/batch', { usernames });
  return response.data;
};

/**
 * Deep search for user contact information (requires token)
 * @param {string} username - GitHub username
 */
export const deepSearchContact = async (username) => {
  const response = await api.post(`/contact/deep-search/${username}`);
  return response.data;
};

/**
 * Get all searched contacts
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.search - Search query
 * @param {string} params.country - Country filter
 */
export const getAllContacts = async ({ page = 1, limit = 50, search = '', country = '', sent } = {}) => {
  const params = { page, limit };
  if (search) params.search = search;
  if (country && country !== 'All') params.country = country;
  if (sent !== undefined) params.sent = sent;
  const response = await api.get('/contact', { params });
  return response.data;
};

/**
 * Get contacts without email addresses
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.search - Search query
 */
export const getContactsWithoutEmail = async ({ page = 1, limit = 50, search = '' } = {}) => {
  const params = { page, limit };
  if (search) params.search = search;
  const response = await api.get('/contact/no-email', { params });
  return response.data;
};

/**
 * Get single contact by username
 * @param {string} username - GitHub username
 */
export const getContact = async (username) => {
  const response = await api.get(`/contact/${username}`);
  return response.data;
};

/**
 * Update contact country
 * @param {string} username - GitHub username
 * @param {string} country - New country name
 */
export const updateContactCountry = async (username, country) => {
  const response = await api.patch(`/contact/${username}/country`, { country });
  return response.data;
};

/**
 * Delete a contact
 * @param {string} username - GitHub username
 */
export const deleteContact = async (username) => {
  const response = await api.delete(`/contact/${username}`);
  return response.data;
};

/**
 * Check which usernames have been deep searched
 * @param {string[]} usernames - Array of usernames to check
 */
export const checkContacts = async (usernames) => {
  const response = await api.post('/contact/check', { usernames });
  return response.data;
};

/**
 * Mark contact as sent
 * @param {string} username - GitHub username
 */
export const markContactAsSent = async (username) => {
  const response = await api.patch(`/contact/${username}/sent`);
  return response.data;
};

/**
 * Remove contact from sent (unmark as sent)
 * @param {string} username - GitHub username
 */
export const unmarkContactAsSent = async (username) => {
  const response = await api.patch(`/contact/${username}/unsent`);
  return response.data;
};

/**
 * Mark contact as no email (move to no-email page)
 * @param {string} username - GitHub username
 */
export const markContactAsNoEmail = async (username) => {
  const response = await api.patch(`/contact/${username}/mark-no-email`);
  return response.data;
};

/**
 * Unmark contact as no email (move back to contacts page)
 * @param {string} username - GitHub username
 */
export const unmarkContactAsNoEmail = async (username) => {
  const response = await api.patch(`/contact/${username}/unmark-no-email`);
  return response.data;
};

/**
 * Sign up new user
 * @param {string} email - User email
 * @param {string} password - User password
 */
export const signup = async (email, password) => {
  const response = await api.post('/auth/signup', { email, password });
  return response.data;
};

/**
 * Sign in user
 * @param {string} email - User email
 * @param {string} password - User password
 */
export const signin = async (email, password) => {
  try {
    console.log('📡 Sending signin request to /auth/signin');
    const response = await api.post('/auth/signin', { email, password });
    console.log('📥 Signin response received:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Signin API error:', error);
    throw error;
  }
};

/**
 * Get current user from token
 */
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

/**
 * Get all users (admin only)
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.search - Search query
 */
export const getAllUsers = async ({ page = 1, limit = 50, search = '' } = {}) => {
  const params = { page, limit };
  if (search) params.search = search;
  const response = await api.get('/admin/users', { params });
  return response.data;
};

/**
 * Create new user (admin only)
 * @param {Object} userData - User data
 * @param {string} userData.email - User email
 * @param {string} userData.password - User password
 * @param {string} userData.role - User role (admin/user)
 */
export const createUser = async (userData) => {
  const response = await api.post('/admin/users', userData);
  return response.data;
};

/**
 * Update user (admin only)
 * @param {string} userId - User ID
 * @param {Object} data - Update data
 * @param {string} data.email - New email
 * @param {string} data.role - New role
 */
export const updateUser = async (userId, data) => {
  const response = await api.patch(`/admin/users/${userId}`, data);
  return response.data;
};

/**
 * Delete user (admin only)
 * @param {string} userId - User ID
 */
export const deleteUser = async (userId) => {
  const response = await api.delete(`/admin/users/${userId}`);
  return response.data;
};

/**
 * Reset user password (admin only)
 * @param {string} userId - User ID
 * @param {string} newPassword - New password
 */
export const resetUserPassword = async (userId, newPassword) => {
  const response = await api.post(`/admin/users/${userId}/reset-password`, { newPassword });
  return response.data;
};

/**
 * Get all favorites for logged-in user
 */
export const getFavorites = async () => {
  const response = await api.get('/favorites');
  return response.data;
};

/**
 * Add a user to favorites
 * @param {string} githubUsername - GitHub username
 * @param {number} githubId - GitHub user ID
 * @param {string} avatarUrl - Avatar URL
 * @param {string} htmlUrl - GitHub profile URL
 */
export const addFavorite = async (githubUsername, githubId, avatarUrl, htmlUrl) => {
  const response = await api.post('/favorites', {
    githubUsername,
    githubId,
    avatarUrl,
    htmlUrl,
  });
  return response.data;
};

/**
 * Remove a user from favorites
 * @param {string} githubUsername - GitHub username
 */
export const removeFavorite = async (githubUsername) => {
  const response = await api.delete(`/favorites/${githubUsername}`);
  return response.data;
};

/**
 * Check if a user is in favorites
 * @param {string} githubUsername - GitHub username
 */
export const checkFavorite = async (githubUsername) => {
  const response = await api.get(`/favorites/${githubUsername}/check`);
  return response.data;
};

export default api;

