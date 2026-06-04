import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getContactsWithoutEmail, deleteContact } from '../utils/api';
import Pagination from '../components/Pagination';

const NoEmailPage = () => {
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, pages: 1 });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, username: null, name: null });
  const [isDeleting, setIsDeleting] = useState(false);
  const searchTimeoutRef = useRef(null);
  const prevSearchTermRef = useRef(undefined);
  const prevPageRef = useRef(undefined);
  const isInitialMount = useRef(true);

  const fetchContacts = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getContactsWithoutEmail({ 
        page, 
        limit: 50, 
        search: searchTerm 
      });
      
      setContacts(response.data || []);
      
      if (response.pagination) {
        setPagination(response.pagination);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to fetch contacts without email');
      setContacts([]);
    } finally {
      setIsLoading(false);
    }
  };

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
      fetchContacts();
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
        fetchContacts();
      }, 500);
    } else if (pageChanged) {
      // For page changes only, fetch immediately
      fetchContacts();
    }

    // Cleanup function
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [page, searchTerm]);

  const handleDelete = (username, name) => {
    setDeleteModal({ isOpen: true, username, name: name || username });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.username) return;

    setIsDeleting(true);
    try {
      await deleteContact(deleteModal.username);
      setDeleteModal({ isOpen: false, username: null, name: null });
      fetchContacts(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.error || err.message || 'Failed to delete contact');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteModal({ isOpen: false, username: null, name: null });
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Loading users without emails...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Users Without Email</h2>
        <Link
          to="/"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Back to Search
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 sm:mb-8">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by username, name, or location..."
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

      {contacts.length === 0 ? (
        <div className="text-center py-12">
          <div className="mb-4">
            <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-gray-500 text-lg">
            {searchTerm ? 'No contacts found matching your search.' : 'No contacts without email addresses found. All deep-searched contacts have emails.'}
          </p>
        </div>
      ) : (
        <>
          {pagination.total !== undefined && (
            <div className="mb-4 text-sm text-gray-600">
              Found {pagination.total} {pagination.total === 1 ? 'contact' : 'contacts'} without email addresses
            </div>
          )}
          
          {/* Contacts List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 mb-6">
            {contacts.map((contact) => (
              <div
                key={contact._id}
                className="bg-white rounded-lg sm:rounded-xl shadow-md sm:shadow-lg p-4 sm:p-6 hover:shadow-lg sm:hover:shadow-xl transition-all duration-200 relative flex flex-col h-full border-2 border-orange-200 overflow-hidden"
                style={{ height: '600px' }}
              >
                {/* No Email Badge - Top Right Corner */}
                <div className="absolute top-2 right-2 z-10">
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold bg-orange-500 text-white shadow-md">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    </svg>
                    No Email
                  </span>
                </div>

                {/* Header Section */}
                <div className="mb-4 sm:mb-5 flex-shrink-0">
                  <Link to={`/user/${contact.username}`} className="block">
                    <div className="flex flex-col items-center text-center">
                      <div className="relative mb-3 sm:mb-4">
                        <img
                          src={contact.avatarUrl}
                          alt={contact.username}
                          className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full border-2 border-gray-100 mx-auto shadow-md"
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

                {/* Contact Information - scrollable */}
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

                  {/* Social Links */}
                  {(contact.linkedinUrl || contact.upworkUrl || contact.blog || (contact.otherLinks && contact.otherLinks.length > 0)) && (
                    <div className="space-y-2">
                      {contact.linkedinUrl && (
                        <a
                          href={contact.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center text-sm text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                          </svg>
                          LinkedIn
                        </a>
                      )}
                      {contact.upworkUrl && (
                        <a
                          href={contact.upworkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center text-sm text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703-.001 1.489-1.212 2.702-2.704 2.702zm-9.846 0c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703 0 1.489-1.212 2.702-2.704 2.702zm-4.93 1.016c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703 0 1.489-1.212 2.702-2.704 2.702z"/>
                          </svg>
                          Upwork
                        </a>
                      )}
                      {contact.blog && (
                        <a
                          href={contact.blog}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center text-sm text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                          </svg>
                          Website
                        </a>
                      )}
                    </div>
                  )}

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

                {/* Actions - pinned to bottom */}
                <div className="flex flex-row gap-1.5 sm:gap-2 mt-auto flex-shrink-0 w-full max-w-full">
                  <a
                    href={contact.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-w-0 overflow-hidden"
                    title="View GitHub"
                  >
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                    </svg>
                    <span className="hidden xl:inline text-xs whitespace-nowrap">GitHub</span>
                  </a>
                  <button
                    onClick={() => handleDelete(contact.username, contact.name || contact.username)}
                    className="flex-1 flex items-center justify-center gap-0 xl:gap-1 px-1.5 sm:px-2 md:px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-w-0 overflow-hidden"
                    title="Delete Contact"
                  >
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span className="hidden xl:inline text-xs whitespace-nowrap">Delete</span>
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

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Delete Contact</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to permanently delete contact information for <span className="font-semibold text-gray-900">{deleteModal.name}</span>? This action cannot be undone and will remove the contact from the database.
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoEmailPage;

