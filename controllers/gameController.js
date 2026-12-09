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
            `SELECT G.ID, G.TITLE, GENRES.NAME AS GENRE, G.DESCRIPTION, G.DOWNLOAD_URL
             FROM GAMES G
             JOIN GENRES ON GENRES.ID = G.GENRE_ID
              WHERE G.ID = ?`
            [id]
        );

        if (games.length === 0) {
            return res.status(404).json({ message: 'Game not found.' }); }
        return res.status(200).json({ status: 'success', data: games[0] });
        } catch (error) {
        console.error('Could not load game:', error.message);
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
module.exports = { getAllGames, getAllGenres, getGameById , createGame, updateGame, deleteGame};