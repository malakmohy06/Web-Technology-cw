const { db } = require('../db');

const getMyBacklog = async (req, res) => {
    try {
        const query = `
            SELECT G.ID, G.TITLE, G.GENRE, B.STATUS
            FROM BACKLOG AS B
            INNER JOIN GAMES AS G ON B.GAME_ID = G.ID
            WHERE B.USER_ID = ?
            ORDER BY G.TITLE
        `;

        const [games] = await db.execute(query, [req.session.user.ID]);

        return res.status(200).json({
            status: 'success',
            results: games.length,
            data: games
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Database error'
        });
    }
};

const addToBacklog = async (req, res) => {
    const gameId = Number(req.body?.gameId);

    if (!Number.isInteger(gameId) || gameId < 1) {
        return res.status(400).json({
            message: 'gameId must be a positive integer.'
        });
    }

    try {
        const [games] = await db.execute(
            'SELECT ID, TITLE FROM GAMES WHERE ID = ?',
            [gameId]
        );

        if (games.length === 0) {
            return res.status(404).json({
                message: 'Game not found.'
            });
        }

        await db.execute(
            'INSERT INTO BACKLOG (USER_ID, GAME_ID) VALUES (?, ?)',
            [req.session.user.ID, gameId]
        );

        return res.status(201).json({
            message: 'Game added to backlog.',
            data: {
                ID: games[0].ID,
                TITLE: games[0].TITLE,
                STATUS: 'Plan to Play'
            }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Game is already in your backlog.'
            });
        }

        return res.status(500).json({
            message: 'Database error'
        });
    }
};

module.exports = { getMyBacklog, addToBacklog };