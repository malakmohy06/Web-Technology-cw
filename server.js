const { app } = require('./index.js');
const { 
  db, 
  createUserTable, 
  createGenreTable,
  createGameTable,
  createBacklogTable,
  createRefreshTokenTable,
  createCommentTable,
  createGameRatingTable,
  } = require('./db.js');
const dotenv = require('dotenv');
dotenv.config();

async function startServer() {
  try {
    await db.query(createUserTable);
    console.log('Users table created or already exists.');
    
    await db.query(createGenreTable);
    console.log('Genres table created or already exists.');

    await db.query(createGameTable);
    console.log('Games table created or already exists.');

    await db.query(createCommentTable);
    console.log('Comments table created or already exists.');

    await db.query(createGameRatingTable);
    console.log('Game ratings table created or already exists.');

    await db.query(createBacklogTable);
    console.log('Backlog table created or already exists.');

    await db.query(createRefreshTokenTable);
    console.log('Refresh tokens table created or already exists.');

    app.listen(process.env.PORT, process.env.HOSTNAME, () => {
      console.log(`Server is running at http://${process.env.HOSTNAME}:${process.env.PORT}`);
    });
  } catch (error) {
    console.error('Error initializing the database:', error);
    process.exitCode = 1;
    await db.end(); 
  }
}

startServer();
