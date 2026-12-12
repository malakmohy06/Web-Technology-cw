const jwt = require('jsonwebtoken');

const requireLogin = (req, res, next) => {
    const token = req.cookies?.jwt;

    if (!token) {
        return res.status(401).json({
            message: 'Please log in first.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });

        req.user = {
            ID: decoded.id,
            ROLE: decoded.role
        };
    } catch (error) {
        return res.status(401).json({
            message: 'Login expired or invalid. Please log in again.'
        });
    }

    next();
};
const requireAdmin = (req, res, next) => {
    if (req.user?.ROLE !== 'admin') {
        return res.status(403).json({
            message: 'Admin access required.'
        });
    }

    next();
};

module.exports = { requireLogin , requireAdmin };