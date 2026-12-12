const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword } = require('../utils/passwords');

test('password hashing stores a bcrypt hash and verifies the original password', async () => {
  const password = 'StrongPass1!';
  const storedHash = await hashPassword(password);

  assert.notEqual(storedHash, password);
  assert.match(storedHash, /^\$2[aby]\$12\$/);
  assert.equal(await verifyPassword(password, storedHash), true);
  assert.equal(await verifyPassword('WrongPass1!', storedHash), false);
});

test('password verification rejects inputs over bcrypt’s 72-byte limit', async () => {
  assert.equal(await verifyPassword('a'.repeat(73), 'not-a-real-hash'), false);
});
