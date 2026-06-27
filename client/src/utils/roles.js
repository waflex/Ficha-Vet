export const ROLES = {
  ADMIN: '1',
  DOCENTE: '2',
  ALUMNO: '3',
};

export const ROLE_NAMES = {
  [ROLES.ADMIN]: 'Administrador',
  [ROLES.DOCENTE]: 'Docente',
  [ROLES.ALUMNO]: 'Alumno',
};

export const PERMISSIONS = {
  // User management (Admin only)
  users: {
    list: [ROLES.ADMIN],
    create: [ROLES.ADMIN],
    edit: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
    resetPassword: [ROLES.ADMIN],
  },
  // Clinical records
  clinical: {
    create: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
    edit: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
    delete: [ROLES.ADMIN],
    viewAll: [ROLES.ADMIN, ROLES.DOCENTE],
  },
  // Patients (mascotas)
  mascotas: {
    delete: [ROLES.ADMIN],
  },
  // IA - uso para todos, config solo admin
  ia: {
    use: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
    configure: [ROLES.ADMIN],
  },
  // Tools - all roles
  tools: {
    dosis: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
    dietas: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
  },
  // Config - IA settings only admin, apariencia/privacidad for all
  config: {
    appearance: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
    privacy: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
    ia: [ROLES.ADMIN],
  },
  // Navigation - visible pages
  nav: {
    usuarios: [ROLES.ADMIN],
    configuracion: [ROLES.ADMIN, ROLES.DOCENTE, ROLES.ALUMNO],
  },
};

export function hasPermission(user, permissionList) {
  if (!user) return false;
  return permissionList.includes(user.TipoUsuario);
}

export function getRoleName(tipoUsuario) {
  return ROLE_NAMES[tipoUsuario] || 'Desconocido';
}