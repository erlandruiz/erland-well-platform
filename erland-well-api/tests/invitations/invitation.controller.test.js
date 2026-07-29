import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el servicio utilizado
 * por invitation.controller.js.
 *
 * Mocks the service used
 * by invitation.controller.js.
 */
vi.mock(
  "../../src/modules/invitations/invitation.service.js",
  () => ({
    createInvitation: vi.fn(),
    inspectInvitation: vi.fn(),
  }),
);

import {
  createInvitation,
  inspectInvitation,
} from "../../src/modules/invitations/invitation.service.js";

import {
  createInvitationController,
} from "../../src/modules/invitations/invitation.controller.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Crea una respuesta Express simulada.
 *
 * Creates a mocked Express response.
 */
function createMockResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  };

  response.status.mockReturnValue(
    response,
  );

  return response;
}

/*
 * Crea una solicitud autenticada
 * con datos válidos de invitación.
 *
 * Creates an authenticated request
 * with valid invitation data.
 */
function createMockRequest() {
  return {
    body: {
      email:
        "engineer@example.com",

      role:
        USER_ROLES.ENGINEER,
    },

    auth: {
      userId:
        "507f1f77bcf86cd799439011",

      role:
        USER_ROLES.OWNER,

      companyId:
        "507f1f77bcf86cd799439012",
    },
  };
}

/*
 * Pruebas del controlador encargado
 * de crear invitaciones.
 *
 * Tests for the controller responsible
 * for creating invitations.
 */
describe(
  "Create invitation controller",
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
     * Comprueba que el controlador utilice
     * el cuerpo y la identidad autenticada.
     *
     * Checks that the controller uses
     * the request body and authenticated identity.
     */
    it(
      "creates an invitation using authenticated company data",
      async () => {
        const request =
          createMockRequest();

        const publicInvitation = {
          id:
            "507f1f77bcf86cd799439013",

          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,

          companyId:
            request.auth.companyId,

          invitedBy:
            request.auth.userId,

          status:
            "pending",

          expiresAt:
            new Date(
              "2026-07-27T12:00:00.000Z",
            ),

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

        const response =
          createMockResponse();

        const next = vi.fn();

        await createInvitationController(
          request,
          response,
          next,
        );

        /*
         * email y role proceden del body.
         * companyId e invitedBy proceden de auth.
         *
         * email and role come from the body.
         * companyId and invitedBy come from auth.
         */
        expect(
          createInvitation,
        ).toHaveBeenCalledTimes(1);

        expect(
          createInvitation,
        ).toHaveBeenCalledWith({
          email:
            request.body.email,

          role:
            request.body.role,

          companyId:
            request.auth.companyId,

          invitedBy:
            request.auth.userId,
        });

        expect(
          response.status,
        ).toHaveBeenCalledWith(201);

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status: "success",

          data: {
            invitation:
              publicInvitation,

            invitationToken,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el controlador no utilice
     * companyId enviado por el cliente.
     *
     * Checks that the controller does not use
     * a companyId submitted by the client.
     */
    it(
      "uses companyId from authentication instead of the request body",
      async () => {
        const request =
          createMockRequest();

        request.body.companyId =
          "507f1f77bcf86cd799439099";

        createInvitation.mockResolvedValue({
          invitation: {
            id:
              "507f1f77bcf86cd799439013",
          },

          token:
            "test-invitation-token",
        });

        const response =
          createMockResponse();

        const next = vi.fn();

        await createInvitationController(
          request,
          response,
          next,
        );

        expect(
          createInvitation,
        ).toHaveBeenCalledWith({
          email:
            request.body.email,

          role:
            request.body.role,

          companyId:
            request.auth.companyId,

          invitedBy:
            request.auth.userId,
        });

        expect(
          createInvitation,
        ).not.toHaveBeenCalledWith(
          expect.objectContaining({
            companyId:
              request.body.companyId,
          }),
        );
      },
    );

    /*
     * Comprueba que los errores del servicio
     * sean enviados al middleware global.
     *
     * Checks that service errors
     * are forwarded to the global middleware.
     */
    it(
      "forwards invitation service errors to next",
      async () => {
        const invitationError =
          new Error(
            "Invitation creation failed.",
          );

        createInvitation.mockRejectedValue(
          invitationError,
        );

        const request =
          createMockRequest();

        const response =
          createMockResponse();

        const next = vi.fn();

        await createInvitationController(
          request,
          response,
          next,
        );

        expect(
          next,
        ).toHaveBeenCalledTimes(1);

        expect(
          next,
        ).toHaveBeenCalledWith(
          invitationError,
        );

        expect(
          response.status,
        ).not.toHaveBeenCalled();

        expect(
          response.json,
        ).not.toHaveBeenCalled();
      },
    );
  },
);