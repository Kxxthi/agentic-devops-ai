/**
 * History Service
 * Manages history records for pipelines, deployments, and analysis
 */

const mongoose = require('mongoose');
const History = require('../models/history.model');
const { AppError } = require('../utils/AppError');

/**
 * Add a new history record
 * @param {Object} data - History record data
 * @returns {Object} - Created history record
 */
async function addRecord(data) {
  try {
    const history = new History({
      type: data.type,
      action: data.action,
      status: data.status,
      metadata: data.metadata || {},
      organizationId: data.organizationId,
      userId: data.userId,
      resourceId: data.resourceId,
      resourceType: data.resourceType
    });

    await history.save();
    return history;
  } catch (error) {
    throw new AppError(`Failed to add history record: ${error.message}`, 500);
  }
}

/**
 * Get history records with filters and pagination
 * @param {Object} filters - Filter criteria
 * @param {Object} options - Pagination and sorting options
 * @returns {Object} - Paginated history records
 */
async function getHistory(filters = {}, options = {}) {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = options;

    const query = {};

    // Apply filters
    if (filters.type) query.type = filters.type;
    if (filters.action) query.action = filters.action;
    if (filters.status) query.status = filters.status;
    if (filters.organizationId) query.organizationId = filters.organizationId;
    if (filters.userId) query.userId = filters.userId;
    if (filters.resourceId) query.resourceId = filters.resourceId;
    if (filters.resourceType) query.resourceType = filters.resourceType;

    // Date range filter
    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) query.createdAt.$gte = new Date(filters.startDate);
      if (filters.endDate) query.createdAt.$lte = new Date(filters.endDate);
    }

    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const total = await History.countDocuments(query);
    const records = await History.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('userId', 'name email')
      .lean();

    return {
      records,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new AppError(`Failed to get history: ${error.message}`, 500);
  }
}

/**
 * Get a single history record by ID
 * @param {string} id - History record ID
 * @returns {Object} - History record
 */
async function getHistoryById(id) {
  try {
    const history = await History.findById(id)
      .populate('userId', 'name email')
      .lean();

    if (!history) {
      throw new AppError('History record not found', 404);
    }

    return history;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Failed to get history record: ${error.message}`, 500);
  }
}

/**
 * Update a history record
 * @param {string} id - History record ID
 * @param {Object} updates - Fields to update
 * @returns {Object} - Updated history record
 */
async function updateHistory(id, updates) {
  try {
    const history = await History.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!history) {
      throw new AppError('History record not found', 404);
    }

    return history;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Failed to update history record: ${error.message}`, 500);
  }
}

/**
 * Delete a history record
 * @param {string} id - History record ID
 * @returns {boolean} - Deletion success
 */
async function deleteHistory(id) {
  try {
    const result = await History.findByIdAndDelete(id);

    if (!result) {
      throw new AppError('History record not found', 404);
    }

    return true;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Failed to delete history record: ${error.message}`, 500);
  }
}

/**
 * Get history statistics
 * @param {string} organizationId - Organization ID
 * @param {Object} dateRange - Date range for statistics
 * @returns {Object} - History statistics
 */
async function getHistoryStats(organizationId, dateRange = {}) {
  try {
    const match = { organizationId };

    if (dateRange.startDate || dateRange.endDate) {
      match.createdAt = {};
      if (dateRange.startDate) match.createdAt.$gte = new Date(dateRange.startDate);
      if (dateRange.endDate) match.createdAt.$lte = new Date(dateRange.endDate);
    }

    const stats = await History.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            type: '$type',
            status: '$status'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.type',
          statuses: {
            $push: {
              status: '$_id.status',
              count: '$count'
            }
          },
          total: { $sum: '$count' }
        }
      }
    ]);

    return stats;
  } catch (error) {
    throw new AppError(`Failed to get history stats: ${error.message}`, 500);
  }
}

/**
 * Get recent history for a resource
 * @param {string} resourceId - Resource ID
 * @param {string} resourceType - Resource type
 * @param {number} limit - Number of records to return
 * @returns {Array} - Recent history records
 */
async function getRecentHistoryForResource(resourceId, resourceType, limit = 10) {
  try {
    const records = await History.find({
      resourceId,
      resourceType
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('userId', 'name email')
      .lean();

    return records;
  } catch (error) {
    throw new AppError(`Failed to get recent history: ${error.message}`, 500);
  }
}

module.exports = {
  addRecord,
  getHistory,
  getHistoryById,
  updateHistory,
  deleteHistory,
  getHistoryStats,
  getRecentHistoryForResource
};
