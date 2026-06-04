import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { deepSearchContact, checkContacts, getBatchUserDetails, checkFavorite, addFavorite, removeFavorite } from '../utils/api';

const UserList = ({ users, totalCount, displayableCount, onContactSearched, renderExtraActions, hideFavoriteButton, preloadedSearchedUsers }) => {
  const [searchingUsers, setSearchingUsers] = useState(new Set());
  const [searchErrors, setSearchErrors] = useState({});
  const [searchedUsers, setSearchedUsers] = useState(preloadedSearchedUsers || new Set());
  const [userDetails, setUserDetails] = useState({});
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [favoriteUsers, setFavoriteUsers] = useState(new Set());
  const [favoritingUsers, setFavoritingUsers] = useState(new Set());

  // Check which users have been deep searched and fetch their details when component mounts or users change
  useEffect(() => {
    const loadUserData = async () => {
      if (!users || users.length === 0) return;

      try {
        const usernames = users.map(user => user.login);
        
        // If preloaded searched users are provided, use them; otherwise check API
        if (preloadedSearchedUsers !== undefined && preloadedSearchedUsers !== null) {
          setSearchedUsers(new Set(preloadedSearchedUsers));
        } else {
          // Check which users have been deep searched
          const contactsResponse = await checkContacts(usernames);
          if (contactsResponse.success && contactsResponse.data) {
            setSearchedUsers(new Set(contactsResponse.data));
          }
        }

        // Fetch additional user details for better display
        setLoadingDetails(true);
        const detailsResponse = await getBatchUserDetails(usernames);
        if (detailsResponse.success && detailsResponse.data) {
          setUserDetails(detailsResponse.data);
        }

        // Check which users are favorited (only check if user is authenticated)
        const authToken = localStorage.getItem('authToken');
        if (authToken) {
          const favoritedSet = new Set();
          for (const username of usernames) {
            try {
              const favResponse = await checkFavorite(username);
              if (favResponse.isFavorite) {
                favoritedSet.add(username);
              }
            } catch (error) {
              // Silently fail for individual favorite checks
              console.error(`Error checking favorite for ${username}:`, error);
            }
          }
          setFavoriteUsers(favoritedSet);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setLoadingDetails(false);
      }
    };

    loadUserData();
  }, [users, preloadedSearchedUsers]);

  const handleDeepSearch = async (username, e) => {
    e.preventDefault();
    e.stopPropagation();

    setSearchingUsers(prev => new Set(prev).add(username));
    setSearchErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[username];
      return newErrors;
    });

    try {
      const response = await deepSearchContact(username);
      if (response.success) {
        setSearchedUsers(prev => new Set(prev).add(username));
        if (onContactSearched && typeof onContactSearched === 'function') {
          onContactSearched();
        }
      } else {
        setSearchErrors(prev => ({
          ...prev,
          [username]: response.error || response.message || 'Search failed'
        }));
      }
    } catch (error) {
      // Parse error message for user-friendly display
      let errorMsg = error.message || 'Error searching contact';
      
      // If error response has specific message, use it
      if (error.response?.data?.error) {
        errorMsg = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }
      
      // Check for specific errors
      if (error.response?.status === 400 && errorMsg.includes('token')) {
        errorMsg = 'GitHub token required. Please configure it in settings.';
      } else if (error.response?.status === 404) {
        errorMsg = 'User not found on GitHub';
      } else if (error.response?.status === 429) {
        errorMsg = 'GitHub API rate limit exceeded. Please try again later.';
      }
      
      setSearchErrors(prev => ({
        ...prev,
        [username]: errorMsg
      }));
    } finally {
      setSearchingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(username);
        return newSet;
      });
    }
  };

  const handleToggleFavorite = async (user, e) => {
    e.preventDefault();
    e.stopPropagation();

    const isFavorited = favoriteUsers.has(user.login);
    setFavoritingUsers(prev => new Set(prev).add(user.login));

    try {
      if (isFavorited) {
        // Remove from favorites
        await removeFavorite(user.login);
        setFavoriteUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(user.login);
          return newSet;
        });
      } else {
        // Add to favorites
        const details = userDetails[user.login] || {};
        await addFavorite(user.login, user.id, user.avatar_url, user.html_url);
        setFavoriteUsers(prev => new Set(prev).add(user.login));
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setFavoritingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(user.login);
        return newSet;
      });
    }
  };

  if (!users || users.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No users found. Try adjusting your search criteria.</p>
      </div>
    );
  }

  // Prefer displayableCount (what we can actually show) over totalCount
  const countToShow =
    typeof displayableCount === 'number' ? displayableCount : totalCount;

  return (
    <div>
      {countToShow !== undefined && (
        <div className="mb-4 text-sm text-gray-600">
          Found {countToShow} {countToShow === 1 ? 'user' : 'users'}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
        {users.map((user) => {
          const isSearching = searchingUsers.has(user.login);
          const error = searchErrors[user.login];
          const hasBeenSearched = searchedUsers.has(user.login.toLowerCase());

          const details = userDetails[user.login];
          const name = details?.name;
          const bio = details?.bio;
          const location = details?.location;
          const company = details?.company;
          const publicRepos = details?.public_repos;
          const followers = details?.followers;
          const following = details?.following;
          const blog = details?.blog;
          const created_at = details?.created_at;

          return (
            <div
              key={user.id}
              className={`bg-white rounded-lg sm:rounded-xl shadow-md sm:shadow-lg p-4 sm:p-6 hover:shadow-lg sm:hover:shadow-xl transition-all duration-200 relative flex flex-col h-full overflow-hidden ${
                hasBeenSearched ? 'border-2 border-green-500 ring-1 sm:ring-2 ring-green-100' : 'border border-gray-200'
              }`}
            >
              {/* Visual indicator badge */}
              {hasBeenSearched && (
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-green-500 text-white rounded-full p-1.5 sm:p-2 shadow-md sm:shadow-lg z-10" title="Contact info available">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              
              {/* Header Section */}
              <div className="mb-4 sm:mb-5 flex-shrink-0">
                <Link to={`/user/${user.login}`} className="block">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative mb-3 sm:mb-4">
                      <img
                        src={user.avatar_url}
                        alt={user.login}
                        className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full border-2 border-gray-100 mx-auto shadow-md"
                      />
                      {hasBeenSearched && (
                        <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1.5 border-4 border-white shadow-lg">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="w-full">
                      <div className="flex flex-col items-center gap-1.5 sm:gap-2 mb-2">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate w-full">
                          {name || user.login}
                        </h3>
                        <p className="text-sm sm:text-base text-gray-600">@{user.login}</p>
                        {hasBeenSearched && (
                          <span className="inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-semibold bg-green-100 text-green-800 border border-green-300">
                            ✓ Contact Found
                          </span>
                        )}
                      </div>
                      {bio && (
                        <p className="text-xs sm:text-sm text-gray-600 mt-2 sm:mt-3 line-clamp-2 sm:line-clamp-3 text-center leading-relaxed">{bio}</p>
                      )}
                    </div>
                  </div>
                </Link>
              </div>

              {/* Details Section - flex-grow to push buttons down */}
              <div className="mb-4 sm:mb-5 space-y-2 sm:space-y-3 flex-grow">
                {(location || company) && (
                  <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                    {location && (
                      <div className="flex items-center justify-center text-gray-700">
                        <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="truncate font-medium">{location}</span>
                      </div>
                    )}
                    {company && (
                      <div className="flex items-center justify-center text-gray-700">
                        <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span className="truncate font-medium">{company}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Stats */}
                {(publicRepos !== undefined || followers !== undefined || following !== undefined || created_at) && (
                  <div className="flex justify-center gap-3 sm:gap-4 md:gap-6 pt-2 sm:pt-3 border-t border-gray-200 flex-wrap">
                    {publicRepos !== undefined && (
                      <div className="text-center">
                        <div className="text-base sm:text-lg font-bold text-gray-900">{publicRepos}</div>
                        <div className="text-xs text-gray-500">Repos</div>
                      </div>
                    )}
                    {followers !== undefined && (
                      <div className="text-center">
                        <div className="text-base sm:text-lg font-bold text-gray-900">{followers}</div>
                        <div className="text-xs text-gray-500">Followers</div>
                      </div>
                    )}
                    {following !== undefined && (
                      <div className="text-center">
                        <div className="text-base sm:text-lg font-bold text-gray-900">{following}</div>
                        <div className="text-xs text-gray-500">Following</div>
                      </div>
                    )}
                    {created_at && (
                      <div className="text-center">
                        <div className="text-base sm:text-lg font-bold text-gray-900">
                          {new Date(created_at).getFullYear()}
                        </div>
                        <div className="text-xs text-gray-500">Joined</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Actions - pinned to bottom */}
              <div className="flex flex-row gap-1.5 sm:gap-2 mt-auto flex-shrink-0 w-full max-w-full">
                <Link
                  to={`/user/${user.login}`}
                  className="flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-w-0 overflow-hidden"
                  title="View Profile"
                >
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="hidden xl:inline text-xs whitespace-nowrap">Profile</span>
                </Link>
                {!hideFavoriteButton && (
                  <button
                    onClick={(e) => handleToggleFavorite(user, e)}
                    disabled={favoritingUsers.has(user.login)}
                    className={`flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 rounded-lg text-xs font-medium transition-colors disabled:cursor-not-allowed whitespace-nowrap min-w-0 overflow-hidden ${
                      favoriteUsers.has(user.login)
                        ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                    }`}
                    title={favoriteUsers.has(user.login) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    {favoritingUsers.has(user.login) ? (
                      <svg className="animate-spin w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : favoriteUsers.has(user.login) ? (
                      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    )}
                  </button>
                )}
                <button
                  onClick={(e) => handleDeepSearch(user.login, e)}
                  disabled={searchingUsers.has(user.login) || searchedUsers.has(user.login)}
                  className={`flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 rounded-lg text-xs font-medium transition-colors disabled:cursor-not-allowed whitespace-nowrap min-w-0 overflow-hidden ${
                    searchedUsers.has(user.login)
                      ? 'bg-green-100 text-green-700 cursor-default'
                      : 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white'
                  }`}
                  title={searchedUsers.has(user.login) ? 'Contact Already Saved' : 'Deep Search Contact'}
                >
                  {searchingUsers.has(user.login) ? (
                    <>
                      <svg className="animate-spin w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="hidden xl:inline text-xs whitespace-nowrap">Searching</span>
                    </>
                  ) : searchedUsers.has(user.login) ? (
                    <>
                      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="hidden xl:inline text-xs whitespace-nowrap">Saved</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <span className="hidden xl:inline text-xs whitespace-nowrap">Search</span>
                    </>
                  )}
                </button>
                {typeof renderExtraActions === 'function' && (
                  renderExtraActions(user)
                )}
              </div>
              
              {error && (
                <p className="mt-3 text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UserList;

