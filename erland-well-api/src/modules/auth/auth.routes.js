import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.middleware.js";

import { validateBody } from "../../middleware/validate.middleware.js";

import {
  loginController,
  logoutController,
  meController,
  refreshController,
} from "./auth.controller.js";

import { loginSchema } from "./auth.schemas.js";

/*
 * Router del módulo de autenticación.
 *
 * Authentication module router.
 */
const authRouter = Router();

/*
 * Inicia sesión utilizando correo
 * electrónico y contraseña.
 *
 * Signs in using an email address
 * and password.
 */
authRouter.post(
  "/login",
  validateBody(loginSchema),
  loginController,
);

/*
 * Renueva el Access Token utilizando
 * la cookie httpOnly del Refresh Token.
 *
 * Refreshes the Access Token using
 * the Refresh Token httpOnly cookie.
 */
authRouter.post(
  "/refresh",
  refreshController,
);

/*
 * Cierra la sesión actual, revoca la sesión
 * persistente y elimina la cookie.
 *
 * Signs out the current user, revokes the
 * persistent session, and removes the cookie.
 */
authRouter.post(
  "/logout",
  logoutController,
);

/*
 * Devuelve la información pública
 * del usuario autenticado actual.
 *
 * Returns the public information
 * of the current authenticated user.
 */
authRouter.get(
  "/me",
  authenticate,
  meController,
);

export default authRouter;


// Con este cambio:

/*
 * El registro público de usuarios
 * no está disponible.
 *
 * Public user registration
 * is not available.
 *
 * POST /api/auth/register
 * responde con HTTP 404.
 *
 * POST /api/auth/register
 * returns HTTP 404.
 */

// POST /api/auth/login    → continúa disponible
// POST /api/auth/refresh  → continúa disponible
// POST /api/auth/logout   → continúa disponible
// GET  /api/auth/me       → continúa protegido