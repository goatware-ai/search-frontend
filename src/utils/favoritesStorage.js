const FAVORITES_KEY = 'github_favorite_users';

export const getFavoriteUsernames = () => {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Ensure all entries are strings and unique
      const unique = Array.from(new Set(parsed.filter((u) => typeof u === 'string' && u.trim())));
      return unique;
    }
  } catch (error) {
    console.error('Error reading favorite users from storage:', error);
  }
  return [];
};

const saveFavoriteUsernames = (usernames) => {
  try {
    const unique = Array.from(new Set((usernames || []).filter((u) => typeof u === 'string' && u.trim())));
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(unique));
  } catch (error) {
    console.error('Error saving favorite users to storage:', error);
  }
};

export const addFavoriteUsername = (username) => {
  if (!username) return;
  const current = getFavoriteUsernames();
  current.push(username);
  saveFavoriteUsernames(current);
};

export const removeFavoriteUsername = (username) => {
  if (!username) return;
  const current = getFavoriteUsernames();
  const next = current.filter((u) => u !== username);
  saveFavoriteUsernames(next);
};

export const isFavoriteUsername = (username) => {
  if (!username) return false;
  const current = getFavoriteUsernames();
  return current.includes(username);
};

