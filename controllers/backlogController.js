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

module.exports = { getMyBacklog };