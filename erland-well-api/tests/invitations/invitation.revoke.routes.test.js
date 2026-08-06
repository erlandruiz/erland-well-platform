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
      listInvitationsController: vi.fn(),

    revokeInvitationController:
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response.status(200).json({
            status:
              "success",

            data: {
              invitationId:
                requestObject.body
                  .invitationId,

              auth:
                requestObject.auth,
            },
          }),
      ),
  }),
);

import {
  listInvitationsController,
  revokeInvitationController,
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
 * para probar la ruta /revoke.
 *
 * Creates an isolated Express application
 * for testing the /revoke route.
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
 * para revocar invitaciones.
 *
 * Tests for the protected route used
 * to revoke invitations.
 */
describe(
  "POST /api/invitations/revoke",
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
     * pueda revocar una invitación.
     *
     * Checks that an authenticated owner
     * can revoke an invitation.
     */
    it(
      "allows an owner to revoke an invitation",
      async () => {
        const companyId =
          createObjectIdString();

        const invitationId =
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
            .post(
              "/api/invitations/revoke",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              invitationId,
            });

        expect(
          response.statusCode,
        ).toBe(200);

        expect(
          revokeInvitationController,
        ).toHaveBeenCalledTimes(1);

        const controllerRequest =
          revokeInvitationController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.body,
        ).toEqual({
          invitationId,
        });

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
            invitationId,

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
     * Comprueba que validateBody elimine
     * los espacios exteriores del id.
     *
     * Checks that validateBody removes
     * surrounding whitespace from the id.
     */
    it(
      "trims the invitation id before calling the controller",
      async () => {
        const invitationId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/revoke",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              invitationId:
                `  ${invitationId}  `,
            });

        expect(
          response.statusCode,
        ).toBe(200);

        const controllerRequest =
          revokeInvitationController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.body
            .invitationId,
        ).toBe(invitationId);
      },
    );

    /*
     * Comprueba que un engineer autenticado
     * no pueda revocar invitaciones.
     *
     * Checks that an authenticated engineer
     * cannot revoke invitations.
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
            .post(
              "/api/invitations/revoke",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              invitationId:
                createObjectIdString(),
            });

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
          revokeInvitationController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una solicitud
     * sin Access Token sea rechazada.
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
            .post(
              "/api/invitations/revoke",
            )
            .send({
              invitationId:
                createObjectIdString(),
            });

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
          revokeInvitationController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un id inválido
     * sea rechazado por el esquema.
     *
     * Checks that an invalid id
     * is rejected by the schema.
     */
    it(
      "returns HTTP 422 for an invalid invitation id",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/revoke",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              invitationId:
                "invalid-id",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          response.body,
        ).toMatchObject({
          status:
            "error",

          code:
            "VALIDATION_ERROR",

          message:
            "The request body contains invalid data.",
        });

        expect(
          revokeInvitationController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el cliente no pueda
     * enviar companyId manualmente.
     *
     * Checks that the client cannot
     * manually submit companyId.
     */
    it(
      "rejects companyId supplied in the request body",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/revoke",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              invitationId:
                createObjectIdString(),

              companyId:
                createObjectIdString(),
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          response.body,
        ).toMatchObject({
          status:
            "error",

          code:
            "VALIDATION_ERROR",
        });

        expect(
          revokeInvitationController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);