/**
 * Search storage utility for persisting search results
 */

const SEARCH_STORAGE_KEY = 'github_search_results';
const SEARCH_PARAMS_KEY = 'github_search_params';

/**
 * Save search results to localStorage
 */
export const saveSearchResults = (results, searchParams) => {
  try {
    localStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(results));
    localStorage.setItem(SEARCH_PARAMS_KEY, JSON.stringify(searchParams));
  } catch (error) {
    console.error('Error saving search results:', error);
  }
};

/**
 * Get saved search results from localStorage
 */
export const getSearchResults = () => {
  try {
    const results = localStorage.getItem(SEARCH_STORAGE_KEY);
    const params = localStorage.getItem(SEARCH_PARAMS_KEY);
    
    if (results && params) {
      return {
        results: JSON.parse(results),
        params: JSON.parse(params)
      };
    }
  } catch (error) {
    console.error('Error reading search results:', error);
  }
  return null;
};

/**
 * Clear saved search results
 */
export const clearSearchResults = () => {
  try {
    localStorage.removeItem(SEARCH_STORAGE_KEY);
    localStorage.removeItem(SEARCH_PARAMS_KEY);
  } catch (error) {
    console.error('Error clearing search results:', error);
  }
};

