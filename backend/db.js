const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
dotenv.config();

const db = mysql.createPool({
    host: "localhost",
    port: 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
}); // configs

// Create User Table
const createUserTable = `CREATE TABLE IF NOT EXISTS USERS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USERNAME VARCHAR(255) NOT NULL,
        EMAIL VARCHAR(255) UNIQUE NOT NULL,
        PASSWORD VARCHAR(255) NOT NULL,
        ROLE ENUM('admin', 'user') NOT NULL DEFAULT 'user',
        MANAGER_ID INT NULL,
        FOREIGN KEY (MANAGER_ID) REFERENCES USERS(ID)
    );
`;
const createGenreTable = `
    CREATE TABLE IF NOT EXISTS GENRES (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        NAME VARCHAR(80) NOT NULL UNIQUE
    )
`;

const createGameTable = `
    CREATE TABLE IF NOT EXISTS GAMES (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        TITLE VARCHAR(150) NOT NULL,
        GENRE_ID INT NOT NULL,
        CAPTION VARCHAR(500),
        DESCRIPTION TEXT,
        IMAGE_URL VARCHAR(500),
        DOWNLOAD_URL VARCHAR(2048),
        FOREIGN KEY (GENRE_ID) REFERENCES GENRES(ID)
    )
`;

const createBacklogTable = `
    CREATE TABLE IF NOT EXISTS BACKLOG (
        USER_ID INT NOT NULL,
        GAME_ID INT NOT NULL,
        STATUS ENUM('Plan to Play', 'Playing', 'Completed') NOT NULL DEFAULT 'Plan to Play',
        PRIMARY KEY (USER_ID, GAME_ID),
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID),
        FOREIGN KEY (GAME_ID) REFERENCES GAMES(ID)
    )
`;
const createRefreshTokenTable = `
    CREATE TABLE IF NOT EXISTS REFRESH_TOKENS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        TOKEN_HASH CHAR(64) NOT NULL UNIQUE,
        EXPIRES_AT DATETIME NOT NULL,
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    )
`;
const createCommentTable = `
    CREATE TABLE IF NOT EXISTS COMMENTS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        GAME_ID INT NOT NULL,
        COMMENT_TEXT TEXT NOT NULL,
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID),
        FOREIGN KEY (GAME_ID) REFERENCES GAMES(ID)
    )
`;
const createGameRatingTable = `
    CREATE TABLE IF NOT EXISTS GAME_RATINGS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        GAME_ID INT NOT NULL,
        RATING TINYINT NOT NULL,
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_game_rating (USER_ID, GAME_ID),
        CONSTRAINT chk_game_rating_range CHECK (RATING BETWEEN 1 AND 5),
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE,
        FOREIGN KEY (GAME_ID) REFERENCES GAMES(ID) ON DELETE CASCADE
    )
`;
module.exports = {
    createGameTable,
    createBacklogTable,
    db,
    createUserTable,
    createRefreshTokenTable,
    createGenreTable,
    createCommentTable,
    createGameRatingTable,
}
