import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula los servicios utilizados por
 * los otros controladores del mismo archivo.
 *
 * Mocks the services used by
 * the other controllers in the same file.
 */
vi.mock(
  "../../src/modules/invitations/invitation.service.js",
  () => ({
    createInvitation: vi.fn(),
    inspectInvitation: vi.fn(),
  }),
);

/*
 * Simula el servicio encargado
 * de aceptar invitaciones.
 *
 * Mocks the service responsible
 * for accepting invitations.
 */
vi.mock(
  "../../src/modules/invitations/invitationAcceptance.service.js",
  () => ({
    acceptInvitation: vi.fn(),
  }),
);

/*
 * Simula el servicio encargado
 * de revocar invitaciones.
 *
 * Mocks the service responsible
 * for revoking invitations.
 */
vi.mock(
  "../../src/modules/invitations/invitationRevocation.service.js",
  () => ({
    revokeInvitation: vi.fn(),
  }),
);

import {
  revokeInvitation,
} from "../../src/modules/invitations/invitationRevocation.service.js";

import {
  revokeInvitationController,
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
 * para revocar una invitación.
 *
 * Creates an authenticated request
 * for revoking an invitation.
 */
function createMockRequest() {
  return {
    body: {
      invitationId:
        "507f1f77bcf86cd799439013",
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
 * de revocar invitaciones.
 *
 * Tests for the controller responsible
 * for revoking invitations.
 */
describe(
  "Revoke invitation controller",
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
     * Comprueba que una invitación revocada
     * sea devuelta con HTTP 200.
     *
     * Checks that a revoked invitation
     * is returned with HTTP 200.
     */
    it(
      "revokes an invitation and returns HTTP 200",
      async () => {
        const request =
          createMockRequest();

        const revokedInvitation = {
          id:
            request.body.invitationId,

          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,

          companyId:
            request.auth.companyId,

          invitedBy:
            request.auth.userId,

          status:
            "revoked",

          expiresAt:
            new Date(
              "2026-07-31T12:00:00.000Z",
            ),

          acceptedAt: null,

          revokedAt:
            new Date(
              "2026-07-28T12:00:00.000Z",
            ),

          acceptedUserId: null,

          createdAt:
            new Date(
              "2026-07-27T12:00:00.000Z",
            ),

          updatedAt:
            new Date(
              "2026-07-28T12:00:00.000Z",
            ),
        };

        revokeInvitation.mockResolvedValue(
          revokedInvitation,
        );

        const response =
          createMockResponse();

        const next = vi.fn();

        await revokeInvitationController(
          request,
          response,
          next,
        );

        expect(
          revokeInvitation,
        ).toHaveBeenCalledTimes(1);

        expect(
          revokeInvitation,
        ).toHaveBeenCalledWith({
          invitationId:
            request.body.invitationId,

          companyId:
            request.auth.companyId,
        });

        expect(
          response.status,
        ).toHaveBeenCalledWith(200);

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status:
            "success",

          data: {
            invitation:
              revokedInvitation,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el controlador no utilice
     * un companyId enviado por el cliente.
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

        revokeInvitation.mockResolvedValue({
          id:
            request.body.invitationId,

          status:
            "revoked",
        });

        const response =
          createMockResponse();

        const next = vi.fn();

        await revokeInvitationController(
          request,
          response,
          next,
        );

        expect(
          revokeInvitation,
        ).toHaveBeenCalledWith({
          invitationId:
            request.body.invitationId,

          companyId:
            request.auth.companyId,
        });

        expect(
          revokeInvitation,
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
      "forwards revocation errors to next",
      async () => {
        const revocationError =
          new Error(
            "Invitation revocation failed.",
          );

        revokeInvitation.mockRejectedValue(
          revocationError,
        );

        const request =
          createMockRequest();

        const response =
          createMockResponse();

        const next = vi.fn();

        await revokeInvitationController(
          request,
          response,
          next,
        );

        expect(
          revokeInvitation,
        ).toHaveBeenCalledWith({
          invitationId:
            request.body.invitationId,

          companyId:
            request.auth.companyId,
        });

        expect(
          next,
        ).toHaveBeenCalledTimes(1);

        expect(
          next,
        ).toHaveBeenCalledWith(
          revocationError,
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