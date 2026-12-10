const { db } = require('../db');

const getAllUsers = async (req, res) => {
    try {
        const [users] = await db.execute(
            'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS ORDER BY USERNAME, ID'
        );

        return res.status(200).json({
            status: 'success',
            results: users.length,
            data: users
        });
    } catch (error) {
        console.error('Could not load users:', error);
        return res.status(500).json({ message: 'Could not load accounts.' });
    }
};

const getUserById = async (req, res) => {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: 'User ID must be a positive integer.'
        });
    }

    try {
        const [users] = await db.execute(
            'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS WHERE ID = ?',
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'Account not found.' });
        }

        return res.status(200).json({ data: users[0] });
    } catch (error) {
        console.error('Could not load account:', error);
        return res.status(500).json({ message: 'Could not load account.' });
    }
};

const deleteUserById = async (req, res) => {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: 'User ID must be a positive integer.'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [users] = await connection.execute(
            'SELECT ID, ROLE FROM USERS WHERE ID = ? FOR UPDATE',
            [id]
        );

        if (users.length === 0) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(404).json({ message: 'Account not found.' });
        }

        if (users[0].ROLE !== 'user') {
            await connection.rollback();
            transactionStarted = false;
            return res.status(403).json({
                message: 'Admin accounts cannot be deleted here.'
            });
        }

        // Remove related rows first so the account's foreign keys do not block deletion.
        await connection.execute(
            'UPDATE USERS SET MANAGER_ID = NULL WHERE MANAGER_ID = ?',
            [id]
        );
        await connection.execute('DELETE FROM COMMENTS WHERE USER_ID = ?', [id]);
        await connection.execute('DELETE FROM BACKLOG WHERE USER_ID = ?', [id]);
        await connection.execute('DELETE FROM USERS WHERE ID = ?', [id]);

        await connection.commit();
        transactionStarted = false;

        return res.status(200).json({ message: 'Account deleted successfully.' });
    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('Could not delete account:', error);
        return res.status(500).json({ message: 'Could not delete account.' });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

module.exports = { getAllUsers, getUserById, deleteUserById };
