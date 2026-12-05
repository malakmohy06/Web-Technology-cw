const express = require('express');
const { getMyBacklog, addToBacklog, updateBacklogStatus } =
 require('../controllers/backlogController');

const backlogRouter = express.Router();

backlogRouter.get('/', requireLogin, getMyBacklog);
backlogRouter.post('/', requireLogin, addToBacklog);
backlogRouter.patch('/:gameId', requireLogin, updateBacklogStatus);

module.exports = backlogRouter;