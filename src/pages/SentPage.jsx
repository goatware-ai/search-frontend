import { useState, useEffect, useRef } from 'react';
import { getAllContacts, unmarkContactAsSent, checkFavorite, addFavorite, removeFavorite } from '../utils/api';
import { Link } from 'react-router-dom';
import Pagination from '../components/Pagination';

const SentPage = () => {
  const [sentContacts, setSentContacts] = useState([]);
  const [allContacts, setAllContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, pages: 1 });
  const [copiedEmail, setCopiedEmail] = useState(null);
  const [removeModal, setRemoveModal] = useState({ isOpen: false, username: null, name: null });
  const [isRemoving, setIsRemoving] = useState(false);
  const [favoriteUsernames, setFavoriteUsernames] = useState(new Set());
  const [isCheckingFavorites, setIsCheckingFavorites] = useState(false);
  const [togglingFavorite, setTogglingFavorite] = useState(null);
  const searchTimeoutRef = useRef(null);
  const prevSearchTermRef = useRef(undefined);
  const prevPageRef = useRef(undefined);
  const isInitialMount = useRef(true);

  // Load sent contacts from database
  const fetchSentContacts = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch sent contacts directly from API
      const response = await getAllContacts({ 
        page: 1, 
        limit: 10000, 
        search: '',
        sent: true // Only get sent contacts
      });
      const allContactsData = response.data || [];
      
      // All contacts from API are already sent contacts
      const sentContactsData = allContactsData;
      
      // Apply search filter
      const filtered = searchTerm
        ? sentContactsData.filter(contact => {
            const searchLower = searchTerm.toLowerCase();
            return (
              contact.username?.toLowerCase().includes(searchLower) ||
              contact.name?.toLowerCase().includes(searchLower) ||
              contact.email?.toLowerCase().includes(searchLower) ||
              contact.location?.toLowerCase().includes(searchLower)
            );
          })
        : sentContactsData;

      // Pagination
      const perPage = 50;
      const total = filtered.length;
      const pages = Math.ceil(total / perPage);
      const startIndex = (page - 1) * perPage;
      const endIndex = startIndex + perPage;
      const paginatedContacts = filtered.slice(startIndex, endIndex);

      setSentContacts(paginatedContacts);
      setPagination({ page, limit: perPage, total, pages });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to fetch sent contacts');
      setSentContacts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load favorites from backend on mount
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setIsCheckingFavorites(true);
        // Get all sent contacts first
        const contactsResponse = await getAllContacts({ 
          page: 1, 
          limit: 10000, 
          search: '',
          sent: true
        });
        const usernames = contactsResponse.data.map(c => c.username);
        
        // Check which ones are favorited
        const favoritedSet = new Set();
        for (const username of usernames) {
          try {
            const favResponse = await checkFavorite(username);
            if (favResponse.isFavorite) {
              favoritedSet.add(username);
            }
          } catch (error) {
            console.error(`Error checking favorite for ${username}:`, error);
          }
        }
        setFavoriteUsernames(favoritedSet);
      } catch (error) {
        console.error('Error loading favorites:', error);
      } finally {
        setIsCheckingFavorites(false);
      }
    };
    loadFavorites();
  }, []);

  // Reload favorites whenever sent contacts change (page refresh, search, etc)
  useEffect(() => {
    const loadFavoritesForCurrentContacts = async () => {
      if (!sentContacts || sentContacts.length === 0) return;
      
      try {
        const usernames = sentContacts.map(c => c.username);
        const favoritedSet = new Set();
        
        for (const username of usernames) {
          try {
            const favResponse = await checkFavorite(username);
            if (favResponse.isFavorite) {
              favoritedSet.add(username);
            }
          } catch (error) {
            console.error(`Error checking favorite for ${username}:`, error);
          }
        }
        setFavoriteUsernames(favoritedSet);
      } catch (error) {
        console.error('Error loading favorites for current contacts:', error);
      }
    };
    
    loadFavoritesForCurrentContacts();
  }, [sentContacts]);

  // Single useEffect to handle page and search term changes
  useEffect(() => {
    // Clear any pending search timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    const searchTermChanged = prevSearchTermRef.current !== searchTerm;
    const pageChanged = prevPageRef.current !== page;
    
    // Handle initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      prevSearchTermRef.current = searchTerm;
      prevPageRef.current = page;
      fetchSentContacts();
      return;
    }

    // Update refs
    prevSearchTermRef.current = searchTerm;
    prevPageRef.current = page;

    // If search term changed and we're not on page 1, reset page first
    if (searchTermChanged && page !== 1) {
      setPage(1);
      return;
    }

    // For search term changes, debounce the fetch
    if (searchTermChanged) {
      searchTimeoutRef.current = setTimeout(() => {
        fetchSentContacts();
      }, 500);
    } else if (pageChanged) {
      // For page changes only, fetch immediately
      fetchSentContacts();
    }
  }, [page, searchTerm]);

  const handleRemoveFromSent = (username, name) => {
    setRemoveModal({ isOpen: true, username, name: name || 'this contact' });
  };

  const handleConfirmRemove = async () => {
    if (!removeModal.username) return;

    setIsRemoving(true);
    try {
      const result = await unmarkContactAsSent(removeModal.username);
      console.log('Unmark result:', result);
      setRemoveModal({ isOpen: false, username: null, name: null });
      // Reset to page 1 and reload
      setPage(1);
      await fetchSentContacts();
    } catch (err) {
      console.error('Error removing from sent:', err);
      alert(err.response?.data?.error || err.message || 'Failed to remove contact from sent');
    } finally {
      setIsRemoving(false);
    }
  };

  const handleCancelRemove = () => {
    setRemoveModal({ isOpen: false, username: null, name: null });
  };

  const handleToggleFavorite = async (contact) => {
    if (!contact?.username) return;
    
    setTogglingFavorite(contact.username);
    const isFavorited = favoriteUsernames.has(contact.username);
    
    try {
      // Optimistic update - update UI immediately
      if (isFavorited) {
        // Remove from favorites
        setFavoriteUsernames((prev) => {
          const next = new Set(prev);
          next.delete(contact.username);
          return next;
        });
        await removeFavorite(contact.username);
      } else {
        // Add to favorites
        setFavoriteUsernames((prev) => {
          const next = new Set(prev);
          next.add(contact.username);
          return next;
        });
        await addFavorite(contact.username, null, contact.avatar_url || '', contact.html_url || '');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      // Revert optimistic update on error
      setFavoriteUsernames((prev) => {
        const next = new Set(prev);
        if (isFavorited) {
          next.add(contact.username);
        } else {
          next.delete(contact.username);
        }
        return next;
      });
    } finally {
      setTogglingFavorite(null);
    }
  };

  const handleCopyEmail = async (email, username) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(username);
      setTimeout(() => {
        setCopiedEmail(null);
      }, 2000);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = email;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopiedEmail(username);
        setTimeout(() => {
          setCopiedEmail(null);
        }, 2000);
      } catch (fallbackErr) {
        alert('Failed to copy email. Please copy manually.');
      }
      document.body.removeChild(textArea);
    }
  };

  return (
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">Sent Contacts</h2>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 sm:mb-8">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by username, name, email, or location..."
          className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <p className="font-medium">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading sent contacts...</p>
        </div>
      ) : sentContacts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            {searchTerm ? 'No sent contacts found matching your search.' : 'No sent contacts yet. Mark contacts as "Sent" from the Contacts page.'}
          </p>
        </div>
      ) : (
        <>
          {pagination.total !== undefined && (
            <div className="mb-4 text-sm text-gray-600">
              Found {pagination.total} {pagination.total === 1 ? 'sent contact' : 'sent contacts'}
            </div>
          )}
          
          {/* Sent Contacts List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 mb-6">
            {sentContacts.map((contact) => (
              <div
                key={contact._id}
                className="bg-green-50 rounded-lg sm:rounded-xl shadow-md sm:shadow-lg p-4 sm:p-6 hover:shadow-lg sm:hover:shadow-xl transition-all duration-200 relative flex flex-col h-full border-2 border-green-500 ring-1 sm:ring-2 ring-green-100 overflow-hidden"
                style={{ height: '600px' }}
              >
                {/* Sent Badge */}
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-green-500 text-white rounded-full px-2 sm:px-3 py-1 sm:py-1.5 shadow-md sm:shadow-lg z-10 flex items-center gap-1">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-xs font-semibold">Sent</span>
                </div>

                {/* Header Section */}
                <div className="mb-4 sm:mb-5 flex-shrink-0">
                  <Link to={`/user/${contact.username}`} className="block">
                    <div className="flex flex-col items-center text-center">
                      <div className="relative mb-3 sm:mb-4">
                        <img
                          src={contact.avatarUrl}
                          alt={contact.username}
                          className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full border-2 border-green-200 mx-auto shadow-md"
                        />
                      </div>
                      <div className="w-full">
                        <div className="flex flex-col items-center gap-1.5 sm:gap-2 mb-2">
                          <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate w-full">
                            {contact.name || contact.username}
                          </h3>
                          <p className="text-sm sm:text-base text-gray-600">@{contact.username}</p>
                        </div>
                        {contact.bio && (
                          <p className="text-xs sm:text-sm text-gray-600 mt-2 sm:mt-3 line-clamp-2 sm:line-clamp-3 text-center leading-relaxed">{contact.bio}</p>
                        )}
                      </div>
                    </div>
                  </Link>
                </div>

                {/* Contact Information - flex-grow to push buttons down, scrollable */}
                <div className="mb-5 space-y-3 flex-grow overflow-y-auto min-h-0">
                  {(contact.location || contact.company) && (
                    <div className="space-y-2 text-sm">
                      {contact.location && (
                        <div className="flex items-center justify-center text-gray-700">
                          <svg className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="truncate font-medium">{contact.location}</span>
                        </div>
                      )}
                      {contact.company && (
                        <div className="flex items-center justify-center text-gray-700">
                          <svg className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                          <span className="truncate font-medium">{contact.company}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* All Emails with Copy Button and Last Commit Date */}
                  {contact.emails && contact.emails.length > 0 ? (
                    <div className="space-y-2">
                      {contact.emails.map((emailObj, index) => (
                        <div key={index} className="flex items-center justify-between gap-2 p-3 bg-white rounded-lg border border-gray-200">
                          <div className="flex flex-col flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              <a
                                href={`mailto:${emailObj.email}`}
                                className="text-blue-600 hover:underline text-sm truncate flex-1"
                              >
                                {emailObj.email}
                              </a>
                            </div>
                            {emailObj.lastCommitDate && (
                              <div className="text-xs text-gray-500 mt-1 ml-6">
                                Last commit: {new Date(emailObj.lastCommitDate).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric' 
                                })}
                                {emailObj.commitCount > 0 && ` (${emailObj.commitCount} commits)`}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => handleCopyEmail(emailObj.email, `${contact.username}-${index}`)}
                            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              copiedEmail === `${contact.username}-${index}`
                                ? 'bg-green-500 text-white'
                                : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                            }`}
                            title="Copy email"
                          >
                            {copiedEmail === `${contact.username}-${index}` ? (
                              <span className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Copied!
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Copy
                              </span>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : contact.email ? (
                    // Fallback to single email if emails array doesn't exist
                    <div className="flex items-center justify-between gap-2 p-3 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                        <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-blue-600 hover:underline text-sm truncate flex-1"
                        >
                          {contact.email}
                        </a>
                      </div>
                      <button
                        onClick={() => handleCopyEmail(contact.email, contact.username)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          copiedEmail === contact.username
                            ? 'bg-green-500 text-white'
                            : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                        }`}
                        title="Copy email"
                      >
                        {copiedEmail === contact.username ? (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Copied!
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Copy
                          </span>
                        )}
                      </button>
                    </div>
                  ) : null}

                  {/* Stats */}
                  {(contact.publicRepos !== undefined || contact.followers !== undefined) && (
                    <div className="flex justify-center gap-4 sm:gap-6 pt-2 sm:pt-3 border-t border-gray-200">
                      {contact.publicRepos !== undefined && (
                        <div className="text-center">
                          <div className="text-base sm:text-lg font-bold text-gray-900">{contact.publicRepos}</div>
                          <div className="text-xs text-gray-500">Repos</div>
                        </div>
                      )}
                      {contact.followers !== undefined && (
                        <div className="text-center">
                          <div className="text-base sm:text-lg font-bold text-gray-900">{contact.followers}</div>
                          <div className="text-xs text-gray-500">Followers</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions - pinned to bottom, horizontal with icons */}
                <div className="flex flex-row gap-1.5 sm:gap-2 mt-auto flex-shrink-0 w-full max-w-full">
                  {/* Favorite toggle */}
                  <button
                    onClick={() => handleToggleFavorite(contact)}
                    disabled={togglingFavorite === contact.username}
                    className={`flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 rounded-lg text-xs font-medium transition-colors disabled:cursor-not-allowed whitespace-nowrap min-w-0 overflow-hidden ${
                      favoriteUsernames.has(contact.username)
                        ? 'bg-yellow-400 hover:bg-yellow-500 text-white'
                        : 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
                    }`}
                    title={favoriteUsernames.has(contact.username) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    {togglingFavorite === contact.username ? (
                      <svg className="animate-spin w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="hidden xl:inline text-xs whitespace-nowrap">
                          {favoriteUsernames.has(contact.username) ? 'Favorited' : 'Favorite'}
                        </span>
                      </>
                    )}
                  </button>

                  <a
                    href={contact.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-w-0 overflow-hidden"
                    title="View GitHub"
                  >
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <span className="hidden xl:inline text-xs whitespace-nowrap">GitHub</span>
                  </a>
                  <button
                    onClick={() => handleRemoveFromSent(contact.username, contact.name || contact.username)}
                    className="flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-w-0 overflow-hidden"
                    title="Remove from Sent"
                  >
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="hidden xl:inline text-xs whitespace-nowrap">Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              totalCount={pagination.total}
              displayableCount={pagination.total}
              isLimited={false}
              perPage={pagination.limit}
              onPageChange={(newPage) => {
                setPage(newPage);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </>
      )}

      {/* Remove from Sent Confirmation Modal */}
      {removeModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Remove from Sent</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to remove <span className="font-semibold text-gray-900">{removeModal.name}</span> from the Sent page? This will move them back to the Contacts page.
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelRemove}
                disabled={isRemoving}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRemove}
                disabled={isRemoving}
                className="px-4 py-2 text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isRemoving ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Removing...
                  </>
                ) : (
                  'Remove'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SentPage;

