const express = require('express');
const session = require('express-session');
const backlogRouter = require('./routes/backlogRoutes');
const MySQLStore = require('express-mysql-session')(session);

require('dotenv').config();

const userRouter = require('./routes/userRoutes');
const authRouter = require('./routes/authRoutes');
const gameRouter = require('./routes/gameRoutes');

const app = express();

const sessionStore = new MySQLStore({
  host: 'localhost',
  port: 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

app.use(express.json());

app.use(session({
  name: 'gaminghub.sid',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60
  }
}));

app.use('/backlog', backlogRouter);
app.use('/users', userRouter);
app.use('/auth', authRouter);
app.use('/games', gameRouter);

module.exports = {
  app,
};