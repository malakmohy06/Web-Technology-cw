const express = require('express');
const { getMyBacklog } = require('../controllers/backlogController');
const { requireLogin } = require('../utils/authMiddleware');

const backlogRouter = express.Router();

backlogRouter.get('/', requireLogin, getMyBacklog);

module.exports = backlogRouter;