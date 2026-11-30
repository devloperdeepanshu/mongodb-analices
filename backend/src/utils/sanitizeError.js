/**
 * Strips MongoDB URIs, credentials, hostnames, and sensitive details
 * from error messages before sending anything to API clients.
 */
function sanitizeErrorMessage(err, fallback = 'Database operation failed') {
  if (!err) return fallback;
  const raw = typeof err === 'string' ? err : err.message || fallback;

  let cleaned = raw
    // Redact any mongodb:// or mongodb+srv:// URI strings
    .replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, '[REDACTED_MONGODB_URI]')
    // Redact credential-like query parameters
    .replace(/(password|pwd|secret|token|key)=([^&\s]+)/gi, '$1=[REDACTED]')
    // Redact host:port patterns
    .replace(/[a-zA-Z0-9.-]+\.mongodb\.net(:\d+)?/gi, '[REDACTED_CLUSTER]')
    .replace(/\b\d{1,3}(\.\d{1,3}){3}(:\d+)?\b/g, '[REDACTED_HOST]');

  if (/authentication failed|bad auth|auth error/i.test(raw)) {
    return 'MongoDB authentication failed. Verify server environment credentials.';
  }
  if (/querySrv/i.test(raw)) {
    return 'DNS SRV lookup for MongoDB Atlas failed. Verify DNS/network access or use a standard mongodb:// connection string.';
  }
  if (/enotfound|etimedout|econnrefused|server selection timed out/i.test(raw)) {
    return 'Unable to reach the configured MongoDB cluster. Check network access, Atlas IP whitelist, and cluster availability.';
  }
  if (/not authorized|unauthorized/i.test(raw)) {
    return 'MongoDB user lacks sufficient privileges to read database statistics.';
  }

  return cleaned || fallback;
}

module.exports = {
  sanitizeErrorMessage,
};
