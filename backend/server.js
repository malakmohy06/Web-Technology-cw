const { app } = require('./index.js');
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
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

const defaultAdmin = {
  username: 'malakadmin',
  email: 'malakadmin@gmail.com',
  // Bcrypt hash for the coursework admin password; the plain password is not stored in source.
  passwordHash: '$2b$12$5PflceIMnhYId.gBOa4EZ.jPt9S.nqTDjDdiCyVoLxTdWXFlxfhIu'
};

async function ensureAdminAccount() {
  const [users] = await db.execute(
    'SELECT ID FROM USERS WHERE EMAIL = ?',
    [defaultAdmin.email]
  );

  if (users.length === 0) {
    await db.execute(
      `INSERT INTO USERS (USERNAME, EMAIL, PASSWORD, ROLE)
       VALUES (?, ?, ?, 'admin')`,
      [defaultAdmin.username, defaultAdmin.email, defaultAdmin.passwordHash]
    );
    console.log('Preloaded admin account created.');
    return;
  }

  await db.execute(
    `UPDATE USERS
     SET USERNAME = ?, PASSWORD = ?, ROLE = 'admin'
     WHERE ID = ?`,
    [defaultAdmin.username, defaultAdmin.passwordHash, users[0].ID]
  );
  console.log('Preloaded admin account is ready.');
}

function startWebServers() {
  const hostname = process.env.HOSTNAME || 'localhost';
  const httpPort = Number(process.env.PORT || 5000);
  const httpsPort = Number(process.env.HTTPS_PORT || 5443);
  const keyPath = path.resolve(
    __dirname,
    process.env.HTTPS_KEY_PATH || 'certs/localhost-key.pem'
  );
  const certificatePath = path.resolve(
    __dirname,
    process.env.HTTPS_CERT_PATH || 'certs/localhost-cert.pem'
  );

  if (!fs.existsSync(keyPath) || !fs.existsSync(certificatePath)) {
    console.warn(`HTTPS key or certificate not found; starting HTTP only.`);
    app.listen(httpPort, hostname, () => {
      console.log(`HTTP server is running at http://${hostname}:${httpPort}`);
    });
    return;
  }

  try {
    const httpsOptions = {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certificatePath)
    };

    const httpsServer = https.createServer(httpsOptions, app);
    httpsServer.on('error', error => {
      console.error('HTTPS server error:', error.message);
    });
    httpsServer.listen(httpsPort, hostname, () => {
      console.log(`HTTPS server is running at https://${hostname}:${httpsPort}`);
    });

    const httpServer = http.createServer((req, res) => {
      const requestPath = req.url && req.url.startsWith('/') ? req.url : '/';
      res.writeHead(307, {
        Location: `https://${hostname}:${httpsPort}${requestPath}`
      });
      res.end();
    });
    httpServer.on('error', error => {
      console.error('HTTP redirect server error:', error.message);
    });
    httpServer.listen(httpPort, hostname, () => {
      console.log(`HTTP redirects to HTTPS at https://${hostname}:${httpsPort}`);
    });
  } catch (error) {
    console.error('Could not start HTTPS; starting HTTP only:', error.message);
    app.listen(httpPort, hostname, () => {
      console.log(`HTTP server is running at http://${hostname}:${httpPort}`);
    });
  }
}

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

    await ensureAdminAccount();

    startWebServers();
  } catch (error) {
    console.error('Error initializing the database:', error);
    process.exitCode = 1;
    await db.end(); 
  }
}

startServer();
