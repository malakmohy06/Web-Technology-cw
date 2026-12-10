const { db } = require('../db');

const getMyBacklog = async (req, res) => {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const take = Math.max(parseInt(req.query.take) || 10, 1);
    const offset = (page - 1) * take;

    try {
        const [[count]] = await db.execute(
            'SELECT COUNT(*) AS total FROM BACKLOG WHERE USER_ID = ?',
            [req.user.ID]
        );

        const [games] = await db.execute(
            `SELECT G.ID, G.TITLE, GENRES.NAME AS GENRE, B.STATUS
             FROM BACKLOG AS B
             INNER JOIN GAMES AS G ON B.GAME_ID = G.ID
             INNER JOIN GENRES ON GENRES.ID = G.GENRE_ID
             WHERE B.USER_ID = ?
             ORDER BY G.TITLE
             LIMIT ? OFFSET ?`,
            [req.user.ID, take, offset]
        );

        const total = Number(count.total);

        return res.status(200).json({
            status: 'success',
            page,
            take,
            total,
            totalPages: Math.ceil(total / take),
            data: games
        });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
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
            [req.user.ID, gameId]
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

const updateBacklogStatus = async (req, res) => {
    const gameId = Number(req.params.gameId);
    const status = req.body?.status;
    const allowedStatuses = ['Plan to Play', 'Playing', 'Completed'];

    if (!Number.isInteger(gameId) || gameId < 1) {
        return res.status(400).json({
            message: 'Game ID must be a positive integer.'
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: 'Status must be Plan to Play, Playing, or Completed.'
        });
    }

    try {
        const [games] = await db.execute(
            'SELECT GAME_ID FROM BACKLOG WHERE USER_ID = ? AND GAME_ID = ?',
            [req.user.ID, gameId]
        );

        if (games.length === 0) {
            return res.status(404).json({
                message: 'Game is not in your backlog.'
            });
        }

        await db.execute(
            'UPDATE BACKLOG SET STATUS = ? WHERE USER_ID = ? AND GAME_ID = ?',
            [status, req.user.ID, gameId]
        );

        return res.status(200).json({
            message: 'Backlog status updated.',
            data: {
                GAME_ID: gameId,
                STATUS: status
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Database error'
        });
    }
};

module.exports = { getMyBacklog, addToBacklog, updateBacklogStatus };