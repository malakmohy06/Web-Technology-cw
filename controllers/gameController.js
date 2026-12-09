const { db } = require('../db');

const getAllGames = async (req, res) => {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const take = Math.max(parseInt(req.query.take) || 10, 1);
    const offset = (page - 1) * take;

    try {
        const [[count]] = await db.query(
            'SELECT COUNT(*) AS total FROM GAMES'
        );

        const [games] = await db.query(
            `SELECT G.ID, G.TITLE, GENRES.NAME AS GENRE
             FROM GAMES G
             JOIN GENRES ON GENRES.ID = G.GENRE_ID
             ORDER BY G.TITLE, G.ID
             LIMIT ? OFFSET ?`,
            [take, offset]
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
            'SELECT G.ID, G.TITLE, GENRES.NAME AS GENRE, G.DESCRIPTION, G.DOWNLOAD_URL FROM GAMES G JOIN GENRES ON GENRES.ID = G.GENRE_ID WHERE G.ID = ?',
      [id]
        );

        if (games.length === 0) {
            return res.status(404).json({ message: 'Game not found.' }); }
        return res.status(200).json({ status: 'success', data: games[0] });
        } catch (error) {
        console.error('Could not load game:', error);
        return res.status(500).json({ message: 'Could not load the game.' });}
};

const createGame = async (req, res) => {
    const { title, genreId, description, downloadUrl } = req.body || {};
    const id = Number(genreId);

    if (!title?.trim() || !Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: 'A title and valid genreId are required.'
        });
    }

    try {
        const [result] = await db.execute(
            `INSERT INTO GAMES (TITLE, GENRE_ID, DESCRIPTION, DOWNLOAD_URL)
             VALUES (?, ?, ?, ?)`,
            [title.trim(), id, description || null, downloadUrl || null]
        );

        return res.status(201).json({
            message: 'Game created successfully.',
            data: {
                ID: result.insertId,
                TITLE: title.trim(),
                GENRE_ID: id,
                DESCRIPTION: description || null,
                DOWNLOAD_URL: downloadUrl || null
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Could not create game.'
        });
    }
};

const updateGame = async (req, res) => {
    const { id } = req.params;
    const { title, genreId, description, downloadUrl } = req.body || {};
    const genre = Number(genreId);

    if (!/^[1-9]\d*$/.test(id) ||
        !title?.trim() ||
        !Number.isInteger(genre) ||
        genre < 1) {
        return res.status(400).json({
            message: 'Provide a valid game ID, title, and genreId.'
        });
    }

    try {
        const [result] = await db.execute(
            `UPDATE GAMES
             SET TITLE = ?, GENRE_ID = ?, DESCRIPTION = ?, DOWNLOAD_URL = ?
             WHERE ID = ?`,
            [title.trim(), genre, description || null, downloadUrl || null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Game not found.' });
        }

        return res.status(200).json({ message: 'Game updated successfully.' });
    } catch (error) {
        return res.status(500).json({ message: 'Could not update game.' });
    }
};
const deleteGame = async (req, res) => {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({ message: 'Game ID must be a positive integer.' });
    }

    try {
        const [result] = await db.execute(
            'DELETE FROM GAMES WHERE ID = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Game not found.' });
        }

        return res.status(200).json({ message: 'Game deleted successfully.' });
    } catch (error) {
        return res.status(409).json({
            message: 'This game is in a player backlog and cannot be deleted.'
        });
    }
};
const getGameComments = async (req, res) => {
    const gameId = Number(req.params.id);

    try {
        const [comments] = await db.execute(
            `SELECT C.ID, U.USERNAME, C.COMMENT_TEXT, C.CREATED_AT
             FROM COMMENTS C
             JOIN USERS U ON U.ID = C.USER_ID
             WHERE C.GAME_ID = ?
             ORDER BY C.CREATED_AT DESC`,
            [gameId]
        );

        return res.status(200).json({ data: comments });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load comments.' });
    }
};

const addGameComment = async (req, res) => {
    const gameId = Number(req.params.id);
    const comment = req.body?.comment?.trim();

    if (!Number.isInteger(gameId) || gameId < 1 || !comment) {
        return res.status(400).json({
            message: 'A game ID and comment are required.'
        });
    }

    try {
        const [result] = await db.execute(
            'INSERT INTO COMMENTS (USER_ID, GAME_ID, COMMENT_TEXT) VALUES (?, ?, ?)',
            [req.user.ID, gameId, comment]
        );

        return res.status(201).json({
            message: 'Comment added.',
            data: { ID: result.insertId, GAME_ID: gameId, COMMENT_TEXT: comment }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not add comment.' });
    }
};
const deleteComment = async (req, res) => {
    const { commentId } = req.params;

    if (!/^[1-9]\d*$/.test(commentId)) {
        return res.status(400).json({
            message: 'Comment ID must be a positive integer.'
        });
    }

    try {
        const [result] = await db.execute(
            'DELETE FROM COMMENTS WHERE ID = ?',
            [commentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Comment not found.' });
        }

        return res.status(200).json({ message: 'Comment removed.' });
    } catch (error) {
        return res.status(500).json({ message: 'Could not remove comment.' });
    }
};
module.exports = { getAllGames, getAllGenres, getGameById , createGame, updateGame, deleteGame, getGameComments, addGameComment, deleteComment};