require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const userRouter = require('./routes/userRoutes');
const authRouter = require('./routes/authRoutes');
const gameRouter = require('./routes/gameRoutes');
const backlogRouter = require('./routes/backlogRoutes');

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use('/users', userRouter);
app.use('/auth', authRouter);
app.use('/games', gameRouter);
app.use('/backlog', backlogRouter);

// Avengers: Doomsday starts showing in Egypt on 16 December 2026.
app.get('/countdown', (req, res) => {
  const releaseAt = new Date('2026-12-16T00:00:00+02:00').getTime();
  const remainingMs = Math.max(0, releaseAt - Date.now());
  res.json({ remainingMs });
});

// Serve the frontend on the same origin so HTTP-only login cookies work without CORS.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

module.exports = { app };
