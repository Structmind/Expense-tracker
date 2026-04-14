require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes    = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──
app.use(cors());
app.use(express.json());

// ── Serve Frontend ──
app.use(express.static(path.join(__dirname, '..', 'public')));

// ── API Routes ──
app.use('/api/auth',     authRoutes);
app.use('/api/expenses', expenseRoutes);

// ── Catch-all: serve index.html for SPA ──
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ── Connect MongoDB & Start ──
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 SpendX server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
