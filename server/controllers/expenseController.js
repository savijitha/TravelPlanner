const { db } = require('../config/firebase');
const { ExpenseModel } = require('../models');

// Add expense
exports.addExpense = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { amount, category, title, description, date, paymentMethod } = req.body;
    const userId = req.user.uid;

    // Validate using model
    if (!ExpenseModel.validate({ amount, category, title })) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense data'
      });
    }

    // Verify trip ownership
    const tripRef = db.collection('trips').doc(tripId);
    const tripDoc = await tripRef.get();

    if (!tripDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    if (tripDoc.data().userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Create expense using model helper
    const expenseData = ExpenseModel.createDefault(tripId, userId, {
      amount: parseFloat(amount),
      category,
      title,
      description,
      date: date || new Date().toISOString().split('T')[0],
      paymentMethod
    });

    // Save to Firebase
    const expenseRef = await db.collection('expenses').add(expenseData);

    // Update trip budget
    const tripData = tripDoc.data();
    const newSpent = (tripData.budget.spent || 0) + parseFloat(amount);
    const newRemaining = tripData.budget.total - newSpent;

    // Update category breakdown
    const breakdown = { ...tripData.budget.breakdown };
    if (breakdown[category]) {
      breakdown[category] += parseFloat(amount);
    } else {
      breakdown[category] = parseFloat(amount);
    }

    await tripRef.update({
      'budget.spent': newSpent,
      'budget.remaining': newRemaining,
      'budget.breakdown': breakdown,
      updatedAt: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      expenseId: expenseRef.id,
      expense: { id: expenseRef.id, ...expenseData },
      budget: {
        spent: newSpent,
        remaining: newRemaining,
        breakdown
      }
    });
  } catch (error) {
    console.error('Add Expense Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add expense',
      error: error.message
    });
  }
};

// Get trip expenses
exports.getTripExpenses = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.uid;

    // Verify trip ownership
    const tripDoc = await db.collection('trips').doc(tripId).get();
    if (!tripDoc.exists || tripDoc.data().userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    const expensesSnapshot = await db.collection('expenses')
      .where('tripId', '==', tripId)
      .orderBy('date', 'desc')
      .get();

    const expenses = [];
    let total = 0;
    
    expensesSnapshot.forEach(doc => {
      const expense = { id: doc.id, ...doc.data() };
      expenses.push(expense);
      total += expense.amount;
    });

    // Group by category
    const byCategory = expenses.reduce((acc, expense) => {
      if (!acc[expense.category]) {
        acc[expense.category] = 0;
      }
      acc[expense.category] += expense.amount;
      return acc;
    }, {});

    res.json({
      success: true,
      expenses,
      summary: {
        total,
        byCategory,
        count: expenses.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expenses',
      error: error.message
    });
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const userId = req.user.uid;
    const updates = req.body;

    const expenseRef = db.collection('expenses').doc(expenseId);
    const expenseDoc = await expenseRef.get();

    if (!expenseDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    const expenseData = expenseDoc.data();
    
    // Verify ownership
    if (expenseData.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // If amount changed, update trip budget
    if (updates.amount && updates.amount !== expenseData.amount) {
      const tripRef = db.collection('trips').doc(expenseData.tripId);
      const tripDoc = await tripRef.get();
      
      if (tripDoc.exists) {
        const tripData = tripDoc.data();
        const amountDiff = updates.amount - expenseData.amount;
        const newSpent = (tripData.budget.spent || 0) + amountDiff;
        const newRemaining = tripData.budget.total - newSpent;

        await tripRef.update({
          'budget.spent': newSpent,
          'budget.remaining': newRemaining,
          updatedAt: new Date().toISOString()
        });
      }
    }

    await expenseRef.update({
      ...updates,
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Expense updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update expense',
      error: error.message
    });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const userId = req.user.uid;

    const expenseRef = db.collection('expenses').doc(expenseId);
    const expenseDoc = await expenseRef.get();

    if (!expenseDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    const expenseData = expenseDoc.data();
    
    // Verify ownership
    if (expenseData.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Update trip budget
    const tripRef = db.collection('trips').doc(expenseData.tripId);
    const tripDoc = await tripRef.get();
    
    if (tripDoc.exists) {
      const tripData = tripDoc.data();
      const newSpent = Math.max(0, (tripData.budget.spent || 0) - expenseData.amount);
      const newRemaining = tripData.budget.total - newSpent;

      // Update category breakdown
      const breakdown = { ...tripData.budget.breakdown };
      if (breakdown[expenseData.category]) {
        breakdown[expenseData.category] = Math.max(0, breakdown[expenseData.category] - expenseData.amount);
      }

      await tripRef.update({
        'budget.spent': newSpent,
        'budget.remaining': newRemaining,
        'budget.breakdown': breakdown,
        updatedAt: new Date().toISOString()
      });
    }

    await expenseRef.delete();

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete expense',
      error: error.message
    });
  }
};