require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');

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

module.exports = { app };
