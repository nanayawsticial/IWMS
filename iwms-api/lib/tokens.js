const { getSecret } = require('./runtime');

// Refresh and MFA tokens are signed with their own key. @fastify/jwt takes it as
// `key`; a `secret` option is silently ignored and falls back to the access key.
const refreshKey = () => getSecret('JWT_REFRESH_SECRET', 'refresh-secret');

/**
 * True only for tokens issued as access tokens. Refresh and MFA tokens carry no
 * role or organization, and Prisma treats an undefined organizationId as "no
 * filter", so accepting one would expose every organization's data.
 */
function isAccessToken(payload) {
  return Boolean(
    payload && !payload.type && !payload.temp &&
    payload.sub && payload.role && payload.organizationId
  );
}

function signAccessToken(jwt, user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, organizationId: user.organizationId },
    { expiresIn: '15m' }
  );
}

function signRefreshToken(jwt, userId) {
  return jwt.sign({ sub: userId, type: 'refresh' }, { expiresIn: '7d', key: refreshKey() });
}

function signMfaToken(jwt, userId) {
  return jwt.sign({ sub: userId, type: 'mfa' }, { expiresIn: '5m', key: refreshKey() });
}

function verifyTyped(jwt, token, type) {
  const payload = jwt.verify(token, { key: refreshKey() });
  if (payload.type !== type) throw new Error('Unexpected token type');
  return payload;
}

const verifyRefreshToken = (jwt, token) => verifyTyped(jwt, token, 'refresh');
const verifyMfaToken = (jwt, token) => verifyTyped(jwt, token, 'mfa');

module.exports = {
  isAccessToken,
  signAccessToken,
  signRefreshToken,
  signMfaToken,
  verifyRefreshToken,
  verifyMfaToken,
};
