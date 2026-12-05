const express = require('express');
const {
    registerUser, 
    loginUser,
    getCurrentUser
} = require('../controllers/authController');
const authRouter = express.Router();

// Register a new user
authRouter.post('/register', registerUser);

// Login a user
authRouter.post('/login', loginUser);
authRouter.get('/me', getCurrentUser);

module.exports = authRouter;