const { db } = require('../db');

const getAllGames = async (req, res) => {
    try {
        const [games] = await db.query(
      `SELECT G.ID, G.TITLE, GENRES.NAME AS GENRE
       FROM GAMES G
       JOIN GENRES ON GENRES.ID = G.GENRE_ID
       ORDER BY G.TITLE, G.ID`
      );

        return res.status(200).json({
            status: 'success',
            results: games.length,
            data: games
        });
    } catch (error) {
        console.error('Could not load games:', error.message);
        return res.status(500).json({
            message: 'Could not load the game catalogue.'
        });
    }
};
const getAllGenres = async (req, res) => {
    try {
        const [genres] = await db.query(
            'SELECT ID, NAME FROM GENRES ORDER BY NAME'
        );

        return res.status(200).json({
            status: 'success',
            results: genres.length,
            data: genres
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Could not load genres.'
        });
    }
};

const getGameById = async (req, res) => {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({ message: 'Game ID must be a positive integer.' });
    }

    try {
        const [games] = await db.execute(
            `SELECT G.ID, G.TITLE, GENRES.NAME AS GENRE
             FROM GAMES G
             JOIN GENRES ON GENRES.ID = G.GENRE_ID
              WHERE G.ID = ?`
              
            [id]);
        if (games.length === 0) {
            return res.status(404).json({ message: 'Game not found.' }); }
        return res.status(200).json({ status: 'success', data: games[0] });
        } catch (error) {
        console.error('Could not load game:', error.message);
        return res.status(500).json({ message: 'Could not load the game.' });}
};

module.exports = { getAllGames, getAllGenres, getGameById };