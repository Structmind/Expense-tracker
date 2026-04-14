const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  desc: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0'],
  },
  category: {
    type: String,
    required: true,
    enum: ['food', 'transport', 'shopping', 'health', 'entertainment', 'bills', 'education', 'other'],
    default: 'other',
  },
  method: {
    type: String,
    enum: ['UPI', 'Card', 'Cash'],
    default: 'UPI',
  },
  date: {
    type: String, // stored as YYYY-MM-DD for easy client-side filtering
    required: true,
  },
  note: {
    type: String,
    default: '',
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
