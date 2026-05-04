// routes/expenseRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getExpensesByTrip, addExpense, updateExpense, deleteExpense } = require('../controllers/expenseController');

router.use(auth); // All expense routes are protected

router.get('/:tripId', getExpensesByTrip);
router.post('/', addExpense);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;