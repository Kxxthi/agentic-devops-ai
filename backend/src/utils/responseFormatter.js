/**
 * Response Formatter Utility
 * Standardizes API responses across the application
 */

/**
 * Standard API response format
 */
const formatResponse = (data, meta = {}) => {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  };
};

/**
 * Paginated response format
 */
const formatPaginatedResponse = (data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  return formatResponse(data, {
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(total),
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
};

/**
 * Error response format
 */
const formatError = (message, code = "ERROR", details = null) => {
  const response = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details) {
    response.error.details = details;
  }

  return response;
};

/**
 * Success response with message
 */
const formatSuccess = (message, data = null) => {
  return {
    success: true,
    message,
    ...(data && { data }),
  };
};

/**
 * Stream response helper for SSE
 */
const formatSSE = (event, data) => {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
};

module.exports = {
  formatResponse,
  formatPaginatedResponse,
  formatError,
  formatSuccess,
  formatSSE,
};
