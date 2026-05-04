// controllers/expenseController.js
const Expense = require('../models/Expense');
const Trip = require('../models/Trip');

// Helper to verify trip belongs to user
const verifyTripOwnership = async (tripId, userId) => {
  const trip = await Trip.findOne({ _id: tripId, userId });
  return trip !== null;
};

// Get all expenses for a specific trip
exports.getExpensesByTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    
    // Verify trip belongs to user
    const isValid = await verifyTripOwnership(tripId, req.user.userId);
    if (!isValid) {
      return res.status(403).json({ message: 'Access denied to this trip.' });
    }
    
    const expenses = await Expense.find({ tripId }).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching expenses.' });
  }
};

// Add new expense
exports.addExpense = async (req, res) => {
  try {
    const { tripId, category, amount, date } = req.body;
    
    if (!tripId || !category || !amount) {
      return res.status(400).json({ message: 'Please provide tripId, category, and amount.' });
    }
    
    // Verify trip belongs to user
    const isValid = await verifyTripOwnership(tripId, req.user.userId);
    if (!isValid) {
      return res.status(403).json({ message: 'Access denied to this trip.' });
    }
    
    const expense = new Expense({
      tripId,
      category,
      amount: Number(amount),
      date: date || Date.now()
    });
    
    await expense.save();
    res.status(201).json(expense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding expense.' });
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, amount, date } = req.body;
    
    const expense = await Expense.findById(id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }
    
    // Verify trip ownership
    const isValid = await verifyTripOwnership(expense.tripId, req.user.userId);
    if (!isValid) {
      return res.status(403).json({ message: 'Access denied to update this expense.' });
    }
    
    if (category) expense.category = category;
    if (amount) expense.amount = Number(amount);
    if (date) expense.date = date;
    
    await expense.save();
    res.json(expense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating expense.' });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    
    const expense = await Expense.findById(id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }
    
    // Verify trip ownership
    const isValid = await verifyTripOwnership(expense.tripId, req.user.userId);
    if (!isValid) {
      return res.status(403).json({ message: 'Access denied to delete this expense.' });
    }
    
    await Expense.deleteOne({ _id: id });
    res.json({ message: 'Expense deleted successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting expense.' });
  }
};