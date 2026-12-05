const express = require('express');
const { getMyBacklog, addToBacklog } = require('../controllers/backlogController');
const { requireLogin } = require('../utils/authMiddleware');

const backlogRouter = express.Router();

backlogRouter.get('/', requireLogin, getMyBacklog);
backlogRouter.post('/', requireLogin, addToBacklog);

module.exports = backlogRouter;