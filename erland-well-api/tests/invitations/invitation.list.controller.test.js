import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula los servicios utilizados por
 * los controladores de invitaciones.
 *
 * Mocks the services used by
 * the invitation controllers.
 */
vi.mock(
  "../../src/modules/invitations/invitation.service.js",
  () => ({
    createInvitation:
      vi.fn(),

    inspectInvitation:
      vi.fn(),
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
    acceptInvitation:
      vi.fn(),
  }),
);

/*
 * Simula el servicio encargado
 * de listar invitaciones.
 *
 * Mocks the service responsible
 * for listing invitations.
 */
vi.mock(
  "../../src/modules/invitations/invitationListing.service.js",
  () => ({
    listInvitations:
      vi.fn(),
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
    revokeInvitation:
      vi.fn(),
  }),
);

import {
  listInvitations,
} from "../../src/modules/invitations/invitationListing.service.js";

import {
  listInvitationsController,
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
    status:
      vi.fn(),

    json:
      vi.fn(),
  };

  response.status.mockReturnValue(
    response,
  );

  return response;
}

/*
 * Crea una solicitud autenticada
 * perteneciente a un owner.
 *
 * Creates an authenticated request
 * belonging to an owner.
 */
function createMockRequest() {
  return {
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
 * de listar invitaciones.
 *
 * Tests for the controller responsible
 * for listing invitations.
 */
describe(
  "List invitations controller",
  () => {
    /*
     * Limpia los mocks antes
     * de cada prueba.
     *
     * Clears the mocks before
     * each test.
     */
    beforeEach(() => {
      vi.clearAllMocks();
    });

    /*
     * Comprueba que las invitaciones
     * sean devueltas con HTTP 200.
     *
     * Checks that invitations
     * are returned with HTTP 200.
     */
    it(
      "lists invitations and returns HTTP 200",
      async () => {
        const request =
          createMockRequest();

        const invitations = [
          {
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
                "2026-07-31T12:00:00.000Z",
              ),

            acceptedAt:
              null,

            revokedAt:
              null,

            acceptedUserId:
              null,

            createdAt:
              new Date(
                "2026-07-28T12:00:00.000Z",
              ),

            updatedAt:
              new Date(
                "2026-07-28T12:00:00.000Z",
              ),
          },
        ];

        listInvitations.mockResolvedValue(
          invitations,
        );

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await listInvitationsController(
          request,
          response,
          next,
        );

        expect(
          listInvitations,
        ).toHaveBeenCalledTimes(1);

        expect(
          listInvitations,
        ).toHaveBeenCalledWith({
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
            invitations,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el controlador utilice
     * companyId desde la autenticación.
     *
     * Checks that the controller uses
     * companyId from authentication.
     */
    it(
      "uses companyId from authentication",
      async () => {
        const request =
          createMockRequest();

        request.body = {
          companyId:
            "507f1f77bcf86cd799439099",
        };

        listInvitations.mockResolvedValue(
          [],
        );

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await listInvitationsController(
          request,
          response,
          next,
        );

        expect(
          listInvitations,
        ).toHaveBeenCalledWith({
          companyId:
            request.auth.companyId,
        });

        expect(
          listInvitations,
        ).not.toHaveBeenCalledWith({
          companyId:
            request.body.companyId,
        });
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
      "forwards listing errors to next",
      async () => {
        const listingError =
          new Error(
            "Invitation listing failed.",
          );

        listInvitations.mockRejectedValue(
          listingError,
        );

        const request =
          createMockRequest();

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await listInvitationsController(
          request,
          response,
          next,
        );

        expect(
          listInvitations,
        ).toHaveBeenCalledWith({
          companyId:
            request.auth.companyId,
        });

        expect(
          next,
        ).toHaveBeenCalledTimes(1);

        expect(
          next,
        ).toHaveBeenCalledWith(
          listingError,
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