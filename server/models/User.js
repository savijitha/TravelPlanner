const UserModel = {
  collectionName: 'users',
  
  schema: {
    uid: { type: 'string', required: true },
    email: { type: 'string', required: true },
    name: { type: 'string', required: true },
    profilePicture: { type: 'string', required: false },
    phoneNumber: { type: 'string', required: false },
    preferences: {
      type: 'object',
      required: true,
      properties: {
        currency: { type: 'string', default: 'USD' },
        measurementSystem: { type: 'string', enum: ['metric', 'imperial'], default: 'metric' },
        notifications: {
          type: 'object',
          properties: {
            email: { type: 'boolean', default: true },
            push: { type: 'boolean', default: true }
          }
        },
        language: { type: 'string', default: 'en' }
      }
    },
    savedTrips: { type: 'array', required: false, default: [] },
    createdAt: { type: 'timestamp', required: true },
    updatedAt: { type: 'timestamp', required: true },
    lastLogin: { type: 'timestamp', required: false }
  },

  validate: (data) => {
    if (!data.email || !data.name) return false;
    if (!data.email.includes('@')) return false;
    return true;
  },

  createDefault: (uid, email, name) => ({
    uid,
    email,
    name,
    preferences: {
      currency: 'USD',
      measurementSystem: 'metric',
      notifications: { email: true, push: true },
      language: 'en'
    },
    savedTrips: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
};

module.exports = UserModel;