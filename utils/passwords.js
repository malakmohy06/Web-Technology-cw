const bcrypt = require('bcryptjs');

async function hashPassword(password) {
    return bcrypt.hash(password, 12);
}

async function verifyPassword(password, storedValue) {
    if (typeof password !== 'string' || bcrypt.truncates(password)) {
        return false;
    }

    return bcrypt.compare(password, storedValue);
}

module.exports = { hashPassword, verifyPassword };