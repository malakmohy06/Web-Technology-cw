const express = require('express');
const { getAllGames, getAllGenres, getGameById } = require('../controllers/gameController');

const gameRouter = express.Router();

gameRouter.get('/', getAllGames);
gameRouter.get('/genres', getAllGenres);
gameRouter.get('/:id', getGameById);
module.exports = gameRouter; 