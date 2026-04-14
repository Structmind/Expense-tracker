const express = require('express');
const Expense = require('../models/Expense');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All routes below require authentication
router.use(authMiddleware);

// ── GET /api/expenses ── Fetch all expenses for the logged-in user
router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.userId })
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json(expenses);
  } catch (err) {
    console.error('Get expenses error:', err);
    res.status(500).json({ error: 'Failed to fetch expenses.' });
  }
});

// ── POST /api/expenses ── Add a new expense
router.post('/', async (req, res) => {
  try {
    const { desc, amount, category, method, date, note } = req.body;

    if (!desc || !amount || !date) {
      return res.status(400).json({ error: 'Description, amount, and date are required.' });
    }
    if (isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number.' });
    }

    const expense = await Expense.create({
      userId: req.userId,
      desc: desc.trim(),
      amount: Number(amount),
      category: category || 'other',
      method: method || 'UPI',
      date,
      note: note?.trim() || '',
    });

    res.status(201).json(expense);
  } catch (err) {
    console.error('Add expense error:', err);
    res.status(500).json({ error: 'Failed to add expense.' });
  }
});

// ── PUT /api/expenses/:id ── Edit an existing expense (owner check)
router.put('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.userId });
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const { desc, amount, category, method, date, note } = req.body;

    if (desc !== undefined && desc.trim()) expense.desc = desc.trim();
    if (amount !== undefined) {
      if (isNaN(amount) || Number(amount) <= 0) {
        return res.status(400).json({ error: 'Amount must be a positive number.' });
      }
      expense.amount = Number(amount);
    }
    if (category !== undefined) expense.category = category;
    if (method !== undefined) expense.method = method;
    if (date !== undefined) expense.date = date;
    if (note !== undefined) expense.note = note.trim();

    await expense.save();
    res.json(expense);
  } catch (err) {
    console.error('Edit expense error:', err);
    res.status(500).json({ error: 'Failed to edit expense.' });
  }
});

// ── DELETE /api/expenses/all ── Clear ALL expenses for the logged-in user
router.delete('/all', async (req, res) => {
  try {
    const result = await Expense.deleteMany({ userId: req.userId });
    res.json({ message: `Cleared ${result.deletedCount} expenses successfully.`, deletedCount: result.deletedCount });
  } catch (err) {
    console.error('Clear all expenses error:', err);
    res.status(500).json({ error: 'Failed to clear expenses.' });
  }
});

// ── DELETE /api/expenses/:id ── Delete a single expense (owner check)
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.userId });
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    await expense.deleteOne();
    res.json({ message: 'Expense deleted successfully.' });
  } catch (err) {
    console.error('Delete expense error:', err);
    res.status(500).json({ error: 'Failed to delete expense.' });
  }
});

// ── PUT /api/budget ── Save budget settings to user document
router.put('/budget', async (req, res) => {
  try {
    const { total, categories } = req.body;

    const update = {};
    if (total !== undefined) update['budget.total'] = Number(total) || 30000;
    if (categories) {
      for (const [key, val] of Object.entries(categories)) {
        update[`budget.categories.${key}`] = Number(val) || 0;
      }
    }

    const user = await User.findByIdAndUpdate(req.userId, { $set: update }, { new: true });
    res.json({
      budget: {
        total: user.budget.total,
        categories: Object.fromEntries(user.budget.categories || new Map()),
      },
    });
  } catch (err) {
    console.error('Save budget error:', err);
    res.status(500).json({ error: 'Failed to save budget.' });
  }
});

module.exports = router;
