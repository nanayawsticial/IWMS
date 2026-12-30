// Lowest to highest privilege.
const ROLES = ['employee', 'team_lead', 'manager', 'hr_manager', 'admin', 'super_admin'];

/** Whether someone with actorRole may assign targetRole, or edit an account that holds it. */
function canManageRole(actorRole, targetRole) {
  const actor = ROLES.indexOf(actorRole);
  const target = ROLES.indexOf(targetRole);
  return actor >= 0 && target >= 0 && actor >= target;
}

/** Removes credentials from a user record before it leaves the server. */
function toSafeUser(user) {
  const { passwordHash, mfaSecret, ...safe } = user;
  return safe;
}

// Prisma select for embedding a user in another record's response.
const USER_SUMMARY = { id: true, name: true, email: true, avatar: true, departmentId: true };

module.exports = { ROLES, canManageRole, toSafeUser, USER_SUMMARY };
