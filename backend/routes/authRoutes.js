const express = require('express');
const {
    registerUser, 
    loginUser,
    getCurrentUser,
    logoutUser,
    refreshLogin
}
 = require('../controllers/authController');
const { requireLogin } = require('../utils/authMiddleware');
const authRouter = express.Router();

// Register a new user
authRouter.post('/register', registerUser);

// Login a user
authRouter.post('/login', loginUser);
authRouter.post('/refresh', refreshLogin);
authRouter.get('/me', requireLogin, getCurrentUser);
authRouter.post('/logout', logoutUser);

module.exports = authRouter;