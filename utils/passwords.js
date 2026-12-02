const { randomBytes, scrypt } = require('node:crypto');
const { promisify } = require('node:util');

const makeHash = promisify(scrypt);

async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const hash = await makeHash(password, salt, 64);

    return ['scrypt-v1', salt, hash.toString('hex')].join(':');
}

module.exports = { hashPassword };