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
 * Simula el servicio de revocación
 * para evitar consultas reales a MongoDB.
 *
 * Mocks the revocation service
 * to avoid real MongoDB queries.
 */
vi.mock(
  "../../src/modules/invitations/invitationRevocation.service.js",
  () => ({
    revokeInvitation: vi.fn(),
  }),
);

import app from "../../src/app.js";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  createAccessToken,
} from "../../src/modules/auth/token.service.js";

import {
  revokeInvitation,
} from "../../src/modules/invitations/invitationRevocation.service.js";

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
 * Crea un Access Token para
 * un usuario autenticado.
 *
 * Creates an Access Token
 * for an authenticated user.
 */
function createTokenForRole({
  role,
  userId = createObjectIdString(),
  companyId = createObjectIdString(),
}) {
  return createAccessToken({
    userId,
    role,
    companyId,
  });
}

/*
 * Pruebas de integración del endpoint
 * protegido para revocar invitaciones.
 *
 * Integration tests for the protected
 * invitation revocation endpoint.
 */
describe(
  "POST /api/invitations/revoke integration",
  () => {
    /*
     * Limpia el historial y comportamiento
     * de los mocks antes de cada prueba.
     *
     * Clears mock history and behavior
     * before each test.
     */
    beforeEach(() => {
      vi.clearAllMocks();
    });

    /*
     * Comprueba el flujo completo
     * para un owner autenticado.
     *
     * Checks the complete flow
     * for an authenticated owner.
     */
    it(
      "revokes an invitation through the main application",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const invitationId =
          createObjectIdString();

        const expiresAt =
          new Date(
            "2026-07-31T12:00:00.000Z",
          );

        const revokedAt =
          new Date(
            "2026-07-28T12:00:00.000Z",
          );

        const createdAt =
          new Date(
            "2026-07-27T12:00:00.000Z",
          );

        const updatedAt =
          new Date(
            "2026-07-28T12:00:00.000Z",
          );

        const revokedInvitation = {
          id:
            invitationId,

          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,

          companyId,

          invitedBy:
            userId,

          status:
            "revoked",

          expiresAt,

          acceptedAt: null,

          revokedAt,

          acceptedUserId: null,

          createdAt,

          updatedAt,
        };

        revokeInvitation.mockResolvedValue(
          revokedInvitation,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,

            userId,

            companyId,
          });

        const response =
          await request(app)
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

        /*
         * validateBody debe normalizar
         * invitationId antes del servicio.
         *
         * validateBody must normalize
         * invitationId before the service.
         */
        expect(
          revokeInvitation,
        ).toHaveBeenCalledTimes(1);

        expect(
          revokeInvitation,
        ).toHaveBeenCalledWith({
          invitationId,

          companyId,
        });

        expect(response.body).toEqual({
          status:
            "success",

          data: {
            invitation: {
              ...revokedInvitation,

              expiresAt:
                expiresAt.toISOString(),

              revokedAt:
                revokedAt.toISOString(),

              createdAt:
                createdAt.toISOString(),

              updatedAt:
                updatedAt.toISOString(),
            },
          },
        });
      },
    );

    /*
     * Comprueba que un engineer
     * no pueda revocar invitaciones.
     *
     * Checks that an engineer
     * cannot revoke invitations.
     */
    it(
      "returns HTTP 403 for an engineer",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.ENGINEER,
          });

        const response =
          await request(app)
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
          revokeInvitation,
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
      "returns HTTP 401 without an access token",
      async () => {
        const response =
          await request(app)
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
          revokeInvitation,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un invitationId inválido
     * sea rechazado antes del servicio.
     *
     * Checks that an invalid invitationId
     * is rejected before the service.
     */
    it(
      "returns HTTP 422 for an invalid invitation id",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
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
          revokeInvitation,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una invitación inexistente
     * sea procesada por errorHandler.
     *
     * Checks that a missing invitation
     * is processed by errorHandler.
     */
    it(
      "returns HTTP 404 when the invitation is unavailable",
      async () => {
        revokeInvitation.mockRejectedValue(
          new AppError({
            message:
              "Invitation is invalid or unavailable.",

            statusCode: 404,

            code:
              "INVITATION_NOT_FOUND",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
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
        ).toBe(404);

        expect(response.body).toEqual({
          status:
            "error",

          code:
            "INVITATION_NOT_FOUND",

          message:
            "Invitation is invalid or unavailable.",
        });

        expect(
          revokeInvitation,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que una invitación revocada
     * no pueda revocarse nuevamente.
     *
     * Checks that a revoked invitation
     * cannot be revoked again.
     */
    it(
      "returns HTTP 409 when the invitation was already revoked",
      async () => {
        revokeInvitation.mockRejectedValue(
          new AppError({
            message:
              "This invitation has already been revoked.",

            statusCode: 409,

            code:
              "INVITATION_ALREADY_REVOKED",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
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
        ).toBe(409);

        expect(response.body).toEqual({
          status:
            "error",

          code:
            "INVITATION_ALREADY_REVOKED",

          message:
            "This invitation has already been revoked.",
        });
      },
    );

    /*
     * Comprueba que una invitación vencida
     * sea procesada por errorHandler.
     *
     * Checks that an expired invitation
     * is processed by errorHandler.
     */
    it(
      "returns HTTP 410 when the invitation has expired",
      async () => {
        revokeInvitation.mockRejectedValue(
          new AppError({
            message:
              "This invitation has expired.",

            statusCode: 410,

            code:
              "INVITATION_EXPIRED",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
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
        ).toBe(410);

        expect(response.body).toEqual({
          status:
            "error",

          code:
            "INVITATION_EXPIRED",

          message:
            "This invitation has expired.",
        });
      },
    );
  },
);