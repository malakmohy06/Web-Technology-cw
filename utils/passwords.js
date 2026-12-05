const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const makeHash = promisify(scrypt);

async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const hash = await makeHash(password, salt, 64);

    return ['scrypt-v1', salt, hash.toString('hex')].join(':');
}
async function verifyPassword(password, storedValue) {
    const [version, salt, savedHash] = storedValue.split(':');

    if (version !== 'scrypt-v1' || !salt || !savedHash) {
        return false;
    }

    const hash = await makeHash(password, salt, 64);
    const savedHashBuffer = Buffer.from(savedHash, 'hex');
    return savedHashBuffer.length === hash.length && timingSafeEqual(hash, savedHashBuffer);
}

module.exports = { hashPassword, verifyPassword };