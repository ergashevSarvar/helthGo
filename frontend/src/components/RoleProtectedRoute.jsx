import React from 'react';
import { Navigate } from 'react-router-dom';

function normalizeRole(val) {
  if (!val) return '';
  return String(val)
    .toLowerCase()
    .replace(/^role[_-]?/, '') // ROLE_ADMIN -> admin
    .trim();
}

function extractRoles(user) {
  const set = new Set();
  if (!user) return set;
  // common fields
  if (user.userType) set.add(normalizeRole(user.userType));
  if (user.user_type) set.add(normalizeRole(user.user_type));
  if (user.role) set.add(normalizeRole(user.role));

  const arrays = [user.roles, user.authorities, user.authority];
  arrays.forEach((arr) => {
    if (!arr) return;
    if (Array.isArray(arr)) {
      arr.forEach((item) => {
        if (typeof item === 'string') {
          set.add(normalizeRole(item));
        } else if (item && typeof item === 'object') {
          const cand = item.name || item.role || item.code || item.authority || item.value;
          if (cand) set.add(normalizeRole(cand));
        }
      });
    } else if (typeof arr === 'string') {
      set.add(normalizeRole(arr));
    }
  });

  return set;
}

export default function RoleProtectedRoute({ children, roles = [] }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;

  let user = null;
  try { user = JSON.parse(localStorage.getItem('userData')); } catch (_) {}

  const userRoles = extractRoles(user);
  const allowed = new Set(roles.map(normalizeRole));

  const isAllowed = allowed.size === 0 || [...userRoles].some((r) => allowed.has(r));
  if (!isAllowed) return <Navigate to="/dashboard" replace />;

  return children;
}
