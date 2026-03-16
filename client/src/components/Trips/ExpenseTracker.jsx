import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiDollarSign, FiTag, FiCalendar, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ExpenseTracker = ({ tripId, budget: initialBudget, onBudgetUpdate }) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [budget, setBudget] = useState(initialBudget); // Local budget state
  const [formData, setFormData] = useState({
    amount: '',
    category: 'food',
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'cash'
  });

  // Fetch expenses when component mounts
  useEffect(() => {
    fetchExpenses();
  }, [tripId]);

  // Update local budget when prop changes
  useEffect(() => {
    setBudget(initialBudget);
  }, [initialBudget]);

  const fetchExpenses = async () => {
    try {
      const data = await api.get(`/expenses/${tripId}`);
      setExpenses(data.expenses || []);
      
      // Also fetch updated trip data to get latest budget
      const tripData = await api.get(`/trips/${tripId}`);
      if (tripData && tripData.trip) {
        setBudget(tripData.trip.budget);
        // Call the callback if provided
        if (onBudgetUpdate) {
          onBudgetUpdate(tripData.trip.budget);
        }
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense.id}`, formData);
        toast.success('Expense updated successfully');
      } else {
        const response = await api.post(`/expenses/${tripId}`, formData);
        toast.success('Expense added successfully');
        
        // Update budget with the response data
        if (response && response.budget) {
          setBudget(response.budget);
          if (onBudgetUpdate) {
            onBudgetUpdate(response.budget);
          }
        }
      }
      
      // Reset form and refresh data
      setShowForm(false);
      setEditingExpense(null);
      setFormData({
        amount: '',
        category: 'food',
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'cash'
      });
      
      // Fetch updated expenses and trip data
      await fetchExpenses();
      
    } catch (error) {
      toast.error(editingExpense ? 'Failed to update expense' : 'Failed to add expense');
      console.error('Expense error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      amount: expense.amount,
      category: expense.category,
      title: expense.title,
      description: expense.description || '',
      date: expense.date,
      paymentMethod: expense.paymentMethod || 'cash'
    });
    setShowForm(true);
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await api.delete(`/expenses/${expenseId}`);
        toast.success('Expense deleted successfully');
        
        // Fetch updated data
        await fetchExpenses();
        
      } catch (error) {
        toast.error('Failed to delete expense');
      }
    }
  };

  // Calculate percentages safely
  const spentPercentage = budget?.total > 0 ? ((budget.spent || 0) / budget.total) * 100 : 0;
  const remainingPercentage = budget?.total > 0 ? ((budget.total - (budget.spent || 0)) / budget.total) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Budget Overview */}
      <div className="bg-white rounded-3xl shadow-xl p-6">
        <h3 className="text-xl font-bold mb-4">Budget Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-sm text-gray-600">Total Budget</p>
            <p className="text-2xl font-bold text-green-600">
              {budget?.currency || 'INR'} {budget?.total?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-gray-600">Spent</p>
            <p className="text-2xl font-bold text-blue-600">
              {budget?.currency || 'INR'} {budget?.spent?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <p className="text-sm text-gray-600">Remaining</p>
            <p className="text-2xl font-bold text-purple-600">
              {budget?.currency || 'INR'} {budget?.remaining?.toLocaleString() || budget?.total || 0}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{spentPercentage.toFixed(1)}% spent</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${spentPercentage}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
            />
          </div>
        </div>

        {/* Category Breakdown */}
        {budget?.breakdown && (
          <div className="mt-6">
            <h4 className="font-semibold mb-3">Category Breakdown</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(budget.breakdown).map(([category, amount]) => (
                <div key={category} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-sm text-gray-600 capitalize">{category}</p>
                  <p className="font-semibold">{budget.currency} {amount?.toLocaleString() || 0}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Expense Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          setEditingExpense(null);
          setFormData({
            amount: '',
            category: 'food',
            title: '',
            description: '',
            date: new Date().toISOString().split('T')[0],
            paymentMethod: 'cash'
          });
          setShowForm(!showForm);
        }}
        className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
      >
        <FiPlus />
        {showForm ? 'Cancel' : 'Add Expense'}
      </motion.button>

      {/* Expense Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-3xl shadow-xl p-6"
          >
            <h3 className="text-xl font-bold mb-4">
              {editingExpense ? 'Edit Expense' : 'Add New Expense'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., Dinner at Restaurant"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Amount ({budget?.currency || 'INR'})
                  </label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="accommodation">Accommodation</option>
                    <option value="food">Food</option>
                    <option value="transportation">Transportation</option>
                    <option value="activities">Activities</option>
                    <option value="shopping">Shopping</option>
                    <option value="miscellaneous">Miscellaneous</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Payment Method
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="online">Online Payment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Add any additional details..."
                />
              </div>

              <div className="flex gap-3">
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                >
                  {loading ? 'Saving...' : (editingExpense ? 'Update Expense' : 'Add Expense')}
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expenses List */}
      <div className="bg-white rounded-3xl shadow-xl p-6">
        <h3 className="text-xl font-bold mb-4">Expense History</h3>
        {expenses.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">💰</div>
            <p className="text-gray-600">No expenses added yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense, index) => (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center text-xl">
                    {expense.category === 'food' ? '🍽️' : 
                     expense.category === 'accommodation' ? '🏨' :
                     expense.category === 'transportation' ? '🚗' :
                     expense.category === 'activities' ? '🎯' : '💰'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">{expense.title}</h4>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <FiTag className="text-primary-600" />
                        {expense.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiCalendar className="text-primary-600" />
                        {new Date(expense.date).toLocaleDateString()}
                      </span>
                    </div>
                    {expense.description && (
                      <p className="text-sm text-gray-500 mt-1">{expense.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-lg font-semibold text-green-600">
                      {budget?.currency || 'INR'} {expense.amount?.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {expense.paymentMethod}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(expense)}
                      className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="p-2 hover:bg-red-100 rounded-lg text-red-600 transition-colors"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseTracker;