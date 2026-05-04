// controllers/tripController.js
const Trip = require('../models/Trip');
const Expense = require('../models/Expense');

// Helper to get total expenses for a trip
const getTotalExpenses = async (tripId) => {
  const result = await Expense.aggregate([
    { $match: { tripId: tripId } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  return result.length > 0 ? result[0].total : 0;
};

// Get all trips for logged in user with budget info
exports.getTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    
    // Enhance each trip with total expenses and remaining budget
    const enhancedTrips = await Promise.all(trips.map(async (trip) => {
      const totalExpenses = await getTotalExpenses(trip._id);
      const remainingBudget = trip.budget - totalExpenses;
      const isOverBudgetWarning = totalExpenses > (trip.budget * 0.8);
      
      return {
        ...trip.toObject(),
        totalExpenses,
        remainingBudget: remainingBudget < 0 ? 0 : remainingBudget,
        isOverBudgetWarning,
        budgetUtilization: (totalExpenses / trip.budget) * 100
      };
    }));
    
    res.json(enhancedTrips);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching trips.' });
  }
};

// Get single trip with budget info
exports.getTripById = async (req, res) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    
    const totalExpenses = await getTotalExpenses(trip._id);
    const remainingBudget = trip.budget - totalExpenses;
    const isOverBudgetWarning = totalExpenses > (trip.budget * 0.8);
    
    res.json({
      ...trip.toObject(),
      totalExpenses,
      remainingBudget: remainingBudget < 0 ? 0 : remainingBudget,
      isOverBudgetWarning,
      budgetUtilization: (totalExpenses / trip.budget) * 100
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching trip.' });
  }
};

// Create new trip
exports.createTrip = async (req, res) => {
  try {
    const { destination, budget, days } = req.body;
    
    if (!destination || !budget || !days) {
      return res.status(400).json({ message: 'Please provide destination, budget, and days.' });
    }
    
    const trip = new Trip({
      userId: req.user.userId,
      destination,
      budget: Number(budget),
      days: Number(days)
    });
    
    await trip.save();
    res.status(201).json(trip);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating trip.' });
  }
};

// Delete trip and all associated expenses
exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    
    // Delete all expenses for this trip
    await Expense.deleteMany({ tripId: trip._id });
    // Delete the trip
    await Trip.deleteOne({ _id: trip._id });
    
    res.json({ message: 'Trip and all associated expenses deleted successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting trip.' });
  }
};