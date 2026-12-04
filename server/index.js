
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const verificationRoutes = require('./routes/verificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const institutionRoutes = require('./routes/institutionRoutes');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const app = express();

console.log('ACTIVE SERVER FILE:', __filename);

// Middleware
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log('INCOMING REQUEST:', req.method, req.originalUrl);
  next();
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/verifications', verificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/institutions', institutionRoutes);
// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Serve the generated OpenAPI specification
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MedVerify API is running.',
  });
});

// Check that authentication routes are registered
const authPaths = authRoutes.stack
  .filter((layer) => layer.route)
  .map((layer) => ({
    path: layer.route.path,
    methods: layer.route.methods,
  }));

console.log('Registered authentication routes:', authPaths);

const hasRegisterRoute = authPaths.some(
  (route) =>
    route.path === '/register' &&
    route.methods.post === true
);

if (!hasRegisterRoute) {
  throw new Error('Registration route was not registered.');
}

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`MedVerify API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
