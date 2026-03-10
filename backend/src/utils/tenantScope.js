/**
 * Tenant Scope Utility
 * Provides automatic multi-tenant data isolation for queries
 */

const mongoose = require('mongoose');
const Organization = require('../models/organization.model');

/**
 * Add tenant filter to MongoDB queries
 * This ensures data isolation between organizations
 */
class TenantScope {
  /**
   * Get tenant filter for a model
   * @param {string} organizationId - The organization ID to filter by
   * @param {string} fieldName - The field name in the model (default: 'organizationId')
   * @returns {Object} MongoDB filter object
   */
  static getFilter(organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      throw new Error('Organization ID is required for tenant scoping');
    }
    
    return {
      [fieldName]: new mongoose.Types.ObjectId(organizationId)
    };
  }

  /**
   * Get filter for string-based organization ID
   */
  static getStringFilter(organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      throw new Error('Organization ID is required for tenant scoping');
    }
    
    return {
      [fieldName]: organizationId
    };
  }

  /**
   * Apply tenant scope to a Mongoose query
   * @param {Object} query - Mongoose query object
   * @param {string} organizationId - Organization ID
   * @param {string} fieldName - Field name in the model
   */
  static apply(query, organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      console.warn('⚠️ TenantScope: No organizationId provided, query will not be scoped');
      return query;
    }
    
    return query.where(fieldName, organizationId);
  }

  /**
   * Apply tenant scope with ObjectId conversion
   */
  static applyObjectId(query, organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      console.warn('⚠️ TenantScope: No organizationId provided, query will not be scoped');
      return query;
    }
    
    let objectId;
    try {
      objectId = new mongoose.Types.ObjectId(organizationId);
    } catch (e) {
      throw new Error(`Invalid organization ID format: ${organizationId}`);
    }
    
    return query.where(fieldName, objectId);
  }

  /**
   * Create a middleware function for Express routes
   * Adds organizationId to request for downstream use
   */
  static middleware() {
    return (req, res, next) => {
      // Get organizationId from JWT token (set by auth middleware)
      const organizationId = req.headers['x-organization-id'] || 
                            req.user?.organizationId ||
                            req.organization?.id;
      
      if (organizationId) {
        req.tenantScope = {
          organizationId,
          fieldName: 'organizationId'
        };
      }
      
      next();
    };
  }

  /**
   * Create a query modifier for Mongoose
   * Use this in pre-find middleware
   */
  static queryMiddleware(fieldName = 'organizationId') {
    return function(next) {
      const organizationId = this.getQuery()._tenantId || 
                            this.options?.organizationId;
      
      if (organizationId) {
        this.where(fieldName, organizationId);
      }
      
      next();
    };
  }

  /**
   * Scope a find query
   */
  static scopeFind(Model, organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      return Model.find();
    }
    return Model.find({ [fieldName]: organizationId });
  }

  /**
   * Scope a findOne query
   */
  static scopeFindOne(Model, organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      return Model.findOne();
    }
    return Model.findOne({ [fieldName]: organizationId });
  }

  /**
   * Scope an aggregate pipeline
   */
  static scopeAggregate(pipeline, organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      return pipeline;
    }
    
    return [
      { $match: { [fieldName]: organizationId } },
      ...pipeline
    ];
  }

  /**
   * Check if user has access to resource
   */
  static canAccess(userOrganizationId, resourceOrganizationId) {
    if (!userOrganizationId || !resourceOrganizationId) {
      return false;
    }
    
    return userOrganizationId.toString() === resourceOrganizationId.toString();
  }

  /**
   * Throw error if tenant doesn't match
   */
  static assertAccess(userOrganizationId, resourceOrganizationId) {
    if (!this.canAccess(userOrganizationId, resourceOrganizationId)) {
      const error = new Error('Access denied: Resource belongs to a different organization');
      error.statusCode = 403;
      error.code = 'TENANT_ACCESS_DENIED';
      throw error;
    }
  }

  /**
   * Get tenant filter for nested organization structure
   */
  static getNestedFilter(organizationId, path = 'organization.id') {
    if (!organizationId) {
      throw new Error('Organization ID is required for tenant scoping');
    }
    
    return {
      [path]: organizationId
    };
  }

  /**
   * Create a pipeline stage for tenant filtering
   */
  static createMatchStage(organizationId, fieldName = 'organizationId') {
    if (!organizationId) {
      return {};
    }
    
    return {
      $match: {
        [fieldName]: organizationId
      }
    };
  }
}

/**
 * Helper function to extract tenant from request
 */
function getTenantFromRequest(req) {
  return {
    organizationId: req.headers['x-organization-id'] || 
                    req.user?.organizationId ||
                    req.organization?.id,
    userId: req.user?.id || req.headers['x-user-id']
  };
}

/**
 * Decorator function for route handlers to enforce tenant isolation
 */
function withTenantScope(handler) {
  return async (req, res, next) => {
    const { organizationId } = getTenantFromRequest(req);
    
    if (!organizationId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'TENANT_REQUIRED',
          message: 'Organization context is required for this operation'
        }
      });
    }
    
    req.tenant = { organizationId };
    return handler(req, res, next);
  };
}

module.exports = {
  TenantScope,
  getTenantFromRequest,
  withTenantScope,
  getTenantContext
};

/**
 * Get tenant context by organization ID
 * @param {string} organizationId - Organization ID
 * @returns {Object|null} - Tenant context or null if not found
 */
async function getTenantContext(organizationId) {
  if (!organizationId) {
    return null;
  }
  
  try {
    const organization = await Organization.findById(organizationId).lean();
    if (!organization) {
      return null;
    }
    
    return {
      id: organization._id,
      name: organization.name,
      plan: organization.plan,
      settings: organization.settings,
      createdAt: organization.createdAt
    };
  } catch (error) {
    console.error('Error getting tenant context:', error);
    return null;
  }
}
