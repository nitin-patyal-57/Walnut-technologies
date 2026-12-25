// Role → permission matrix. Enforced by requirePermission() on every route;
// the client only uses it to hide UI it can't use anyway.
// Editor prepares drafts; Publisher (or Super Admin) is who pushes them live.
// Section-scoped grants (content:read:<key>) limit a role to a single page:
// HR lands on Career only, Sales on Products only — no dashboard for either.
export const ROLES = ['superadmin', 'publisher', 'editor', 'sales', 'hr', 'viewer'];

export const ROLE_LABELS = {
  superadmin: 'Super Admin',
  publisher: 'Publisher',
  editor: 'Editor',
  sales: 'Sales',
  hr: 'HR',
  viewer: 'Viewer',
};

const MATRIX = {
  superadmin: ['*'],
  publisher: ['dashboard:view', 'content:read', 'content:edit', 'content:publish', 'media:read', 'media:manage'],
  editor: ['dashboard:view', 'content:read', 'content:edit', 'media:read', 'media:manage'],
  sales: ['content:read:products', 'content:edit:products', 'media:read'],
  hr: [
    'content:read:careers',
    'content:edit:careers',
    'content:publish:careers',
    'content:read:careerPage',
    'content:edit:careerPage',
    'content:publish:careerPage',
    'media:read',
  ],
  viewer: ['dashboard:view', 'content:read', 'media:read', 'leads:read'],
};

export function permissionsFor(role) {
  return MATRIX[role] || [];
}

// `*` matches everything; a granted `content:read:*` matches any permission
// under that prefix, so global and section-scoped grants both answer here.
export function can(role, permission) {
  return permissionsFor(role).some(
    (granted) => granted === '*'
      || granted === permission
      || (granted.endsWith(':*') && permission.startsWith(granted.slice(0, -1))),
  );
}
