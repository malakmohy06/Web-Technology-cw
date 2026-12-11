const { db } = require('../db');
const {
    sanitizeInput,
    validateRequired,
    validateEmail,
    validatePassword
} = require('../utils/validators');

const { hashPassword, verifyPassword } = require('../utils/passwords');
const signToken = require('../utils/signToken');
const crypto = require('crypto');
const REFRESH_TOKEN_DAYS = 7;
const useSecureCookie = req => req.secure || process.env.NODE_ENV === 'production';
const registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    // 1. Clean input
    const cleanUsername = sanitizeInput(username);

    const cleanEmail = sanitizeInput(email);

    
    const cleanPassword = password;

    // 2. Check required fields
    const requiredError = validateRequired(
        {
            username: cleanUsername,
            email: cleanEmail,
            password: cleanPassword
        },
        ['username', 'email', 'password']
    );

    if (requiredError) {
        return res.status(400).json({
            message: requiredError
        });
    }

    // 3. Validate email
    const emailError = validateEmail(cleanEmail);

    if (emailError) {
        return res.status(400).json({
            message: emailError
        });
    }

    // 4. Validate password
    const passwordError = validatePassword(cleanPassword);

    if (passwordError) {
        return res.status(400).json({
            message: passwordError
        });
    }

    // 5. Insert user into database
    const query = `
        INSERT INTO USERS (USERNAME, EMAIL, PASSWORD)
        VALUES (?, ?, ?)
    `;

    try {
        const hashedPassword = await hashPassword(cleanPassword);

        const [result] = await db.execute(query, [cleanUsername, cleanEmail, hashedPassword]);

        const [newUser] = await db.query(
            `SELECT ID, USERNAME, EMAIL, ROLE
             FROM USERS WHERE ID = ${result.insertId}`
        );

        return res.status(201).json({
            message: 'User registered successfully',
            data: newUser[0]
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        return res.status(500).json({
            message: 'Database error'
        });
    }
};

const loginUser = async (req, res) => {
    const { email, password, rememberMe } = req.body || {};

    if (typeof email !== 'string' || !email ||
        typeof password !== 'string' || !password) {
        return res.status(400).json({
            message: 'Please provide both email and password.'
        });
    }

    try {
        const [users] = await db.execute(
            'SELECT ID, USERNAME, EMAIL, PASSWORD, ROLE FROM USERS WHERE EMAIL = ?',
            [email]
        );

        const user = users[0];

        if (!user || !(await verifyPassword(password, user.PASSWORD))) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const token = signToken(user.ID, user.ROLE);
        let refreshToken;

        if (rememberMe === true) {
            refreshToken = crypto.randomBytes(32).toString('hex');
            const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
            const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);

            await db.execute(
                'INSERT INTO REFRESH_TOKENS (USER_ID, TOKEN_HASH, EXPIRES_AT) VALUES (?, ?, ?)',
                [user.ID, tokenHash, expiresAt]
            );
        } else {
            const oldRefreshToken = req.cookies?.refreshToken;
            if (oldRefreshToken) {
                const oldTokenHash = crypto.createHash('sha256').update(oldRefreshToken).digest('hex');
                await db.execute(
                    'DELETE FROM REFRESH_TOKENS WHERE TOKEN_HASH = ?',
                    [oldTokenHash]
                );
            }

            res.clearCookie('refreshToken', {
                httpOnly: true,
                secure: useSecureCookie(req),
                sameSite: 'lax',
                path: '/auth'
            });
        }
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: useSecureCookie(req),
            sameSite: 'lax',
            path: '/',
            maxAge: 15 * 60 * 1000
        });
        if (refreshToken) {
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: useSecureCookie(req),
                sameSite: 'lax',
                path: '/auth',
                maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
            });
        }

        return res.status(200).json({
            message: 'User logged in successfully',
            data: {
                ID: user.ID,
                USERNAME: user.USERNAME,
                EMAIL: user.EMAIL,
                ROLE: user.ROLE
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Could not log in.'
        });
    }
};
const getCurrentUser = async (req, res) => {
    try {
        const [users] = await db.execute(
            'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS WHERE ID = ?',
            [req.user.ID]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Account no longer exists.'
            });
        }

        return res.status(200).json({
            data: users[0]
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Could not load profile.'
        });
    }
};

const refreshLogin = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({ message: 'Please log in again.' });
    }

    try {
        const tokenHash = crypto
            .createHash('sha256')
            .update(refreshToken)
            .digest('hex');

        const [tokens] = await db.execute(
            `SELECT USER_ID,
                    GREATEST(TIMESTAMPDIFF(MICROSECOND, NOW(), EXPIRES_AT) / 1000, 0) AS REMAINING_MS
             FROM REFRESH_TOKENS
             WHERE TOKEN_HASH = ? AND EXPIRES_AT > NOW()`,
            [tokenHash]
        );

        if (tokens.length === 0) {
            return res.status(401).json({ message: 'Please log in again.' });
        }

        const [users] = await db.execute(
            'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS WHERE ID = ?',
            [tokens[0].USER_ID]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Account no longer exists.' });
        }

        const user = users[0];
        const remainingMs = Math.floor(Number(tokens[0].REMAINING_MS));
        if (!Number.isFinite(remainingMs) || remainingMs <= 0) {
            return res.status(401).json({ message: 'Please log in again.' });
        }

        const newAccessToken = signToken(user.ID, user.ROLE);
        const newRefreshToken = crypto.randomBytes(32).toString('hex');
        const newTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

        const [rotation] = await db.execute(
            'UPDATE REFRESH_TOKENS SET TOKEN_HASH = ? WHERE TOKEN_HASH = ? AND EXPIRES_AT > NOW()',
            [newTokenHash, tokenHash]
        );
        if (rotation.affectedRows !== 1) {
            return res.status(401).json({ message: 'Please log in again.' });
        }

        res.cookie('jwt', newAccessToken, {
            httpOnly: true,
            secure: useSecureCookie(req),
            sameSite: 'lax',
            path: '/',
            maxAge: 15 * 60 * 1000
        });

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: useSecureCookie(req),
            sameSite: 'lax',
            path: '/auth',
            maxAge: remainingMs
        });

        return res.status(200).json({
            message: 'Login renewed successfully.',
            data: {
                ID: user.ID,
                USERNAME: user.USERNAME,
                EMAIL: user.EMAIL,
                ROLE: user.ROLE
            }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not renew login.' });
    }
};

    const logoutUser = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    try {
        if (refreshToken) {
            const tokenHash = crypto
                .createHash('sha256')
                .update(refreshToken)
                .digest('hex');

            await db.execute(
                'DELETE FROM REFRESH_TOKENS WHERE TOKEN_HASH = ?',
                [tokenHash]
            );
        }

        res.clearCookie('jwt', {
            httpOnly: true,
            secure: useSecureCookie(req),
            sameSite: 'lax',
            path: '/'
        });

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: useSecureCookie(req),
            sameSite: 'lax',
            path: '/auth'
        });

        return res.status(200).json({
            message: 'User logged out successfully.'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Could not log out.'
        });
    }
};    
module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    refreshLogin,
    logoutUser
};
