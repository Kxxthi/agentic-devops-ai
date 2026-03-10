/**
 * RBAC Middleware
 * Role-Based Access Control for API authorization
 */

/**
 * Role definitions
 */
const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ORG_ADMIN: 'org_admin',
  DEVELOPER: 'developer',
  VIEWER: 'viewer',
  CI_USER: 'ci_user'
};

/**
 * Permission definitions
 */
const PERMISSIONS = {
  // Organization permissions
  ORG_READ: 'org:read',
  ORG_WRITE: 'org:write',
  ORG_DELETE: 'org:delete',
  
  // Pipeline permissions
  PIPELINE_READ: 'pipeline:read',
  PIPELINE_WRITE: 'pipeline:write',
  PIPELINE_EXECUTE: 'pipeline:execute',
  PIPELINE_DELETE: 'pipeline:delete',
  
  // Automation permissions
  AUTOMATION_READ: 'automation:read',
  AUTOMATION_WRITE: 'automation:write',
  AUTOMATION_DELETE: 'automation:delete',
  
  // Analytics permissions
  ANALYTICS_READ: 'analytics:read',
  
  // User management permissions
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',
  
  // Settings permissions
  SETTINGS_READ: 'settings:read',
  SETTINGS_WRITE: 'settings:write',
  
  // Webhook permissions
  WEBHOOK_READ: 'webhook:read',
  WEBHOOK_WRITE: 'webhook:write',
  
  // CI/CD permissions
  CI_READ: 'ci:read',
  CI_WRITE: 'ci:write',
  CI_EXECUTE: 'ci:execute'
};

/**
 * Role-Permission mapping
 */
const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ORG_ADMIN]: [
    PERMISSIONS.ORG_READ,
    PERMISSIONS.ORG_WRITE,
    PERMISSIONS.PIPELINE_READ,
    PERMISSIONS.PIPELINE_WRITE,
    PERMISSIONS.PIPELINE_EXECUTE,
    PERMISSIONS.PIPELINE_DELETE,
    PERMISSIONS.AUTOMATION_READ,
    PERMISSIONS.AUTOMATION_WRITE,
    PERMISSIONS.AUTOMATION_DELETE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_WRITE,
    PERMISSIONS.SETTINGS_READ,
    PERMISSIONS.SETTINGS_WRITE,
    PERMISSIONS.WEBHOOK_READ,
    PERMISSIONS.WEBHOOK_WRITE,
    PERMISSIONS.CI_READ,
    PERMISSIONS.CI_WRITE,
    PERMISSIONS.CI_EXECUTE
  ],
  [ROLES.DEVELOPER]: [
    PERMISSIONS.PIPELINE_READ,
    PERMISSIONS.PIPELINE_WRITE,
    PERMISSIONS.PIPELINE_EXECUTE,
    PERMISSIONS.AUTOMATION_READ,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.CI_READ,
    PERMISSIONS.CI_EXECUTE
  ],
  [ROLES.CI_USER]: [
    PERMISSIONS.PIPELINE_READ,
    PERMISSIONS.PIPELINE_EXECUTE,
    PERMISSIONS.CI_READ,
    PERMISSIONS.CI_EXECUTE
  ],
  [ROLES.VIEWER]: [
    PERMISSIONS.ORG_READ,
    PERMISSIONS.PIPELINE_READ,
    PERMISSIONS.AUTOMATION_READ,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.CI_READ
  ]
};

/**
 * Get user permissions based on role
 * @param {string} role - User role
 * @returns {Array} - Array of permissions
 */
function getPermissions(role) {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Check if user has specific permission
 * @param {Object} user - User object
 * @param {string} permission - Permission to check
 * @returns {boolean} - Has permission
 */
function hasPermission(user, permission) {
  if (!user || !user.role) {
    return false;
  }

  const userPermissions = getPermissions(user.role);
  return userPermissions.includes(permission);
}

/**
 * Check if user has any of the specified permissions
 * @param {Object} user - User object
 * @param {Array} permissions - Array of permissions
 * @returns {boolean} - Has any permission
 */
function hasAnyPermission(user, permissions) {
  if (!user || !user.role) {
    return false;
  }

  const userPermissions = getPermissions(user.role);
  return permissions.some(permission => userPermissions.includes(permission));
}

/**
 * Check if user has all of the specified permissions
 * @param {Object} user - User object
 * @param {Array} permissions - Array of permissions
 * @returns {boolean} - Has all permissions
 */
function hasAllPermissions(user, permissions) {
  if (!user || !user.role) {
    return false;
  }

  const userPermissions = getPermissions(user.role);
  return permissions.every(permission => userPermissions.includes(permission));
}

/**
 * RBAC middleware factory
 * @param {string|Array} requiredPermissions - Required permission(s)
 * @param {Object} options - Options
 * @returns {Function} - Middleware function
 */
function rbacMiddleware(requiredPermissions, options = {}) {
  const { requireAll = false } = options;
  
  return (req, res, next) => {
    try {
      // Get user from request (set by auth middleware)
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({
          error: 'Authentication required',
          code: 'UNAUTHORIZED'
        });
      }

      // Check if user has required role (if specified)
      if (options.requireRole) {
        if (user.role !== options.requireRole && user.role !== ROLES.SUPER_ADMIN) {
          return res.status(403).json({
            error: 'Insufficient role',
            code: 'FORBIDDEN'
          });
        }
      }

      // Convert single permission to array
      const permissions = Array.isArray(requiredPermissions) 
        ? requiredPermissions 
        : [requiredPermissions];

      // Check permissions
      let hasAccess = false;
      if (requireAll) {
        hasAccess = hasAllPermissions(user, permissions);
      } else {
        hasAccess = hasAnyPermission(user, permissions);
      }

      if (!hasAccess) {
        return res.status(403).json({
          error: 'Insufficient permissions',
          code: 'FORBIDDEN',
          required: permissions
        });
      }

      // Add permissions to request for further use
      req.permissions = getPermissions(user.role);
      
      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Factory for creating permission-based middleware
 * @param {string} permission - Permission to check
 * @returns {Function} - Middleware function
 */
function requirePermission(permission) {
  return rbacMiddleware(permission);
}

/**
 * Factory for creating role-based middleware
 * @param {string} role - Required role
 * @returns {Function} - Middleware function
 */
function requireRole(role) {
  return rbacMiddleware([], { requireRole: role });
}

module.exports = {
  ROLES,
  PERMISSIONS,
  rbacMiddleware,
  requirePermission,
  requireRole,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  getPermissions
};
