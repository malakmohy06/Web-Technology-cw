const test = require('node:test');
const assert = require('node:assert/strict');

// Use a test-only secret so this check never depends on the local .env file.
process.env.JWT_SECRET = 'automated-test-secret';
process.env.JWT_EXPIRES_IN = '15m';

const jwt = require('jsonwebtoken');
const signToken = require('../utils/signToken');

test('signToken includes the account id and role and expires after 15 minutes', () => {
  const token = signToken(42, 'player');
  const payload = jwt.verify(token, process.env.JWT_SECRET);

  assert.equal(payload.id, 42);
  assert.equal(payload.role, 'player');
  assert.equal(payload.exp - payload.iat, 15 * 60);
});
