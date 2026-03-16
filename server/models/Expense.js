const ExpenseModel = {
  collectionName: 'expenses',

  schema: {
    tripId: { type: 'string', required: true },
    userId: { type: 'string', required: true },
    amount: { type: 'number', required: true, min: 0 },
    currency: { type: 'string', default: 'USD' },
    category: { 
      type: 'string', 
      required: true,
      enum: ['accommodation', 'food', 'transportation', 'activities', 'shopping', 'other']
    },
    title: { type: 'string', required: true },
    description: { type: 'string' },
    date: { type: 'timestamp', required: true },
    location: {
      name: { type: 'string' },
      address: { type: 'string' }
    },
    paymentMethod: { type: 'string', enum: ['cash', 'card', 'online'] },
    createdAt: { type: 'timestamp', required: true },
    updatedAt: { type: 'timestamp', required: true }
  },

  validate: (data) => {
    if (!data.amount || data.amount <= 0) return false;
    if (!data.category) return false;
    if (!data.title) return false;
    return true;
  },

  createDefault: (tripId, userId, expenseData) => ({
    tripId,
    userId,
    amount: expenseData.amount,
    currency: expenseData.currency || 'USD',
    category: expenseData.category,
    title: expenseData.title,
    description: expenseData.description || '',
    date: expenseData.date || new Date().toISOString().split('T')[0],
    location: expenseData.location || null,
    paymentMethod: expenseData.paymentMethod || 'cash',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
};

module.exports = ExpenseModel;