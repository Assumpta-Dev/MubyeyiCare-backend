// src/routes/auth.routes.ts
import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { registerSchema, loginSchema, otpSchema } from '../validators/auth.validator';

const router = Router();
const ctrl = new AuthController();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     description: Public endpoint. Use this if you want to create a new account instead of using the seeded admin or health worker users. In the current demo build, OTP is mocked and not sent by SMS.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Registration successful
 */
router.post('/register', validate(registerSchema), ctrl.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in with phone and password
 *     description: Public endpoint. Start here when testing protected APIs. Copy the access token from the response and use the Authorize button in Swagger. Login only works after the account is marked verified.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', validate(loginSchema), ctrl.login);

/**
 * @openapi
 * /auth/verify-otp:
 *   post:
 *     tags: [Auth]
 *     summary: Verify the login or registration OTP
 *     description: "Public endpoint. Demo note: OTP is currently mocked in code, so use 1234 for testing. No real SMS is sent yet."
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyOtpRequest'
 *     responses:
 *       200:
 *         description: Phone verified successfully
 */
router.post('/verify-otp', validate(otpSchema), ctrl.verifyOtp);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh the access token
 *     description: Public endpoint. Use the refresh token returned during login to get a new access token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TokenRequest'
 *     responses:
 *       200:
 *         description: Token refreshed
 */
router.post('/refresh', ctrl.refreshToken);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Log out the current session
 *     description: Public endpoint. Use the refresh token from login if you want to invalidate the current session.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TokenRequest'
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post('/logout', ctrl.logout);

export default router;
