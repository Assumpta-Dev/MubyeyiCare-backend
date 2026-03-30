import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import swaggerUi from "swagger-ui-express";

import { env } from "./config/env";
import { openApiSpec } from "./docs/swagger";
import { requestLogger } from "./middlewares/request-logger.middleware";
import { globalLimiter } from "./middlewares/rate-limit.middleware";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import routes from "./routes";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());
app.use(requestLogger);
app.use(globalLimiter);

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [System]
 *     summary: Service health check
 *     description: Public endpoint. No authentication is required. Use this to confirm the backend is running before testing protected APIs.
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 service:
 *                   type: string
 *                   example: MubyeyiCare API
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "MubyeyiCare API",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api-docs.json", (_req, res) => {
  res.json(openApiSpec);
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    explorer: true,
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
  })
);

app.use("/api/v1", routes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
