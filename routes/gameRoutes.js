const express = require('express');
const { getAllGames, getAllGenres, getGameById, createGame, updateGame, deleteGame } = require('../controllers/gameController');
const { requireLogin, requireAdmin } = require('../utils/authMiddleware');
const gameRouter = express.Router();

gameRouter.get('/', getAllGames);
gameRouter.get('/genres', getAllGenres);
gameRouter.get('/:id', getGameById);
gameRouter.post('/', requireLogin, requireAdmin, createGame);
gameRouter.put('/:id', requireLogin, requireAdmin, updateGame);
gameRouter.delete('/:id', requireLogin, requireAdmin, deleteGame);
module.exports = gameRouter; 