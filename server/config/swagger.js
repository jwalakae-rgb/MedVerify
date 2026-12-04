const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
     failOnErrors: true,
     definition: {
    openapi: '3.0.0',
    info: {
      title: 'Doctor & Medical Student Verification API',
      version: '1.0.0',
      description:
        'API documentation for the Doctor and Medical Student Verification Module.',
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local development server',
      },
    ],
        components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: [path.resolve(__dirname, '../routes/*.js').replace(/\\/g, '/')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
