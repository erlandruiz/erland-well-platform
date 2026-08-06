import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula los servicios de creación
 * y consulta de invitaciones.
 *
 * Mocks the invitation creation
 * and inspection services.
 */
vi.mock(
  "../../src/modules/invitations/invitation.service.js",
  () => ({
    createInvitation: vi.fn(),
    inspectInvitation: vi.fn(),
  }),
);

/*
 * Simula el servicio de aceptación
 * para evitar una transacción real en MongoDB.
 *
 * Mocks the acceptance service
 * to avoid a real MongoDB transaction.
 */
vi.mock(
  "../../src/modules/invitations/invitationAcceptance.service.js",
  () => ({
    acceptInvitation: vi.fn(),
  }),
);

import app from "../../src/app.js";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  acceptInvitation,
} from "../../src/modules/invitations/invitationAcceptance.service.js";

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
 * Contraseña válida utilizada
 * durante las pruebas.
 *
 * Valid password used
 * during the tests.
 */
const VALID_PASSWORD =
  "SecurePassword#2026";

/*
 * Pruebas de integración del endpoint
 * público para aceptar invitaciones.
 *
 * Integration tests for the public
 * invitation acceptance endpoint.
 */
describe(
  "POST /api/invitations/accept integration",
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
     * de una aceptación válida.
     *
     * Checks the complete flow
     * for a valid acceptance.
     */
    it(
      "creates the invited account through the main application",
      async () => {
        const createdAt =
          new Date(
            "2026-07-24T12:00:01.000Z",
          );

        const updatedAt =
          new Date(
            "2026-07-24T12:00:01.000Z",
          );

        const expiresAt =
          new Date(
            "2026-07-27T12:00:00.000Z",
          );

        const acceptedAt =
          new Date(
            "2026-07-24T12:00:00.000Z",
          );

        const publicUser = {
          id:
            "507f1f77bcf86cd799439014",

          name:
            "Juan Pérez",

          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,

          companyId:
            "507f1f77bcf86cd799439012",

          isActive: true,

          createdAt,

          updatedAt,
        };

        const acceptedInvitation = {
          id:
            "507f1f77bcf86cd799439013",

          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,

          companyId:
            "507f1f77bcf86cd799439012",

          status:
            "accepted",

          expiresAt,

          acceptedAt,

          acceptedUserId:
            publicUser.id,
        };

        acceptInvitation.mockResolvedValue({
          user:
            publicUser,

          invitation:
            acceptedInvitation,
        });

        const response =
          await request(app)
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "  Juan Pérez  ",

              password:
                VALID_PASSWORD,
            });

        expect(
          response.statusCode,
        ).toBe(201);

        /*
         * validateBody debe normalizar
         * el token y el nombre.
         *
         * validateBody must normalize
         * the token and name.
         */
        expect(
          acceptInvitation,
        ).toHaveBeenCalledTimes(1);

        expect(
          acceptInvitation,
        ).toHaveBeenCalledWith({
          token:
            VALID_INVITATION_TOKEN,

          name:
            "Juan Pérez",

          password:
            VALID_PASSWORD,
        });

        expect(response.body).toEqual({
          status: "success",

          data: {
            user: {
              ...publicUser,

              createdAt:
                createdAt.toISOString(),

              updatedAt:
                updatedAt.toISOString(),
            },

            invitation: {
              ...acceptedInvitation,

              expiresAt:
                expiresAt.toISOString(),

              acceptedAt:
                acceptedAt.toISOString(),
            },
          },
        });
      },
    );

    /*
     * Comprueba que una contraseña débil
     * sea rechazada antes del servicio.
     *
     * Checks that a weak password
     * is rejected before the service.
     */
    it(
      "returns HTTP 422 for a weak password",
      async () => {
        const response =
          await request(app)
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",

              password:
                "weak-password",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          acceptInvitation,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el invitado no pueda
     * seleccionar role o companyId.
     *
     * Checks that the invitee cannot
     * select role or companyId.
     */
    it(
      "returns HTTP 422 for protected account fields",
      async () => {
        const response =
          await request(app)
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",

              password:
                VALID_PASSWORD,

              role:
                USER_ROLES.OWNER,

              companyId:
                "507f1f77bcf86cd799439099",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          acceptInvitation,
        ).not.toHaveBeenCalled();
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
        acceptInvitation.mockRejectedValue(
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
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",

              password:
                VALID_PASSWORD,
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

        expect(
          acceptInvitation,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que una invitación aceptada
     * no pueda utilizarse nuevamente.
     *
     * Checks that an accepted invitation
     * cannot be used again.
     */
    it(
      "returns HTTP 409 when the invitation was already accepted",
      async () => {
        acceptInvitation.mockRejectedValue(
          new AppError({
            message:
              "This invitation has already been accepted.",

            statusCode: 409,

            code:
              "INVITATION_ALREADY_ACCEPTED",
          }),
        );

        const response =
          await request(app)
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",

              password:
                VALID_PASSWORD,
            });

        expect(
          response.statusCode,
        ).toBe(409);

        expect(response.body).toEqual({
          status: "error",

          code:
            "INVITATION_ALREADY_ACCEPTED",

          message:
            "This invitation has already been accepted.",
        });
      },
    );
  },
);