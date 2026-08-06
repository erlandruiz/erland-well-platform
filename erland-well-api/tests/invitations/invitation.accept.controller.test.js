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

import {
  acceptInvitation,
} from "../../src/modules/invitations/invitationAcceptance.service.js";

import {
  acceptInvitationController,
} from "../../src/modules/invitations/invitation.controller.js";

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
 * Crea una solicitud válida
 * para aceptar una invitación.
 *
 * Creates a valid request
 * for accepting an invitation.
 */
function createMockRequest() {
  return {
    body: {
      token:
        VALID_INVITATION_TOKEN,

      name:
        "Juan Pérez",

      password:
        "SecurePassword#2026",
    },
  };
}

/*
 * Pruebas del controlador encargado
 * de aceptar invitaciones.
 *
 * Tests for the controller responsible
 * for accepting invitations.
 */
describe(
  "Accept invitation controller",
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
     * Comprueba que el controlador devuelva
     * el usuario y la invitación aceptada.
     *
     * Checks that the controller returns
     * the user and accepted invitation.
     */
    it(
      "creates the invited account and returns HTTP 201",
      async () => {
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

          createdAt:
            new Date(
              "2026-07-24T12:00:01.000Z",
            ),

          updatedAt:
            new Date(
              "2026-07-24T12:00:01.000Z",
            ),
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

          expiresAt:
            new Date(
              "2026-07-27T12:00:00.000Z",
            ),

          acceptedAt:
            new Date(
              "2026-07-24T12:00:00.000Z",
            ),

          acceptedUserId:
            publicUser.id,
        };

        acceptInvitation.mockResolvedValue({
          user:
            publicUser,

          invitation:
            acceptedInvitation,
        });

        const request =
          createMockRequest();

        const response =
          createMockResponse();

        const next = vi.fn();

        await acceptInvitationController(
          request,
          response,
          next,
        );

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
            "SecurePassword#2026",
        });

        expect(
          response.status,
        ).toHaveBeenCalledWith(201);

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status: "success",

          data: {
            user:
              publicUser,

            invitation:
              acceptedInvitation,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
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
      "forwards acceptance errors to next",
      async () => {
        const acceptanceError =
          new Error(
            "Invitation acceptance failed.",
          );

        acceptInvitation.mockRejectedValue(
          acceptanceError,
        );

        const request =
          createMockRequest();

        const response =
          createMockResponse();

        const next = vi.fn();

        await acceptInvitationController(
          request,
          response,
          next,
        );

        expect(
          acceptInvitation,
        ).toHaveBeenCalledWith({
          token:
            VALID_INVITATION_TOKEN,

          name:
            "Juan Pérez",

          password:
            "SecurePassword#2026",
        });

        expect(
          next,
        ).toHaveBeenCalledTimes(1);

        expect(
          next,
        ).toHaveBeenCalledWith(
          acceptanceError,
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