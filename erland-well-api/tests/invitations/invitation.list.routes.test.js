import express from "express";

import {
  Types,
} from "mongoose";

import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula todos los controladores importados
 * por invitation.routes.js.
 *
 * Mocks all controllers imported
 * by invitation.routes.js.
 */
vi.mock(
  "../../src/modules/invitations/invitation.controller.js",
  () => ({
    acceptInvitationController:
      vi.fn(),

    createInvitationController:
      vi.fn(),

    inspectInvitationController:
      vi.fn(),

    listInvitationsController:
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response.status(200).json({
            status:
              "success",

            data: {
              invitations: [],

              auth:
                requestObject.auth,
            },
          }),
      ),

    revokeInvitationController:
      vi.fn(),
  }),
);

import {
  listInvitationsController,
} from "../../src/modules/invitations/invitation.controller.js";

import invitationRouter from "../../src/modules/invitations/invitation.routes.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

import {
  createAccessToken,
} from "../../src/modules/auth/token.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Genera un ObjectId válido
 * convertido a texto.
 *
 * Generates a valid ObjectId
 * converted to text.
 */
function createObjectIdString() {
  return new Types.ObjectId()
    .toString();
}

/*
 * Crea una aplicación Express aislada
 * para probar el listado de invitaciones.
 *
 * Creates an isolated Express application
 * for testing the invitation list.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());

  app.use(
    "/api/invitations",
    invitationRouter,
  );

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
function createTokenForRole(
  role,
  companyId = createObjectIdString(),
) {
  return createAccessToken({
    userId:
      createObjectIdString(),

    role,

    companyId,
  });
}

/*
 * Pruebas de la ruta protegida utilizada
 * para listar invitaciones.
 *
 * Tests for the protected route used
 * to list invitations.
 */
describe(
  "GET /api/invitations",
  () => {
    /*
     * Limpia el historial de los mocks
     * antes de cada prueba.
     *
     * Clears mock history
     * before each test.
     */
    beforeEach(() => {
      vi.clearAllMocks();
    });

    /*
     * Comprueba que un owner autenticado
     * pueda consultar las invitaciones.
     *
     * Checks that an authenticated owner
     * can list invitations.
     */
    it(
      "allows an owner to list company invitations",
      async () => {
        const companyId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
            companyId,
          );

        const response =
          await request(
            createTestApp(),
          )
            .get(
              "/api/invitations",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(200);

        expect(
          listInvitationsController,
        ).toHaveBeenCalledTimes(1);

        const controllerRequest =
          listInvitationsController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.OWNER,
        );

        expect(
          controllerRequest.auth.companyId,
        ).toBe(companyId);

        expect(response.body).toEqual({
          status:
            "success",

          data: {
            invitations: [],

            auth: {
              userId:
                expect.any(String),

              role:
                USER_ROLES.OWNER,

              companyId,
            },
          },
        });
      },
    );

    /*
     * Comprueba que un engineer autenticado
     * no pueda consultar invitaciones.
     *
     * Checks that an authenticated engineer
     * cannot list invitations.
     */
    it(
      "returns HTTP 403 for an engineer",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.ENGINEER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .get(
              "/api/invitations",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(403);

        expect(response.body).toEqual({
          status:
            "error",

          code:
            "AUTHORIZATION_DENIED",

          message:
            "You do not have permission to access this resource.",
        });

        expect(
          listInvitationsController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un viewer autenticado
     * tampoco pueda consultar invitaciones.
     *
     * Checks that an authenticated viewer
     * also cannot list invitations.
     */
    it(
      "returns HTTP 403 for a viewer",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.VIEWER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .get(
              "/api/invitations",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(403);

        expect(response.body).toEqual({
          status:
            "error",

          code:
            "AUTHORIZATION_DENIED",

          message:
            "You do not have permission to access this resource.",
        });

        expect(
          listInvitationsController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una solicitud sin
     * Access Token sea rechazada.
     *
     * Checks that a request without
     * an Access Token is rejected.
     */
    it(
      "returns HTTP 401 when the access token is missing",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .get(
              "/api/invitations",
            );

        expect(
          response.statusCode,
        ).toBe(401);

        expect(response.body).toEqual({
          status:
            "error",

          code:
            "AUTHENTICATION_REQUIRED",

          message:
            "A valid access token is required.",
        });

        expect(
          listInvitationsController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);