
const {
  registerUser,
  loginUser,
} = require('../services/authService');

// Register a new user
const register = async (req, res) => {
  try {
    const result = await registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: result,
    });
  } catch (error) {
    const statusCode = error.statusCode || (error.code === 11000 ? 409 : 400);

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// Login an existing user
const login = async (req, res) => {
  try {
    const result = await loginUser(req.body);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: result,
    });
  } catch (error) {
    const statusCode = error.message === 'Your account is inactive.'
      ? 403
      : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  register,
  login,
};
