const validUrl = require('valid-url');

function isValidUrl(url) {
  // valid-url package does a decent job here
  return !!(url && (validUrl.isWebUri(url) || validUrl.isUri(url)));
}

function sanitizeCustomAlias(alias) {
  if (!alias) return '';
  // allow only URL-safe characters (alphanumeric, -, _)
  return alias.replace(/[^A-Za-z0-9\-_]/g, '');
}

module.exports = { isValidUrl, sanitizeCustomAlias };
