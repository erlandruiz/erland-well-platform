import express from "express";
import { Types } from "mongoose";
import request from "supertest";

import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Simula el controlador para probar únicamente
 * la configuración y los middlewares del router.
 *
 * Mocks the controller to test only
 * the router configuration and middleware.
 */

vi.mock("../../src/modules/invitations/invitation.controller.js", () => ({
  acceptInvitationController: vi.fn(),

  createInvitationController: vi.fn((requestObject, response) =>
    response.status(201).json({
      status: "success",

      data: {
        body: requestObject.body,

        auth: requestObject.auth,
      },
    }),
  ),

  inspectInvitationController: vi.fn((requestObject, response) =>
    response.status(200).json({
      status: "success",

      data: {
        body: requestObject.body,
      },
    }),
  ),

  listInvitationsController: vi.fn(),
  revokeInvitationController: vi.fn(),
}));

import { createInvitationController, listInvitationsController } from "../../src/modules/invitations/invitation.controller.js";

import invitationRouter from "../../src/modules/invitations/invitation.routes.js";

import { errorHandler } from "../../src/middleware/error.middleware.js";

import { createAccessToken } from "../../src/modules/auth/token.service.js";

import { USER_ROLES } from "../../src/modules/users/user.constants.js";

/*
 * Genera un ObjectId válido
 * convertido a texto.
 *
 * Generates a valid ObjectId
 * converted to text.
 */
function createObjectIdString() {
  return new Types.ObjectId().toString();
}

/*
 * Crea una aplicación Express aislada
 * para probar el router de invitaciones.
 *
 * Creates an isolated Express application
 * for testing the invitation router.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());

  app.use("/api/invitations", invitationRouter);

  app.use(errorHandler);

  return app;
}

/*
 * Crea un Access Token para
 * un usuario autenticado.
 *
 * Creates an Access Token
 * for an authenticated user.
 */
function createTokenForRole(role) {
  return createAccessToken({
    userId: createObjectIdString(),

    role,

    companyId: createObjectIdString(),
  });
}

/*
 * Pruebas de la ruta utilizada
 * para crear invitaciones.
 *
 * Tests for the route used
 * to create invitations.
 */
describe("POST /api/invitations", () => {
  /*
   * Limpia los mocks antes
   * de cada prueba.
   *
   * Clears mocks before
   * each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba que un owner autenticado
   * pueda llegar al controlador.
   *
   * Checks that an authenticated owner
   * can reach the controller.
   */
  it("allows an owner to create an invitation", async () => {
    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .post("/api/invitations")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        email: "  Engineer@Example.COM  ",

        role: USER_ROLES.ENGINEER,
      });

    expect(response.statusCode).toBe(201);

    expect(createInvitationController).toHaveBeenCalledTimes(1);

    const controllerRequest = createInvitationController.mock.calls[0][0];

    /*
     * validateBody debe normalizar
     * el correo antes del controlador.
     *
     * validateBody must normalize
     * the email before the controller.
     */
    expect(controllerRequest.body).toEqual({
      email: "engineer@example.com",

      role: USER_ROLES.ENGINEER,
    });

    expect(controllerRequest.auth.role).toBe(USER_ROLES.OWNER);

    expect(controllerRequest.auth.userId).toBeTypeOf("string");

    expect(controllerRequest.auth.companyId).toBeTypeOf("string");
  });

  /*
   * Comprueba que un engineer autenticado
   * no pueda crear invitaciones.
   *
   * Checks that an authenticated engineer
   * cannot create invitations.
   */
  it("returns HTTP 403 for an engineer", async () => {
    const accessToken = createTokenForRole(USER_ROLES.ENGINEER);

    const response = await request(createTestApp())
      .post("/api/invitations")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        email: "viewer@example.com",

        role: USER_ROLES.VIEWER,
      });

    expect(response.statusCode).toBe(403);

    expect(response.body).toEqual({
      status: "error",

      code: "AUTHORIZATION_DENIED",

      message: "You do not have permission to access this resource.",
    });

    expect(createInvitationController).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que una solicitud
   * sin Access Token sea rechazada.
   *
   * Checks that a request without
   * an Access Token is rejected.
   */
  it("returns HTTP 401 when the access token is missing", async () => {
    const response = await request(createTestApp())
      .post("/api/invitations")
      .send({
        email: "engineer@example.com",

        role: USER_ROLES.ENGINEER,
      });

    expect(response.statusCode).toBe(401);

    expect(response.body).toEqual({
      status: "error",

      code: "AUTHENTICATION_REQUIRED",

      message: "A valid access token is required.",
    });

    expect(createInvitationController).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el rol owner
   * no pueda asignarse por invitación.
   *
   * Checks that the owner role
   * cannot be assigned by invitation.
   */
  it("rejects an invitation with the owner role", async () => {
    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .post("/api/invitations")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        email: "owner@example.com",

        role: USER_ROLES.OWNER,
      });

    expect(response.statusCode).toBe(422);

    expect(createInvitationController).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el cliente no pueda
   * enviar companyId manualmente.
   *
   * Checks that the client cannot
   * manually submit companyId.
   */
  it("rejects companyId supplied in the request body", async () => {
    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .post("/api/invitations")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        email: "engineer@example.com",

        role: USER_ROLES.ENGINEER,

        companyId: createObjectIdString(),
      });

    expect(response.statusCode).toBe(422);

    expect(createInvitationController).not.toHaveBeenCalled();
  });
});
