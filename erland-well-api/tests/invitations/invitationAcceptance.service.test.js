import mongoose, {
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
 * Simula el servicio de contraseñas.
 *
 * Mocks the password service.
 */
vi.mock(
  "../../src/modules/auth/password.service.js",
  () => ({
    hashPassword: vi.fn(),
  }),
);

/*
 * Simula la creación del digest
 * del token de invitación.
 *
 * Mocks invitation token
 * digest creation.
 */
vi.mock(
  "../../src/modules/invitations/invitationToken.service.js",
  () => ({
    createInvitationTokenDigest:
      vi.fn(),
  }),
);

import {
  hashPassword,
} from "../../src/modules/auth/password.service.js";

import User from "../../src/modules/users/user.model.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

import {
  acceptInvitation,
} from "../../src/modules/invitations/invitationAcceptance.service.js";

import {
  INVITATION_STATUSES,
} from "../../src/modules/invitations/invitation.constants.js";

import Invitation from "../../src/modules/invitations/invitation.model.js";

import {
  createInvitationTokenDigest,
} from "../../src/modules/invitations/invitationToken.service.js";

/*
 * Valores fijos utilizados
 * durante las pruebas.
 *
 * Fixed values used
 * during the tests.
 */
const VALID_INVITATION_TOKEN =
  "A".repeat(43);

const VALID_PASSWORD =
  "SecurePassword#2026";

const TEST_PASSWORD_HASH =
  "$2b$12$test-password-hash";

const TEST_TOKEN_DIGEST =
  "a".repeat(64);

const CURRENT_DATE =
  new Date(
    "2026-07-24T12:00:00.000Z",
  );

/*
 * Crea una sesión simulada
 * de MongoDB.
 *
 * Creates a mocked
 * MongoDB session.
 */
function mockMongoSession() {
  const session = {
    withTransaction:
      vi.fn(
        async (callback) =>
          callback(),
      ),

    endSession:
      vi.fn()
        .mockResolvedValue(
          undefined,
        ),
  };

  const startSessionSpy =
    vi.spyOn(
      mongoose,
      "startSession",
    )
      .mockResolvedValue(
        session,
      );

  return {
    session,
    startSessionSpy,
  };
}

/*
 * Simula una consulta de Mongoose
 * con session() y exec().
 *
 * Mocks a Mongoose query
 * with session() and exec().
 */
function mockFindOneWithSession({
  model,
  resolvedValue,
}) {
  const exec = vi
    .fn()
    .mockResolvedValue(
      resolvedValue,
    );

  const sessionMethod = vi
    .fn()
    .mockReturnValue({
      exec,
    });

  const findOneSpy = vi
    .spyOn(
      model,
      "findOne",
    )
    .mockReturnValue({
      session:
        sessionMethod,
    });

  return {
    exec,
    findOneSpy,
    sessionMethod,
  };
}

/*
 * Crea una invitación pendiente
 * y vigente.
 *
 * Creates a pending
 * and active invitation.
 */
function createStoredInvitation(
  overrides = {},
) {
  return {
    _id:
      new Types.ObjectId(),

    email:
      "engineer@example.com",

    role:
      USER_ROLES.ENGINEER,

    companyId:
      new Types.ObjectId(),

    status:
      INVITATION_STATUSES.PENDING,

    expiresAt:
      new Date(
        "2026-07-27T12:00:00.000Z",
      ),

    acceptedAt: null,
    acceptedUserId: null,

    save:
      vi.fn()
        .mockResolvedValue(
          undefined,
        ),

    ...overrides,
  };
}

/*
 * Crea el usuario devuelto
 * por User.create().
 *
 * Creates the user returned
 * by User.create().
 */
function createStoredUser({
  invitation,
  name = "Juan Pérez",
}) {
  return {
    _id:
      new Types.ObjectId(),

    name,

    email:
      invitation.email,

    role:
      invitation.role,

    companyId:
      invitation.companyId,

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
}

/*
 * Pruebas del servicio encargado
 * de aceptar invitaciones.
 *
 * Tests for the service responsible
 * for accepting invitations.
 */
describe(
  "Accept invitation service",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();

      createInvitationTokenDigest
        .mockReturnValue(
          TEST_TOKEN_DIGEST,
        );

      hashPassword
        .mockResolvedValue(
          TEST_PASSWORD_HASH,
        );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    /*
     * Comprueba la aceptación completa
     * de una invitación.
     *
     * Checks the complete acceptance
     * of an invitation.
     */
    it(
      "creates the invited user and accepts the invitation",
      async () => {
        const {
          session,
          startSessionSpy,
        } =
          mockMongoSession();

        const invitation =
          createStoredInvitation();

        const user =
          createStoredUser({
            invitation,
          });

        const invitationQuery =
          mockFindOneWithSession({
            model:
              Invitation,

            resolvedValue:
              invitation,
          });

        const userQuery =
          mockFindOneWithSession({
            model:
              User,

            resolvedValue:
              null,
          });

        const userCreateSpy = vi
          .spyOn(
            User,
            "create",
          )
          .mockResolvedValue([
            user,
          ]);

        const result =
          await acceptInvitation({
            token:
              `  ${VALID_INVITATION_TOKEN}  `,

            name:
              "  Juan Pérez  ",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          });

        expect(
          createInvitationTokenDigest,
        ).toHaveBeenCalledWith(
          VALID_INVITATION_TOKEN,
        );

        expect(
          hashPassword,
        ).toHaveBeenCalledWith(
          VALID_PASSWORD,
        );

        expect(
          startSessionSpy,
        ).toHaveBeenCalledTimes(1);

        expect(
          invitationQuery.findOneSpy,
        ).toHaveBeenCalledWith({
          tokenDigest:
            TEST_TOKEN_DIGEST,
        });

        expect(
          invitationQuery.sessionMethod,
        ).toHaveBeenCalledWith(
          session,
        );

        expect(
          userQuery.findOneSpy,
        ).toHaveBeenCalledWith({
          email:
            invitation.email,

          companyId:
            invitation.companyId,

          isDeleted: false,
        });

        expect(
          userCreateSpy,
        ).toHaveBeenCalledWith(
          [
            {
              name:
                "Juan Pérez",

              email:
                invitation.email,

              passwordHash:
                TEST_PASSWORD_HASH,

              role:
                invitation.role,

              companyId:
                invitation.companyId,

              isActive: true,
            },
          ],
          {
            session,
          },
        );

        expect(
          invitation.status,
        ).toBe(
          INVITATION_STATUSES.ACCEPTED,
        );

        expect(
          invitation.acceptedAt,
        ).toEqual(
          CURRENT_DATE,
        );

        expect(
          invitation.acceptedUserId,
        ).toEqual(
          user._id,
        );

        expect(
          invitation.save,
        ).toHaveBeenCalledWith({
          session,
        });

        expect(result).toEqual({
          user: {
            id:
              user._id.toString(),

            name:
              user.name,

            email:
              user.email,

            role:
              user.role,

            companyId:
              user.companyId.toString(),

            isActive: true,

            createdAt:
              user.createdAt,

            updatedAt:
              user.updatedAt,
          },

          invitation: {
            id:
              invitation._id.toString(),

            email:
              invitation.email,

            role:
              invitation.role,

            companyId:
              invitation.companyId.toString(),

            status:
              INVITATION_STATUSES.ACCEPTED,

            expiresAt:
              invitation.expiresAt,

            acceptedAt:
              CURRENT_DATE,

            acceptedUserId:
              user._id.toString(),
          },
        });

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que un token inválido
     * sea rechazado antes de generar el hash.
     *
     * Checks that an invalid token
     * is rejected before hashing.
     */
    it(
      "rejects an invalid token before opening a session",
      async () => {
        const startSessionSpy =
          vi.spyOn(
            mongoose,
            "startSession",
          );

        await expect(
          acceptInvitation({
            token:
              "invalid-token",

            name:
              "Juan Pérez",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 400,

          code:
            "INVALID_INVITATION_TOKEN",

          message:
            "A valid invitation token is required.",
        });

        expect(
          createInvitationTokenDigest,
        ).not.toHaveBeenCalled();

        expect(
          hashPassword,
        ).not.toHaveBeenCalled();

        expect(
          startSessionSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los datos inválidos
     * de la cuenta sean rechazados.
     *
     * Checks that invalid account
     * data is rejected.
     */
    it(
      "rejects invalid account information",
      async () => {
        const startSessionSpy =
          vi.spyOn(
            mongoose,
            "startSession",
          );

        await expect(
          acceptInvitation({
            token:
              VALID_INVITATION_TOKEN,

            name:
              "J",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 400,

          code:
            "INVALID_INVITATION_ACCEPTANCE_DATA",

          message:
            "Valid account information is required.",
        });

        expect(
          createInvitationTokenDigest,
        ).not.toHaveBeenCalled();

        expect(
          hashPassword,
        ).not.toHaveBeenCalled();

        expect(
          startSessionSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un token desconocido
     * sea rechazado.
     *
     * Checks that an unknown token
     * is rejected.
     */
    it(
      "rejects an invitation that does not exist",
      async () => {
        const {
          session,
        } =
          mockMongoSession();

        mockFindOneWithSession({
          model:
            Invitation,

          resolvedValue:
            null,
        });

        await expect(
          acceptInvitation({
            token:
              VALID_INVITATION_TOKEN,

            name:
              "Juan Pérez",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 404,

          code:
            "INVITATION_NOT_FOUND",

          message:
            "Invitation is invalid or unavailable.",
        });

        expect(
          session.endSession,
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
      "rejects an already accepted invitation",
      async () => {
        const {
          session,
        } =
          mockMongoSession();

        mockFindOneWithSession({
          model:
            Invitation,

          resolvedValue:
            createStoredInvitation({
              status:
                INVITATION_STATUSES.ACCEPTED,
            }),
        });

        await expect(
          acceptInvitation({
            token:
              VALID_INVITATION_TOKEN,

            name:
              "Juan Pérez",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "INVITATION_ALREADY_ACCEPTED",

          message:
            "This invitation has already been accepted.",
        });

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que una invitación revocada
     * no pueda aceptarse.
     *
     * Checks that a revoked invitation
     * cannot be accepted.
     */
    it(
      "rejects a revoked invitation",
      async () => {
        const {
          session,
        } =
          mockMongoSession();

        mockFindOneWithSession({
          model:
            Invitation,

          resolvedValue:
            createStoredInvitation({
              status:
                INVITATION_STATUSES.REVOKED,
            }),
        });

        await expect(
          acceptInvitation({
            token:
              VALID_INVITATION_TOKEN,

            name:
              "Juan Pérez",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 410,

          code:
            "INVITATION_REVOKED",

          message:
            "This invitation has been revoked.",
        });

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que una invitación pendiente
     * vencida sea actualizada antes del error.
     *
     * Checks that an expired pending invitation
     * is updated before returning the error.
     */
    it(
      "marks an expired pending invitation as expired",
      async () => {
        const {
          session,
        } =
          mockMongoSession();

        const invitation =
          createStoredInvitation({
            expiresAt:
              new Date(
                "2026-07-23T12:00:00.000Z",
              ),
          });

        mockFindOneWithSession({
          model:
            Invitation,

          resolvedValue:
            invitation,
        });

        const userFindOneSpy =
          vi.spyOn(
            User,
            "findOne",
          );

        await expect(
          acceptInvitation({
            token:
              VALID_INVITATION_TOKEN,

            name:
              "Juan Pérez",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 410,

          code:
            "INVITATION_EXPIRED",

          message:
            "This invitation has expired.",
        });

        expect(
          invitation.status,
        ).toBe(
          INVITATION_STATUSES.EXPIRED,
        );

        expect(
          invitation.save,
        ).toHaveBeenCalledWith({
          session,
        });

        expect(
          userFindOneSpy,
        ).not.toHaveBeenCalled();

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que no se cree una cuenta
     * duplicada dentro de la empresa.
     *
     * Checks that a duplicate account
     * is not created within the company.
     */
    it(
      "rejects a user who already belongs to the company",
      async () => {
        const {
          session,
        } =
          mockMongoSession();

        const invitation =
          createStoredInvitation();

        mockFindOneWithSession({
          model:
            Invitation,

          resolvedValue:
            invitation,
        });

        mockFindOneWithSession({
          model:
            User,

          resolvedValue: {
            _id:
              new Types.ObjectId(),
          },
        });

        const userCreateSpy =
          vi.spyOn(
            User,
            "create",
          );

        await expect(
          acceptInvitation({
            token:
              VALID_INVITATION_TOKEN,

            name:
              "Juan Pérez",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "COMPANY_USER_ALREADY_EXISTS",

          message:
            "A user with this email already belongs to the company.",
        });

        expect(
          userCreateSpy,
        ).not.toHaveBeenCalled();

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba la protección contra
     * creaciones concurrentes duplicadas.
     *
     * Checks protection against
     * concurrent duplicate creations.
     */
    it(
      "converts duplicate key errors into an invited user conflict",
      async () => {
        const {
          session,
        } =
          mockMongoSession();

        const invitation =
          createStoredInvitation();

        mockFindOneWithSession({
          model:
            Invitation,

          resolvedValue:
            invitation,
        });

        mockFindOneWithSession({
          model:
            User,

          resolvedValue:
            null,
        });

        vi.spyOn(
          User,
          "create",
        ).mockRejectedValue({
          code: 11000,
        });

        await expect(
          acceptInvitation({
            token:
              VALID_INVITATION_TOKEN,

            name:
              "Juan Pérez",

            password:
              VALID_PASSWORD,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "INVITED_USER_ALREADY_EXISTS",

          message:
            "A user with this email already exists.",
        });

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );
  },
);