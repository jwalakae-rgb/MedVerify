
const userRepository = require('../repositories/userRepository');
const jwt = require('jsonwebtoken');

// Generate authentication token
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

// Register a new user
const registerUser = async ({ fullName, email, password }) => {
  if (!fullName || !email || !password) {
    throw new Error('Full name, email and password are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();

 const existingUser = await userRepository.findUserByEmail(normalizedEmail);

if (existingUser) {
  const error = new Error('An account with this email already exists.');
  error.statusCode = 409;
  throw error;
}

  const user = await userRepository.createUser({
    fullName: fullName.trim(),
    email: normalizedEmail,
    password,
  });

  const token = generateToken(user);

  return {
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

// Login an existing user
const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();

  const user = await userRepository.findUserByEmail(
    normalizedEmail,
    true
  );

  if (!user || !(await user.comparePassword(password))) {
    throw new Error('Invalid email or password.');
  }

  if (!user.isActive) {
    throw new Error('Your account is inactive.');
  }

  const token = generateToken(user);

  return {
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
};
