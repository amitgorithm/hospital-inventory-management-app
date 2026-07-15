const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/assets', require('./routes/assets'));
app.use('/api/departments', require('./routes/departments'));
app.use('/api/maintenance', require('./routes/maintenance'));
app.use('/api/allocations', require('./routes/allocations'));
app.use('/api/reports', require('./routes/reports'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', time: new Date() }));

app.use(require('./middleware/errorHandler'));

module.exports = app;
