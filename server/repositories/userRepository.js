
const User = require('../models/user');

// Find a user by email
const findUserByEmail = async (email, includePassword = false) => {
  let query = User.findOne({ email });

  if (includePassword) {
    query = query.select('+password');
  }

  return query;
};

// Find a user by ID
const findUserById = async (userId) => {
  return User.findById(userId);
};

// Create a new user
const createUser = async (userData) => {
  return User.create(userData);
};

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
};
