/**
 * Tenant Middleware
 * Handles multi-tenancy by extracting tenant context from requests
 */

const tenantScope = require('../utils/tenantScope');

/**
 * Extract tenant ID from request
 * Supports multiple sources: header, query param, subdomain
 * @param {Object} req - Express request object
 * @returns {string|null} - Tenant ID
 */
function extractTenantId(req) {
  // Check header first
  const headerTenantId = req.headers['x-tenant-id'] || req.headers['x-organization-id'];
  if (headerTenantId) {
    return headerTenantId;
  }

  // Check query parameter
  if (req.query.tenantId) {
    return req.query.tenantId;
  }

  // Check subdomain (e.g., tenant.example.com)
  if (req.subdomains && req.subdomains.length > 0) {
    return req.subdomains[0];
  }

  return null;
}

/**
 * Tenant middleware
 * Adds tenant context to request object
 */
const tenantMiddleware = async (req, res, next) => {
  try {
    const tenantId = extractTenantId(req);
    
    if (tenantId) {
      // Get tenant context
      const tenantContext = await tenantScope.getTenantContext(tenantId);
      
      if (tenantContext) {
        req.tenant = tenantContext;
        req.tenantId = tenantId;
      } else {
        // Tenant not found - could return 404 or allow with limited access
        req.tenantId = tenantId;
        req.tenant = null;
      }
    } else {
      // No tenant specified - public access or single-tenant mode
      req.tenantId = null;
      req.tenant = null;
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Require tenant middleware
 * Ensures tenant ID is present for protected routes
 */
const requireTenant = (req, res, next) => {
  if (!req.tenantId) {
    return res.status(400).json({
      error: 'Tenant ID is required',
      code: 'TENANT_REQUIRED'
    });
  }

  if (!req.tenant) {
    return res.status(404).json({
      error: 'Tenant not found',
      code: 'TENANT_NOT_FOUND'
    });
  }

  next();
};

/**
 * Filter by tenant middleware
 * Adds tenant filter to database queries
 */
const filterByTenant = (model) => {
  return (req, res, next) => {
    if (req.tenantId && model) {
      req.tenantFilter = { tenantId: req.tenantId };
    }
    next();
  };
};

module.exports = {
  tenantMiddleware,
  requireTenant,
  extractTenantId,
  filterByTenant
};
