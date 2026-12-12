const test = require('node:test');
const assert = require('node:assert/strict');
const {
  sanitizeInput,
  isValidEmail,
  validateRequired,
  validateEmail,
  validatePassword
} = require('../utils/validators');

test('sanitizeInput trims whitespace and converts text to lowercase', () => {
  assert.equal(sanitizeInput('  PlayerOne  '), 'playerone');
  assert.equal(sanitizeInput(null), '');
});

test('email validation accepts a normal email and rejects malformed values', () => {
  assert.equal(isValidEmail('player@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(validateEmail(''), 'Email is required');
  assert.equal(validateEmail('not-an-email'), 'Invalid email format');
});

test('required field validation reports missing text fields', () => {
  assert.equal(validateRequired({ username: 'malak' }, ['username']), null);
  assert.equal(validateRequired({ username: '  ' }, ['username']), 'username is required');
});

test('password validation checks strength and the 72-byte bcrypt limit', () => {
  assert.equal(validatePassword('StrongPass1!'), null);
  assert.match(validatePassword('weak'), /8\+ chars/);
  assert.match(validatePassword(`A${'a'.repeat(70)}1!`), /72 bytes/);
});
