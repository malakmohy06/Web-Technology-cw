const { db } = require('../db');

const getAllGames = async (req, res) => {
    try {
        const [games] = await db.query(
            'SELECT ID, TITLE, GENRE FROM GAMES ORDER BY TITLE, ID'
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

const getGameById = async (req, res) => {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({ message: 'Game ID must be a positive integer.' });
    }

    try {
        const [games] = await db.execute(
            'SELECT ID, TITLE, GENRE FROM GAMES WHERE ID = ?',
            [id]);
        if (games.length === 0) {
            return res.status(404).json({ message: 'Game not found.' }); }
        return res.status(200).json({ status: 'success', data: games[0] });
        } catch (error) {
        console.error('Could not load game:', error.message);
        return res.status(500).json({ message: 'Could not load the game.' });}
};

module.exports = { getAllGames, getGameById };