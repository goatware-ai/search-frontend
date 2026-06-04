import { useState } from 'react';

const Pagination = ({ currentPage, totalPages, totalCount, perPage, onPageChange, displayableCount, isLimited }) => {
  const [pageInput, setPageInput] = useState('');

  if (totalPages <= 1) {
    return null; // Don't show pagination if only one page
  }

  const startItem = (currentPage - 1) * perPage + 1;
  const endItem = Math.min(currentPage * perPage, displayableCount || totalCount);
  const actualTotal = displayableCount || totalCount;

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const handlePageClick = (page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  const handlePageInputSubmit = (e) => {
    e.preventDefault();
    const pageNum = parseInt(pageInput);
    if (pageNum >= 1 && pageNum <= totalPages && pageNum !== currentPage) {
      onPageChange(pageNum);
      setPageInput('');
    }
  };

  const handlePageInputChange = (e) => {
    const value = e.target.value;
    // Only allow numbers
    if (value === '' || (/^\d+$/.test(value) && parseInt(value) >= 1 && parseInt(value) <= totalPages)) {
      setPageInput(value);
    }
  };

  // Calculate which page numbers to show
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page, last page, current page, and pages around current
      if (currentPage <= 3) {
        // Near the start
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Near the end
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // In the middle
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="mt-6 flex flex-col gap-4">
      {/* Results info */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="text-sm text-gray-600">
          Showing <span className="font-medium">{startItem}</span> to{' '}
          <span className="font-medium">{endItem}</span> of{' '}
          <span className="font-medium">{actualTotal}</span> results
          {isLimited && (
            <span className="ml-2 text-amber-600 text-xs">
              (GitHub API limit: showing first 1000 of {totalCount} total)
            </span>
          )}
        </div>
      </div>

      {/* Pagination controls */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">

        {/* Previous button */}
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-manipulation"
        >
          Previous
        </button>

        {/* Page numbers */}
        <div className="flex items-center gap-1 flex-wrap justify-center">
          {getPageNumbers().map((page, index) => {
            if (page === '...') {
              return (
                <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                  ...
                </span>
              );
            }
            
            return (
              <button
                key={page}
                onClick={() => handlePageClick(page)}
                className={`px-2.5 sm:px-3 py-2 rounded-lg text-sm transition-colors touch-manipulation ${
                  page === currentPage
                    ? 'bg-blue-600 text-white font-medium'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Page input */}
        <form onSubmit={handlePageInputSubmit} className="flex items-center gap-2 w-full sm:w-auto justify-center">
          <span className="text-xs sm:text-sm text-gray-600">Go to:</span>
          <input
            type="text"
            value={pageInput}
            onChange={handlePageInputChange}
            placeholder={currentPage.toString()}
            className="w-14 sm:w-16 px-2 py-1.5 sm:py-1 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={!pageInput || parseInt(pageInput) === currentPage}
            className="px-3 py-1.5 sm:py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-manipulation"
          >
            Go
          </button>
        </form>

        {/* Next button */}
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-manipulation"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;

