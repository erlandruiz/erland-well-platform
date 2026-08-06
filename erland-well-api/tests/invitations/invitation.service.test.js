import {
  Types,
} from "mongoose";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula la generación del token para obtener
 * resultados deterministas en las pruebas.
 *
 * Mocks token generation to obtain
 * deterministic results in tests.
 */
vi.mock(
  "../../src/modules/invitations/invitationToken.service.js",
  () => ({
    createInvitationTokenPair:
      vi.fn(),
      createInvitationTokenDigest: vi.fn(),
  }),
);

import User from "../../src/modules/users/user.model.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

import Invitation from "../../src/modules/invitations/invitation.model.js";

import {
  INVITATION_STATUSES,
} from "../../src/modules/invitations/invitation.constants.js";

import {
  createInvitation,
} from "../../src/modules/invitations/invitation.service.js";

import {
  createInvitationTokenDigest,
  createInvitationTokenPair,
} from "../../src/modules/invitations/invitationToken.service.js";

/*
 * Token y digest utilizados
 * durante las pruebas.
 *
 * Token and digest used
 * during the tests.
 */
const TEST_TOKEN =
  "test-invitation-token";

const TEST_TOKEN_DIGEST =
  "a".repeat(64);

/*
 * Simula una consulta de Mongoose
 * que finaliza con exec().
 *
 * Mocks a Mongoose query
 * that ends with exec().
 */
function mockFindOne({
  model,
  resolvedValue,
}) {
  const exec = vi
    .fn()
    .mockResolvedValue(
      resolvedValue,
    );

  const findOneSpy = vi
    .spyOn(
      model,
      "findOne",
    )
    .mockReturnValue({
      exec,
    });

  return {
    exec,
    findOneSpy,
  };
}

/*
 * Crea los datos válidos utilizados
 * por createInvitation().
 *
 * Creates the valid data used
 * by createInvitation().
 */
function createValidInput(
  overrides = {},
) {
  return {
    email:
      "engineer@example.com",

    role:
      USER_ROLES.ENGINEER,

    companyId:
      new Types.ObjectId()
        .toString(),

    invitedBy:
      new Types.ObjectId()
        .toString(),

    now:
      new Date(
        "2026-07-24T12:00:00.000Z",
      ),

    ...overrides,
  };
}

/*
 * Crea el documento simulado
 * devuelto por Invitation.create().
 *
 * Creates the mocked document
 * returned by Invitation.create().
 */
function createStoredInvitation({
  email,
  role,
  companyId,
  invitedBy,
  expiresAt,
}) {
  return {
    _id:
      new Types.ObjectId(),

    email,

    role,

    companyId:
      new Types.ObjectId(
        companyId,
      ),

    invitedBy:
      new Types.ObjectId(
        invitedBy,
      ),

    status:
      INVITATION_STATUSES.PENDING,

    expiresAt,

    acceptedAt: null,
    revokedAt: null,
    acceptedUserId: null,

    createdAt:
      new Date(
        "2026-07-24T12:00:01.000Z",
      ),

    updatedAt:
      new Date(
        "2026-07-24T12:00:01.000Z",
      ),
  };
}

/*
 * Pruebas del servicio encargado
 * de crear invitaciones.
 *
 * Tests for the service responsible
 * for creating invitations.
 */
