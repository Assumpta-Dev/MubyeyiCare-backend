import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../config/env';
import { schemas } from './openapi.schemas';

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'MubyeyiCare API',
      version: '1.0.0',
      description: [
        'Interactive API documentation for testing the MubyeyiCare backend endpoints.',
        'Recommended order: 1) Auth login or register, 2) click Authorize with Bearer accessToken, 3) test role-based routes.',
        'Role guide: Mothers manage profile, pregnancies, children, and personal health flows. Admin and NGO Partner use insight endpoints. Health Worker mainly appears in specialist chat and seeded support data.',
      ].join(' '),
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}/api/v1`,
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'System', description: 'Public service metadata. No login required. The health check lives at /health, outside /api/v1.' },
      { name: 'Auth', description: 'Public authentication flows. Use these first to get an access token for protected endpoints.' },
      { name: 'Mothers', description: 'Mother-only endpoints. Requires a logged-in user with role MOTHER.' },
      { name: 'Children', description: 'Mother-only child care endpoints. Requires a logged-in user with role MOTHER.' },
      { name: 'Health', description: 'Authenticated user health endpoints. Mostly intended for mothers after login.' },
      { name: 'Payments', description: 'Authenticated payment/subscription endpoints plus one public callback webhook.' },
      { name: 'Chat', description: 'Authenticated specialist chat endpoints. Typically started by a mother using a seeded health worker.' },
      { name: 'Insights', description: 'Restricted analytics endpoints. Only ADMIN and NGO_PARTNER can access these routes.' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas,
    },
  },
  apis: ['./src/app.ts', './src/routes/*.ts'],
};

export const openApiSpec = swaggerJsdoc(options);
