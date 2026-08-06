import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula los servicios de invitaciones
 * para evitar consultas reales a MongoDB Atlas.
 *
 * Mocks the invitation services
 * to avoid real MongoDB Atlas queries.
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
  inspectInvitation,
} from "../../src/modules/invitations/invitation.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Token válido de 43 caracteres
 * compatible con base64url.
 *
 * Valid 43-character token
 * compatible with base64url.
 */
const VALID_INVITATION_TOKEN =
  "A".repeat(43);

/*
 * Pruebas de integración del endpoint
 * público para consultar invitaciones.
 *
 * Integration tests for the public
 * invitation inspection endpoint.
 */
describe(
  "POST /api/invitations/inspect integration",
  () => {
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
     * Comprueba el flujo completo
     * de una invitación válida.
     *
     * Checks the complete flow
     * for a valid invitation.
     */
    it(
      "returns an invitation preview through the main application",
      async () => {
        const expiresAt =
          new Date(
            "2026-07-27T12:00:00.000Z",
          );

        const publicInvitation = {
          id:
            "507f1f77bcf86cd799439013",

          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,

          companyId:
            "507f1f77bcf86cd799439012",

          status:
            "pending",

          expiresAt,
        };

        inspectInvitation
          .mockResolvedValue(
            publicInvitation,
          );

        const response =
          await request(app)
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,
            });

        expect(
          response.statusCode,
        ).toBe(200);

        expect(
          inspectInvitation,
        ).toHaveBeenCalledTimes(1);

        expect(
          inspectInvitation,
        ).toHaveBeenCalledWith({
          token:
            VALID_INVITATION_TOKEN,
        });

        expect(response.body).toEqual({
          status: "success",

          data: {
            invitation: {
              ...publicInvitation,

              expiresAt:
                expiresAt.toISOString(),
            },
          },
        });
      },
    );

    /*
     * Comprueba que el esquema normalice
     * el token antes de enviarlo al servicio.
     *
     * Checks that the schema normalizes
     * the token before sending it to the service.
     */
    it(
      "trims the token before inspecting the invitation",
      async () => {
        inspectInvitation
          .mockResolvedValue({
            id:
              "507f1f77bcf86cd799439013",

            email:
              "viewer@example.com",

            role:
              USER_ROLES.VIEWER,

            companyId:
              "507f1f77bcf86cd799439012",

            status:
              "pending",

            expiresAt:
              new Date(
                "2026-07-27T12:00:00.000Z",
              ),
          });

        const response =
          await request(app)
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                `  ${VALID_INVITATION_TOKEN}  `,
            });

        expect(
          response.statusCode,
        ).toBe(200);

        expect(
          inspectInvitation,
        ).toHaveBeenCalledWith({
          token:
            VALID_INVITATION_TOKEN,
        });
      },
    );

    /*
     * Comprueba que un token mal formado
     * sea rechazado antes del servicio.
     *
     * Checks that a malformed token
     * is rejected before the service.
     */
    it(
      "returns HTTP 422 for an invalid token format",
      async () => {
        const response =
          await request(app)
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                "invalid-token",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          inspectInvitation,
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
      "returns HTTP 404 when the invitation does not exist",
      async () => {
        inspectInvitation
          .mockRejectedValue(
            new AppError({
              message:
                "Invitation is invalid or unavailable.",

              statusCode: 404,

              code:
                "INVITATION_NOT_FOUND",
            }),
          );

        const response =
          await request(app)
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,
            });

        expect(
          response.statusCode,
        ).toBe(404);

        expect(response.body).toEqual({
          status: "error",

          code:
            "INVITATION_NOT_FOUND",

          message:
            "Invitation is invalid or unavailable.",
        });

        expect(
          inspectInvitation,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que una invitación vencida
     * devuelva HTTP 410.
     *
     * Checks that an expired invitation
     * returns HTTP 410.
     */
    it(
      "returns HTTP 410 when the invitation has expired",
      async () => {
        inspectInvitation
          .mockRejectedValue(
            new AppError({
              message:
                "This invitation has expired.",

              statusCode: 410,

              code:
                "INVITATION_EXPIRED",
            }),
          );

        const response =
          await request(app)
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,
            });

        expect(
          response.statusCode,
        ).toBe(410);

        expect(response.body).toEqual({
          status: "error",

          code:
            "INVITATION_EXPIRED",

          message:
            "This invitation has expired.",
        });
      },
    );
  },
);