describe(
  "Create invitation service",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();

      createInvitationTokenPair
        .mockReturnValue({
          token:
            TEST_TOKEN,

          tokenDigest:
            TEST_TOKEN_DIGEST,
        });
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    /*
     * Comprueba la creación completa
     * de una nueva invitación.
     *
     * Checks the complete creation
     * of a new invitation.
     */
    it(
      "creates a pending invitation securely",
      async () => {
        const input =
          createValidInput({
            email:
              "  Engineer@Example.COM  ",
          });

        const expectedExpiresAt =
          new Date(
            "2026-07-27T12:00:00.000Z",
          );

        const normalizedEmail =
          "engineer@example.com";

        const storedInvitation =
          createStoredInvitation({
            email:
              normalizedEmail,

            role:
              input.role,

            companyId:
              input.companyId,

            invitedBy:
              input.invitedBy,

            expiresAt:
              expectedExpiresAt,
          });

        const userQuery =
          mockFindOne({
            model: User,
            resolvedValue: null,
          });

        const invitationQuery =
          mockFindOne({
            model: Invitation,
            resolvedValue: null,
          });

        const createSpy = vi
          .spyOn(
            Invitation,
            "create",
          )
          .mockResolvedValue(
            storedInvitation,
          );

        const result =
          await createInvitation(
            input,
          );

        expect(
          userQuery.findOneSpy,
        ).toHaveBeenCalledWith({
          email:
            normalizedEmail,

          companyId:
            input.companyId,

          isDeleted: false,
        });

        expect(
          invitationQuery.findOneSpy,
        ).toHaveBeenCalledWith({
          email:
            normalizedEmail,

          companyId:
            input.companyId,

          status:
            INVITATION_STATUSES.PENDING,
        });

        expect(
          createInvitationTokenPair,
        ).toHaveBeenCalledTimes(1);

        expect(
          createSpy,
        ).toHaveBeenCalledWith({
          email:
            normalizedEmail,

          role:
            input.role,

          companyId:
            input.companyId,

          invitedBy:
            input.invitedBy,

          tokenDigest:
            TEST_TOKEN_DIGEST,

          status:
            INVITATION_STATUSES.PENDING,

          expiresAt:
            expectedExpiresAt,
        });

        expect(result).toEqual({
          invitation: {
            id:
              storedInvitation
                ._id
                .toString(),

            email:
              normalizedEmail,

            role:
              USER_ROLES.ENGINEER,

            companyId:
              input.companyId,

            invitedBy:
              input.invitedBy,

            status:
              INVITATION_STATUSES.PENDING,

            expiresAt:
              expectedExpiresAt,

            acceptedAt: null,
            revokedAt: null,
            acceptedUserId: null,

            createdAt:
              storedInvitation.createdAt,

            updatedAt:
              storedInvitation.updatedAt,
          },

          token:
            TEST_TOKEN,
        });

        expect(
          result.invitation
            .tokenDigest,
        ).toBeUndefined();
      },
    );

    /*
     * Comprueba que el owner deba
     * pertenecer a una empresa.
     *
     * Checks that the owner must
     * belong to a company.
     */
    it(
      "requires a valid company membership",
      async () => {
        const userFindOneSpy =
          vi.spyOn(
            User,
            "findOne",
          );

        await expect(
          createInvitation(
            createValidInput({
              companyId: null,
            }),
          ),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 403,

          code:
            "COMPANY_MEMBERSHIP_REQUIRED",

          message:
            "A company membership is required to create invitations.",
        });

        expect(
          userFindOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que invitedBy
     * sea un ObjectId válido.
     *
     * Checks that invitedBy
     * is a valid ObjectId.
     */
    it(
      "requires a valid authenticated user",
      async () => {
        const userFindOneSpy =
          vi.spyOn(
            User,
            "findOne",
          );

        await expect(
          createInvitation(
            createValidInput({
              invitedBy:
                "invalid-user-id",
            }),
          ),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 401,

          code:
            "AUTHENTICATION_REQUIRED",

          message:
            "A valid authenticated user is required.",
        });

        expect(
          userFindOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el servicio
     * rechace un correo vacío.
     *
     * Checks that the service
     * rejects an empty email.
     */
    it(
      "rejects an invalid invitation email",
      async () => {
        await expect(
          createInvitation(
            createValidInput({
              email: "   ",
            }),
          ),
        ).rejects.toMatchObject({
          statusCode: 400,

          code:
            "INVALID_INVITATION_EMAIL",

          message:
            "A valid invitation email is required.",
        });
      },
    );

    /*
     * Comprueba que owner no pueda
     * asignarse mediante invitación.
     *
     * Checks that owner cannot
     * be assigned through an invitation.
     */
    it(
      "rejects a forbidden invitation role",
      async () => {
        await expect(
          createInvitation(
            createValidInput({
              role:
                USER_ROLES.OWNER,
            }),
          ),
        ).rejects.toMatchObject({
          statusCode: 400,

          code:
            "INVALID_INVITATION_ROLE",

          message:
            "The selected invitation role is not allowed.",
        });
      },
    );

    /*
     * Comprueba que no se pueda invitar
     * a un usuario que ya pertenece a la empresa.
     *
     * Checks that a user who already belongs
     * to the company cannot be invited.
     */
    it(
      "rejects a user who already belongs to the company",
      async () => {
        const input =
          createValidInput();

        mockFindOne({
          model: User,

          resolvedValue: {
            _id:
              new Types.ObjectId(),
          },
        });

        const invitationFindOneSpy =
          vi.spyOn(
            Invitation,
            "findOne",
          );

        await expect(
          createInvitation(input),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "COMPANY_USER_ALREADY_EXISTS",

          message:
            "A user with this email already belongs to the company.",
        });

        expect(
          invitationFindOneSpy,
        ).not.toHaveBeenCalled();

        expect(
          createInvitationTokenPair,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que no se cree otra invitación
     * cuando ya existe una pendiente vigente.
     *
     * Checks that another invitation is not created
     * when an active pending invitation exists.
     */
    it(
      "rejects an existing active pending invitation",
      async () => {
        const input =
          createValidInput();

        mockFindOne({
          model: User,
          resolvedValue: null,
        });

        mockFindOne({
          model: Invitation,

          resolvedValue: {
            expiresAt:
              new Date(
                "2026-07-25T12:00:00.000Z",
              ),
          },
        });

        const createSpy = vi.spyOn(
          Invitation,
          "create",
        );

        await expect(
          createInvitation(input),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "INVITATION_ALREADY_PENDING",

          message:
            "A pending invitation already exists for this email.",
        });

        expect(
          createSpy,
        ).not.toHaveBeenCalled();

        expect(
          createInvitationTokenPair,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una invitación vencida
     * sea marcada como expired.
     *
     * Checks that an expired invitation
     * is marked as expired.
     */
    it(
      "expires an old pending invitation before creating a new one",
      async () => {
        const input =
          createValidInput();

        const expiredInvitation = {
          expiresAt:
            new Date(
              "2026-07-23T12:00:00.000Z",
            ),

          status:
            INVITATION_STATUSES.PENDING,

          save:
            vi.fn()
              .mockResolvedValue(
                undefined,
              ),
        };

        mockFindOne({
          model: User,
          resolvedValue: null,
        });

        mockFindOne({
          model: Invitation,

          resolvedValue:
            expiredInvitation,
        });

        const expectedExpiresAt =
          new Date(
            "2026-07-27T12:00:00.000Z",
          );

        const storedInvitation =
          createStoredInvitation({
            email:
              input.email,

            role:
              input.role,

            companyId:
              input.companyId,

            invitedBy:
              input.invitedBy,

            expiresAt:
              expectedExpiresAt,
          });

        const createSpy = vi
          .spyOn(
            Invitation,
            "create",
          )
          .mockResolvedValue(
            storedInvitation,
          );

        const result =
          await createInvitation(
            input,
          );

        expect(
          expiredInvitation.status,
        ).toBe(
          INVITATION_STATUSES.EXPIRED,
        );

        expect(
          expiredInvitation.save,
        ).toHaveBeenCalledTimes(1);

        expect(
          createSpy,
        ).toHaveBeenCalledTimes(1);

        expect(result.token).toBe(
          TEST_TOKEN,
        );
      },
    );

    /*
     * Comprueba la protección contra solicitudes
     * concurrentes que produzcan un error 11000.
     *
     * Checks protection against concurrent requests
     * that produce an error 11000.
     */
    it(
      "converts a duplicate key error into an invitation conflict",
      async () => {
        const input =
          createValidInput();

        mockFindOne({
          model: User,
          resolvedValue: null,
        });

        mockFindOne({
          model: Invitation,
          resolvedValue: null,
        });

        vi.spyOn(
          Invitation,
          "create",
        ).mockRejectedValue({
          code: 11000,
        });

        await expect(
          createInvitation(input),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 409,

          code:
            "INVITATION_ALREADY_PENDING",

          message:
            "A pending invitation already exists for this email.",
        });
      },
    );
  },
);