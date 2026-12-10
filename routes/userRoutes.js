const express = require('express');
const { getAllUsers, getUserById, deleteUserById } = require('../controllers/userController');
const { requireLogin, requireAdmin } = require('../utils/authMiddleware');

const userRouter = express.Router();

userRouter.get('/', requireLogin, requireAdmin, getAllUsers);
userRouter.get('/:id', requireLogin, requireAdmin, getUserById);
userRouter.delete('/:id', requireLogin, requireAdmin, deleteUserById);

module.exports = userRouter;
