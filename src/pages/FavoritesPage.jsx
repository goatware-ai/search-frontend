import { useEffect, useState, useMemo } from 'react';
import UserList from '../components/UserList';
import { getFavorites, removeFavorite, checkContacts } from '../utils/api';

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [removeModal, setRemoveModal] = useState({ isOpen: false, username: null });
  const [searchedUsers, setSearchedUsers] = useState(new Set());

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getFavorites();
        const favoritesData = response.data || [];
        setFavorites(favoritesData);

        // Check which favorites have been deep-searched
        if (favoritesData.length > 0) {
          const usernames = favoritesData.map(fav => fav.githubUsername);
          try {
            const contactsResponse = await checkContacts(usernames);
            setSearchedUsers(new Set(contactsResponse.data || []));
          } catch (err) {
            console.error('Error checking searched contacts:', err);
          }
        }
      } catch (err) {
        console.error('Failed to load favorites:', err);
        // Check if it's an authentication error
        if (err.response?.status === 401) {
          setError('Your session has expired. Please sign in again.');
        } else {
          setError('Failed to load favorites. Please try again.');
        }
        setFavorites([]);
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, []);

  const handleContactSearched = () => {
    // Update searchedUsers by re-checking which favorites have been searched
    const updateSearchedUsers = async () => {
      if (favorites.length > 0) {
        const usernames = favorites.map(fav => fav.githubUsername);
        try {
          const contactsResponse = await checkContacts(usernames);
          setSearchedUsers(new Set(contactsResponse.data || []));
        } catch (err) {
          console.error('Error checking searched contacts:', err);
        }
      }
    };
    updateSearchedUsers();
  };

  const filteredFavorites = (favorites || []).filter((user) =>
    !searchTerm ? true : user.githubUsername.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const users = useMemo(() => filteredFavorites.map((fav) => ({
    login: fav.githubUsername,
    id: fav.githubId || fav.githubUsername,
    avatar_url: fav.avatarUrl || `https://avatars.githubusercontent.com/${fav.githubUsername}`,
    html_url: fav.htmlUrl || `https://github.com/${fav.githubUsername}`,
    type: 'User',
  })), [filteredFavorites]);

  const totalCount = users.length;

  const handleRequestRemoveFavorite = (username) => {
    if (!username) return;
    setRemoveModal({ isOpen: true, username });
  };

  const handleConfirmRemoveFavorite = async () => {
    if (!removeModal.username) return;
    try {
      await removeFavorite(removeModal.username);
      setFavorites((prev) => prev.filter((f) => f.githubUsername !== removeModal.username));
      setRemoveModal({ isOpen: false, username: null });
    } catch (err) {
      console.error('Failed to remove favorite:', err);
      setError('Failed to remove favorite. Please try again.');
    }
  };

  const handleCancelRemoveFavorite = () => {
    setRemoveModal({ isOpen: false, username: null });
  };

  return (
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">Favorite Users</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-start gap-3">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="font-medium">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : favorites.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 12H9m4 5h-4m2-12.854a4 4 0 110 5.292M15 16H9" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">No Favorites Yet</h3>
          <p className="mt-1 text-gray-500">Start adding GitHub users to your favorites list!</p>
        </div>
      ) : (
        <>
          {/* Search within favorites */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 sm:mb-8">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search favorites by username..."
              className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <UserList
            users={users}
            totalCount={totalCount}
            displayableCount={totalCount}
            onContactSearched={handleContactSearched}
            hideFavoriteButton={true}
            preloadedSearchedUsers={searchedUsers}
            renderExtraActions={(user) => (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleRequestRemoveFavorite(user.login);
                }}
                className="flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-w-0 overflow-hidden"
                title="Remove from favorites"
              >
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="hidden xl:inline text-xs whitespace-nowrap">Remove</span>
              </button>
            )}
          />
        </>
      )}
      {/* Remove from Favorites Confirmation Modal */}
      {removeModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Remove from Favorites</h3>
            </div>

            <p className="text-gray-600 mb-6">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-gray-900">
                {removeModal.username}
              </span>{' '}
              from your favorites list?
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelRemoveFavorite}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRemoveFavorite}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;

