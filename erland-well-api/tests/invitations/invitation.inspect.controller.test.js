import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula todas las funciones importadas
 * desde invitation.service.js.
 *
 * Mocks all functions imported
 * from invitation.service.js.
 */
vi.mock(
  "../../src/modules/invitations/invitation.service.js",
  () => ({
    createInvitation: vi.fn(),
    inspectInvitation: vi.fn(),
  }),
);

import {
  inspectInvitation,
} from "../../src/modules/invitations/invitation.service.js";

import {
  inspectInvitationController,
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
 * Crea una solicitud con un token
 * de invitación válido.
 *
 * Creates a request with a valid
 * invitation token.
 */
function createMockRequest() {
  return {
    body: {
      token:
        VALID_INVITATION_TOKEN,
    },
  };
}

/*
 * Pruebas del controlador encargado
 * de consultar una invitación.
 *
 * Tests for the controller responsible
 * for inspecting an invitation.
 */
describe(
  "Inspect invitation controller",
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
     * la información pública de la invitación.
     *
     * Checks that the controller returns
     * the public invitation information.
     */
    it(
      "returns the public invitation preview",
      async () => {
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

          expiresAt:
            new Date(
              "2026-07-27T12:00:00.000Z",
            ),
        };

        inspectInvitation
          .mockResolvedValue(
            publicInvitation,
          );

        const request =
          createMockRequest();

        const response =
          createMockResponse();

        const next = vi.fn();

        await inspectInvitationController(
          request,
          response,
          next,
        );

        expect(
          inspectInvitation,
        ).toHaveBeenCalledTimes(1);

        expect(
          inspectInvitation,
        ).toHaveBeenCalledWith({
          token:
            VALID_INVITATION_TOKEN,
        });

        expect(
          response.status,
        ).toHaveBeenCalledWith(200);

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status: "success",

          data: {
            invitation:
              publicInvitation,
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
      "forwards inspection errors to next",
      async () => {
        const inspectionError =
          new Error(
            "Invitation inspection failed.",
          );

        inspectInvitation
          .mockRejectedValue(
            inspectionError,
          );

        const request =
          createMockRequest();

        const response =
          createMockResponse();

        const next = vi.fn();

        await inspectInvitationController(
          request,
          response,
          next,
        );

        expect(
          inspectInvitation,
        ).toHaveBeenCalledWith({
          token:
            VALID_INVITATION_TOKEN,
        });

        expect(
          next,
        ).toHaveBeenCalledTimes(1);

        expect(
          next,
        ).toHaveBeenCalledWith(
          inspectionError,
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