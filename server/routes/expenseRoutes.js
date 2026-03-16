const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const authenticateUser = require('../middleware/auth');

router.use(authenticateUser);

router.post('/:tripId', expenseController.addExpense);
router.get('/:tripId', expenseController.getTripExpenses);
router.delete('/:expenseId', expenseController.deleteExpense);
router.put('/:expenseId', expenseController.updateExpense); 

module.exports = router;