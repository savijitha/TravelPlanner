export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' }
];

export const INTEREST_OPTIONS = [
  'nature', 'beach', 'mountains', 'food', 'history', 'museums',
  'shopping', 'adventure', 'culture', 'nightlife', 'photography',
  'wildlife', 'trekking', 'skiing', 'yoga', 'spiritual', 'architecture',
  'art', 'music', 'festivals', 'local experiences', 'road trips',
  'camping', 'hiking', 'swimming', 'snorkeling', 'diving'
];

export const PACE_OPTIONS = [
  { value: 'relaxed', label: '😌 Relaxed - Take it easy' },
  { value: 'moderate', label: '🚶 Moderate - Balanced pace' },
  { value: 'intensive', label: '🏃 Intensive - Packed schedule' }
];

export const TRIP_STATUS = {
  PLANNING: 'planning',
  CONFIRMED: 'confirmed',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const EXPENSE_CATEGORIES = [
  'accommodation',
  'food',
  'transportation',
  'activities',
  'shopping',
  'entertainment',
  'health',
  'insurance',
  'visa',
  'tips',
  'miscellaneous'
];

export const PAYMENT_METHODS = [
  'cash',
  'credit_card',
  'debit_card',
  'paypal',
  'bank_transfer',
  'other'
];

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    PROFILE: '/auth/profile',
    UPDATE_PROFILE: '/auth/profile'
  },
  TRIPS: {
    BASE: '/trips',
    CREATE: '/trips',
    GET_ALL: '/trips',
    GET_ONE: (id) => `/trips/${id}`,
    UPDATE: (id) => `/trips/${id}`,
    DELETE: (id) => `/trips/${id}`
  },
  EXPENSES: {
    BASE: (tripId) => `/expenses/${tripId}`,
    ADD: (tripId) => `/expenses/${tripId}`,
    GET_ALL: (tripId) => `/expenses/${tripId}`,
    UPDATE: (expenseId) => `/expenses/${expenseId}`,
    DELETE: (expenseId) => `/expenses/${expenseId}`
  },
  AI: {
    CHAT: '/ai/chat',
    GAMES: '/ai/games',
    WEATHER: '/ai/weather',
    OPTIMIZE: (tripId) => `/ai/optimize/${tripId}`
  }
};

export const COLORS = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a'
  },
  secondary: {
    50: '#fdf2f8',
    100: '#fce7f3',
    200: '#fbcfe8',
    300: '#f9a8d4',
    400: '#f472b6',
    500: '#ec4899',
    600: '#db2777',
    700: '#be185d',
    800: '#9d174d',
    900: '#831843'
  }
};

export const ANIMATION_VARIANTS = {
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  },
  slideUp: {
    hidden: { y: 50, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  },
  slideDown: {
    hidden: { y: -50, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  },
  slideLeft: {
    hidden: { x: 50, opacity: 0 },
    visible: { x: 0, opacity: 1 }
  },
  slideRight: {
    hidden: { x: -50, opacity: 0 },
    visible: { x: 0, opacity: 1 }
  },
  scale: {
    hidden: { scale: 0, opacity: 0 },
    visible: { scale: 1, opacity: 1 }
  },
  rotate: {
    hidden: { rotate: -180, opacity: 0 },
    visible: { rotate: 0, opacity: 1 }
  }
};