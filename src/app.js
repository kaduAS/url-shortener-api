const express = require('express');
const authRoutes = require('./routes/auth.routes');
const urlRoutes = require('./routes/url.routes');
const redirectRoutes = require('./routes/redirect.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'URL Shortener API is running' });
});

app.use('/auth', authRoutes);
app.use('/urls', urlRoutes);
app.use('/', redirectRoutes);

app.use(errorHandler);

module.exports = app;
