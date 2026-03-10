/**
 * Pagination Utility for API responses
 * Provides consistent pagination across all endpoints
 */

/**
 * Creates a paginated response
 * @param {Array} data - The data array to paginate
 * @param {number} page - Current page number (1-based)
 * @param {number} limit - Number of items per page
 * @returns {Object} Paginated response object
 */
function paginate(data, page = 1, limit = 10) {
  const validPage = Math.max(1, parseInt(page) || 1);
  const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
  
  const startIndex = (validPage - 1) * validLimit;
  const endIndex = startIndex + validLimit;
  
  const paginatedData = data.slice(startIndex, endIndex);
  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / validLimit);
  
  return {
    data: paginatedData,
    pagination: {
      currentPage: validPage,
      itemsPerPage: validLimit,
      totalItems,
      totalPages,
      hasNextPage: validPage < totalPages,
      hasPrevPage: validPage > 1,
      nextPage: validPage < totalPages ? validPage + 1 : null,
      prevPage: validPage > 1 ? validPage - 1 : null
    }
  };
}

/**
 * Creates pagination metadata for MongoDB queries
 * @param {number} total - Total count of documents
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {Object} Pagination metadata
 */
function createPaginationMeta(total, page, limit) {
  const validPage = Math.max(1, parseInt(page) || 1);
  const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const totalPages = Math.ceil(total / validLimit);
  
  return {
    total,
    page: validPage,
    limit: validLimit,
    totalPages,
    hasNextPage: validPage < totalPages,
    hasPrevPage: validPage > 1
  };
}

/**
 * Parses pagination query parameters
 * @param {Object} query - Express query object
 * @returns {Object} Normalized page and limit
 */
function parsePaginationParams(query) {
  return {
    page: Math.max(1, parseInt(query.page) || 1),
    limit: Math.min(100, Math.max(1, parseInt(query.limit) || 10)),
    sort: query.sort || '-createdAt',
    order: query.order || 'desc'
  };
}

module.exports = {
  paginate,
  createPaginationMeta,
  parsePaginationParams
};
