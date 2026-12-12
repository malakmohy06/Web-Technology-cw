const bcrypt = require('bcrypt');

async function hashPassword(password) {
    return bcrypt.hash(password, 12);
}

async function verifyPassword(password, storedValue) {
    if (typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
        return false;
    }

    return bcrypt.compare(password, storedValue);
}

module.exports = { hashPassword, verifyPassword };