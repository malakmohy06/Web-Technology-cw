const express = require('express');
const { getAllGames, getAllGenres, getGameById, createGame, updateGame, deleteGame, getGameComments, addGameComment, deleteComment } = require('../controllers/gameController');
const { requireLogin, requireAdmin } = require('../utils/authMiddleware');
const gameRouter = express.Router();

gameRouter.get('/', getAllGames);
gameRouter.get('/genres', getAllGenres);
gameRouter.get('/:id', getGameById);
gameRouter.get('/:id/comments', getGameComments);
gameRouter.post('/:id/comments', requireLogin, addGameComment);
gameRouter.post('/', requireLogin, requireAdmin, createGame);
gameRouter.put('/:id', requireLogin, requireAdmin, updateGame);
gameRouter.delete('/:id', requireLogin, requireAdmin, deleteGame);
gameRouter.delete('/comments/:commentId', requireLogin, requireAdmin, deleteComment);
module.exports = gameRouter; 