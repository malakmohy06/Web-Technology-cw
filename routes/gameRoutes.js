const express = require('express');
const { getAllGames } = require('../controllers/gameController');

const gameRouter = express.Router();

gameRouter.get('/', getAllGames);

module.exports = gameRouter;