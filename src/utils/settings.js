/**
 * Settings utility for managing localStorage
 */

const SETTINGS_KEY = 'github_search_settings';

const defaultSettings = {
  githubToken: '',
  defaultLocation: '',
  defaultLanguage: '',
  useCache: true
};

/**
 * Get settings from localStorage
 */
export const getSettings = () => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return { ...defaultSettings, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Error reading settings:', error);
  }
  return defaultSettings;
};

/**
 * Save settings to localStorage
 */
export const saveSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
};

/**
 * Get GitHub token from settings
 */
export const getGitHubToken = () => {
  return getSettings().githubToken;
};

