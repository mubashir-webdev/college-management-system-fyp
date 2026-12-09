
const Role = require("../models/Role");
const Permission = require("../models/Permission");

const rolePermissionCache = new Map();
const CACHE_TTL_MS = 60 * 1000;

const clearPermissionCache = () => {
  rolePermissionCache.clear();
};

const getRolePermission = async (roleName) => {
  const cached = rolePermissionCache.get(roleName);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const role = await Role.findOne({ name: roleName });
  if (!role || role.status !== "active") {
    const inactiveValue = { roleActive: false, permissions: [] };
    rolePermissionCache.set(roleName, {
      value: inactiveValue,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return inactiveValue;
  }

  const permissionData = await Permission.findOne({
    role: roleName,
    status: "active",
  });
  const value = {
    roleActive: true,
    permissions: permissionData ? permissionData.permissions : [],
  };
  rolePermissionCache.set(roleName, {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  return value;
};

const requirePermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const rolePermission = await getRolePermission(req.user.role);

      if (!rolePermission.roleActive) {
        return res.status(403).json({
          success: false,
          message: "This role is missing or inactive",
        });
      }

      const userPermissions = rolePermission.permissions;
      if (!userPermissions.length) {
        return res.status(403).json({
          success: false,
          message: "No active permissions found for this role",
        });
      }

      if (
        userPermissions.includes("*") ||
        userPermissions.includes(requiredPermission)
      ) {
        return next();
      }

      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action",
      });
    } catch (error) {
      console.error("Permission check failed:", error.name || "Error");

      return res.status(500).json({
        success: false,
        message: "Server error while checking permissions",
      });
    }
  };
};

module.exports = requirePermission;
module.exports.clearPermissionCache = clearPermissionCache;
