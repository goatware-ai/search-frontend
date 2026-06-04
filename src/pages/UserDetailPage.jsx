import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getUserDetails, checkFavorite, addFavorite, removeFavorite } from '../utils/api';

const UserDetailPage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

  useEffect(() => {
    const fetchUserDetails = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getUserDetails(username);
        setUser(response.data);

        // Check if user is favorited
        try {
          const favResponse = await checkFavorite(username);
          setIsFavorited(favResponse.isFavorite);
        } catch (favError) {
          console.error('Failed to check favorite status:', favError);
        }
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Failed to fetch user details');
      } finally {
        setIsLoading(false);
      }
    };

    if (username) {
      fetchUserDetails();
    }
  }, [username]);

  const handleToggleFavorite = async () => {
    setIsTogglingFavorite(true);
    try {
      if (isFavorited) {
        // Remove from favorites
        await removeFavorite(username);
        setIsFavorited(false);
      } else {
        // Add to favorites
        await addFavorite(username, user.id, user.avatar_url, user.html_url);
        setIsFavorited(true);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Loading user details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 mb-4 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-lg shadow-sm hover:shadow-md border border-gray-200 transition-all duration-200 hover:border-gray-300"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Back</span>
        </button>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="font-medium">Error:</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 mb-4 sm:mb-6 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-lg shadow-sm hover:shadow-md border border-gray-200 transition-all duration-200 hover:border-gray-300 active:scale-95"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span className="text-sm sm:text-base">Back</span>
      </button>

      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 mb-4 sm:mb-6">
          <img
            src={user.avatar_url}
            alt={user.login}
            className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full flex-shrink-0"
          />
          <div className="flex-1 text-center sm:text-left w-full">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              {user.name || user.login}
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-3 sm:mb-4">@{user.login}</p>
            {user.bio && (
              <p className="text-sm sm:text-base text-gray-700 mb-4">{user.bio}</p>
            )}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-4 py-2.5 sm:py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-medium transition-colors text-center touch-manipulation"
              >
                View on GitHub →
              </a>
              <button
                onClick={handleToggleFavorite}
                disabled={isTogglingFavorite}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg font-medium transition-colors text-center disabled:cursor-not-allowed ${
                  isFavorited
                    ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                {isTogglingFavorite ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </>
                ) : isFavorited ? (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>Remove from Favorites</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>Add to Favorites</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{user.public_repos}</div>
            <div className="text-xs sm:text-sm text-gray-600">Repositories</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{user.followers}</div>
            <div className="text-xs sm:text-sm text-gray-600">Followers</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{user.following}</div>
            <div className="text-xs sm:text-sm text-gray-600">Following</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{user.languages?.length || 0}</div>
            <div className="text-xs sm:text-sm text-gray-600">Languages</div>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Left Column */}
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">Details</h2>
            <dl className="space-y-3">
              {user.location && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Location</dt>
                  <dd className="text-gray-900">{user.location}</dd>
                </div>
              )}
              {user.company && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Company</dt>
                  <dd className="text-gray-900">{user.company}</dd>
                </div>
              )}
              {user.email && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                  <dd className="text-gray-900">{user.email}</dd>
                </div>
              )}
              {user.blog && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Website</dt>
                  <dd className="text-gray-900">
                    <a
                      href={user.blog}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {user.blog}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-medium text-gray-500">Member Since</dt>
                <dd className="text-gray-900">
                  {new Date(user.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Column */}
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">Languages</h2>
            {user.languages && user.languages.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {user.languages.map((lang) => (
                  <span
                    key={lang}
                    className="px-2.5 sm:px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs sm:text-sm font-medium"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm sm:text-base text-gray-500">No languages found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailPage;

