import { useState, useEffect } from 'react';
import SearchBar from '../components/SearchBar';
import UserList from '../components/UserList';
import Pagination from '../components/Pagination';
import { searchUsers } from '../utils/api';
import { saveSearchResults, getSearchResults } from '../utils/searchStorage';

const HomePage = () => {
  const [users, setUsers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [displayableCount, setDisplayableCount] = useState(0);
  const [isLimited, setIsLimited] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [perPage] = useState(50);
  const [searchParams, setSearchParams] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Restore saved search results on mount
  useEffect(() => {
    const saved = getSearchResults();
    if (saved && saved.results && saved.params) {
      // Only restore if the saved per_page matches current perPage
      // This prevents showing old results with different pagination
      const savedPerPage = saved.results.per_page || 30;
      if (savedPerPage === perPage) {
        setUsers(saved.results.users || []);
        setTotalCount(saved.results.total_count || 0);
        setDisplayableCount(saved.results.displayable_count || saved.results.total_count || 0);
        setIsLimited(saved.results.is_limited || false);
        setCurrentPage(saved.results.page || 1);
        setTotalPages(saved.results.total_pages || 1);
        setSearchParams(saved.params);
        console.log('✅ Restored saved search results');
      } else {
        console.log(`⚠️ Skipping restore: saved per_page (${savedPerPage}) doesn't match current (${perPage})`);
      }
    }
  }, [perPage]);

  const handleSearch = async (params, page = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('🔍 HomePage: Starting search with params:', params, 'page:', page, 'per_page:', perPage);
      const response = await searchUsers({ ...params, page, per_page: perPage });
      console.log('✅ HomePage: Search completed, response:', response);
      console.log('   Users received:', response?.data?.users?.length || 0, 'out of', response?.data?.total_count || 0);
      
      // Check if response is successful
      if (response && response.success && response.data) {
        const result = response.data;
        setUsers(result.users || []);
        setTotalCount(result.total_count || 0);
        setDisplayableCount(result.displayable_count || result.total_count || 0);
        setIsLimited(result.is_limited || false);
        setCurrentPage(result.page || 1);
        setTotalPages(result.total_pages || 1);
        setSearchParams(params);
        
        // Save to localStorage
        saveSearchResults(result, params);
        
        console.log('✅ HomePage: Set', result.users?.length || 0, 'users');
      } else {
        throw new Error('Invalid response from server: ' + JSON.stringify(response));
      }
    } catch (err) {
      console.error('❌ HomePage: Search error:', err);
      console.error('   Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        statusText: err.response?.statusText
      });
      
      let errorMessage = 'Failed to search users';
      if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setUsers([]);
      setTotalCount(0);
      setDisplayableCount(0);
      setIsLimited(false);
      setCurrentPage(1);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      console.log('######## newPage', newPage);
      console.log('######## totalPages', totalPages);
      console.log('######## currentPage', currentPage);
      handleSearch(searchParams, newPage);
      // Scroll to top when changing pages
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContactSearched = (contactData) => {
    // Optional: You could show a notification or update UI here
    console.log('Contact searched:', contactData);
  };

  return (
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">Search GitHub Users</h2>

      <SearchBar onSearch={handleSearch} isLoading={isLoading} />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <p className="font-medium">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Searching GitHub...</p>
        </div>
      ) : (
        <>
          <UserList
            users={users}
            totalCount={totalCount}
            displayableCount={displayableCount}
            onContactSearched={handleContactSearched}
          />
          {users.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalCount={totalCount}
              displayableCount={displayableCount}
              isLimited={isLimited}
              perPage={perPage}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;

