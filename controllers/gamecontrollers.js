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

module.exports = { getAllGames };