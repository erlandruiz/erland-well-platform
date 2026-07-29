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
 * Simula el servicio de listado
 * para evitar consultas reales a MongoDB.
 *
 * Mocks the listing service
 * to avoid real MongoDB queries.
 */
vi.mock(
  "../../src/modules/invitations/invitationListing.service.js",
  () => ({
    listInvitations:
      vi.fn(),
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
  listInvitations,
} from "../../src/modules/invitations/invitationListing.service.js";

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
 * protegido para listar invitaciones.
 *
 * Integration tests for the protected
 * invitation listing endpoint.
 */
describe(
  "GET /api/invitations integration",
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
      "lists company invitations through the main application",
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

        const createdAt =
          new Date(
            "2026-07-28T12:00:00.000Z",
          );

        const updatedAt =
          new Date(
            "2026-07-28T12:00:00.000Z",
          );

        const invitations = [
          {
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

            acceptedAt:
              null,

            revokedAt:
              null,

            acceptedUserId:
              null,

            createdAt,

            updatedAt,
          },
        ];

        listInvitations.mockResolvedValue(
          invitations,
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
          listInvitations,
        ).toHaveBeenCalledTimes(1);

        expect(
          listInvitations,
        ).toHaveBeenCalledWith({
          companyId,
        });

        expect(response.body).toEqual({
          status:
            "success",

          data: {
            invitations: [
              {
                ...invitations[0],

                expiresAt:
                  expiresAt.toISOString(),

                createdAt:
                  createdAt.toISOString(),

                updatedAt:
                  updatedAt.toISOString(),
              },
            ],
          },
        });
      },
    );

    /*
     * Comprueba que una empresa sin
     * invitaciones reciba un arreglo vacío.
     *
     * Checks that a company without
     * invitations receives an empty array.
     */
    it(
      "returns an empty invitation list",
      async () => {
        const companyId =
          createObjectIdString();

        listInvitations.mockResolvedValue(
          [],
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,

            companyId,
          });

        const response =
          await request(app)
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

        expect(response.body).toEqual({
          status:
            "success",

          data: {
            invitations: [],
          },
        });

        expect(
          listInvitations,
        ).toHaveBeenCalledWith({
          companyId,
        });
      },
    );

    /*
     * Comprueba que un engineer
     * no pueda consultar invitaciones.
     *
     * Checks that an engineer
     * cannot list invitations.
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
          listInvitations,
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
          listInvitations,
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
      "returns HTTP 403 when company membership is unavailable",
      async () => {
        listInvitations.mockRejectedValue(
          new AppError({
            message:
              "A company membership is required to list invitations.",

            statusCode:
              403,

            code:
              "COMPANY_MEMBERSHIP_REQUIRED",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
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
            "COMPANY_MEMBERSHIP_REQUIRED",

          message:
            "A company membership is required to list invitations.",
        });

        expect(
          listInvitations,
        ).toHaveBeenCalledTimes(1);
      },
    );
  },
);