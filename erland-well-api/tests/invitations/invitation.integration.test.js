import { Types } from "mongoose";
import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el servicio para evitar consultas
 * reales a MongoDB Atlas.
 *
 * Mocks the service to avoid real queries
 * to MongoDB Atlas.
 */
vi.mock(
  "../../src/modules/invitations/invitation.service.js",
  () => ({
    createInvitation: vi.fn(),
    inspectInvitation: vi.fn(),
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
  createInvitation,
  inspectInvitation,
} from "../../src/modules/invitations/invitation.service.js";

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
 * Pruebas de integración de la creación
 * de invitaciones.
 *
 * Integration tests for invitation
 * creation.
 */
describe(
  "POST /api/invitations integration",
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
     * Comprueba el flujo completo
     * para un owner autenticado.
     *
     * Checks the complete flow
     * for an authenticated owner.
     */
    it(
      "creates an invitation through the main application",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const invitationId =
          createObjectIdString();

        const expiresAt =
          new Date(
            "2026-07-27T12:00:00.000Z",
          );

        const publicInvitation = {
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
            "pending",

          expiresAt,

          acceptedAt: null,
          revokedAt: null,
          acceptedUserId: null,

          createdAt:
            new Date(
              "2026-07-24T12:00:00.000Z",
            ),

          updatedAt:
            new Date(
              "2026-07-24T12:00:00.000Z",
            ),
        };

        const invitationToken =
          "test-invitation-token";

        createInvitation.mockResolvedValue({
          invitation:
            publicInvitation,

          token:
            invitationToken,
        });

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
              "/api/invitations",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              email:
                "  Engineer@Example.COM  ",

              role:
                USER_ROLES.ENGINEER,
            });

        expect(
          response.statusCode,
        ).toBe(201);

        /*
         * El correo debe llegar normalizado
         * desde validateBody.
         *
         * The email must arrive normalized
         * from validateBody.
         */
        expect(
          createInvitation,
        ).toHaveBeenCalledTimes(1);

        expect(
          createInvitation,
        ).toHaveBeenCalledWith({
          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,

          companyId,

          invitedBy:
            userId,
        });

        expect(response.body).toEqual({
          status: "success",

          data: {
            invitation: {
              ...publicInvitation,

              expiresAt:
                expiresAt.toISOString(),

              createdAt:
                publicInvitation
                  .createdAt
                  .toISOString(),

              updatedAt:
                publicInvitation
                  .updatedAt
                  .toISOString(),
            },

            invitationToken,
          },
        });
      },
    );

    /*
     * Comprueba que un engineer
     * no pueda crear invitaciones.
     *
     * Checks that an engineer
     * cannot create invitations.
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
              "/api/invitations",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              email:
                "viewer@example.com",

              role:
                USER_ROLES.VIEWER,
            });

        expect(
          response.statusCode,
        ).toBe(403);

        expect(response.body).toEqual({
          status: "error",

          code:
            "AUTHORIZATION_DENIED",

          message:
            "You do not have permission to access this resource.",
        });

        expect(
          createInvitation,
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
              "/api/invitations",
            )
            .send({
              email:
                "engineer@example.com",

              role:
                USER_ROLES.ENGINEER,
            });

        expect(
          response.statusCode,
        ).toBe(401);

        expect(response.body).toEqual({
          status: "error",

          code:
            "AUTHENTICATION_REQUIRED",

          message:
            "A valid access token is required.",
        });

        expect(
          createInvitation,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los errores del servicio
     * sean procesados por errorHandler.
     *
     * Checks that service errors
     * are processed by errorHandler.
     */
    it(
      "returns an invitation conflict from the service",
      async () => {
        createInvitation.mockRejectedValue(
          new AppError({
            message:
              "A pending invitation already exists for this email.",

            statusCode: 409,

            code:
              "INVITATION_ALREADY_PENDING",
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
              "/api/invitations",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              email:
                "engineer@example.com",

              role:
                USER_ROLES.ENGINEER,
            });

        expect(
          response.statusCode,
        ).toBe(409);

        expect(response.body).toEqual({
          status: "error",

          code:
            "INVITATION_ALREADY_PENDING",

          message:
            "A pending invitation already exists for this email.",
        });

        expect(
          createInvitation,
        ).toHaveBeenCalledTimes(1);
      },
    );
  },
);