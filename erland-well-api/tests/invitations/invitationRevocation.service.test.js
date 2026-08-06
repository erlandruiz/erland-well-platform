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

import {
  revokeInvitation,
} from "../../src/modules/invitations/invitationRevocation.service.js";

import {
  INVITATION_STATUSES,
} from "../../src/modules/invitations/invitation.constants.js";

import Invitation from "../../src/modules/invitations/invitation.model.js";

/*
 * Fecha fija utilizada durante
 * todas las pruebas.
 *
 * Fixed date used throughout
 * all tests.
 */
const CURRENT_DATE =
  new Date(
    "2026-07-28T12:00:00.000Z",
  );

/*
 * Crea una invitación simulada.
 *
 * Creates a mocked invitation.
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
      "engineer",

    companyId:
      new Types.ObjectId(),

    invitedBy:
      new Types.ObjectId(),

    status:
      INVITATION_STATUSES.PENDING,

    expiresAt:
      new Date(
        "2026-07-31T12:00:00.000Z",
      ),

    acceptedAt: null,

    revokedAt: null,

    acceptedUserId: null,

    createdAt:
      new Date(
        "2026-07-27T12:00:00.000Z",
      ),

    updatedAt:
      new Date(
        "2026-07-28T12:00:00.000Z",
      ),

    ...overrides,
  };
}

/*
 * Simula llamadas consecutivas
 * a Invitation.findOneAndUpdate().
 *
 * Mocks consecutive calls
 * to Invitation.findOneAndUpdate().
 */
function mockFindOneAndUpdate(
  ...resolvedValues
) {
  const exec =
    vi.fn();

  for (
    const resolvedValue
    of resolvedValues
  ) {
    exec.mockResolvedValueOnce(
      resolvedValue,
    );
  }

  const findOneAndUpdateSpy =
    vi.spyOn(
      Invitation,
      "findOneAndUpdate",
    )
      .mockImplementation(
        () => ({
          exec,
        }),
      );

  return {
    exec,
    findOneAndUpdateSpy,
  };
}

/*
 * Simula una consulta mediante
 * Invitation.findOne().
 *
 * Mocks a query through
 * Invitation.findOne().
 */
function mockFindOne(
  resolvedValue,
) {
  const exec =
    vi.fn()
      .mockResolvedValue(
        resolvedValue,
      );

  const findOneSpy =
    vi.spyOn(
      Invitation,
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
 * Pruebas del servicio encargado
 * de revocar invitaciones.
 *
 * Tests for the service responsible
 * for revoking invitations.
 */
describe(
  "Revoke invitation service",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    /*
     * Comprueba que una invitación pendiente
     * y vigente pueda ser revocada.
     *
     * Checks that a pending and active
     * invitation can be revoked.
     */
    it(
      "revokes a pending active invitation",
      async () => {
        const invitationId =
          new Types.ObjectId();

        const companyId =
          new Types.ObjectId();

        const revokedInvitation =
          createStoredInvitation({
            _id:
              invitationId,

            companyId,

            status:
              INVITATION_STATUSES.REVOKED,

            revokedAt:
              CURRENT_DATE,
          });

        const {
          findOneAndUpdateSpy,
        } =
          mockFindOneAndUpdate(
            revokedInvitation,
          );

        const result =
          await revokeInvitation({
            invitationId:
              invitationId.toString(),

            companyId:
              companyId.toString(),

            now:
              CURRENT_DATE,
          });

        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenCalledTimes(1);

        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenCalledWith(
          {
            _id:
              invitationId.toString(),

            companyId:
              companyId.toString(),

            status:
              INVITATION_STATUSES.PENDING,

            expiresAt: {
              $gt:
                CURRENT_DATE,
            },
          },
          {
            $set: {
              status:
                INVITATION_STATUSES.REVOKED,

              revokedAt:
                CURRENT_DATE,
            },
          },
          {
              returnDocument:
    "after",

            runValidators: true,
          },
        );

        expect(result).toEqual({
          id:
            invitationId.toString(),

          email:
            revokedInvitation.email,

          role:
            revokedInvitation.role,

          companyId:
            companyId.toString(),

          invitedBy:
            revokedInvitation
              .invitedBy
              .toString(),

          status:
            INVITATION_STATUSES.REVOKED,

          expiresAt:
            revokedInvitation.expiresAt,

          acceptedAt: null,

          revokedAt:
            CURRENT_DATE,

          acceptedUserId: null,

          createdAt:
            revokedInvitation.createdAt,

          updatedAt:
            revokedInvitation.updatedAt,
        });
      },
    );

    /*
     * Comprueba que un id de invitación
     * inválido sea rechazado.
     *
     * Checks that an invalid invitation
     * id is rejected.
     */
    it(
      "rejects an invalid invitation id",
      async () => {
        const findOneAndUpdateSpy =
          vi.spyOn(
            Invitation,
            "findOneAndUpdate",
          );

        await expect(
          revokeInvitation({
            invitationId:
              "invalid-id",

            companyId:
              new Types.ObjectId()
                .toString(),

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 400,

          code:
            "INVALID_INVITATION_ID",

          message:
            "A valid invitation id is required.",
        });

        expect(
          findOneAndUpdateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que sea obligatorio
     * pertenecer a una empresa.
     *
     * Checks that company membership
     * is required.
     */
    it(
      "rejects an invalid company membership",
      async () => {
        const findOneAndUpdateSpy =
          vi.spyOn(
            Invitation,
            "findOneAndUpdate",
          );

        await expect(
          revokeInvitation({
            invitationId:
              new Types.ObjectId()
                .toString(),

            companyId:
              null,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 403,

          code:
            "COMPANY_MEMBERSHIP_REQUIRED",

          message:
            "A company membership is required to revoke invitations.",
        });

        expect(
          findOneAndUpdateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una invitación pendiente
     * vencida cambie a expired.
     *
     * Checks that an expired pending
     * invitation changes to expired.
     */
    it(
      "marks an expired pending invitation as expired",
      async () => {
        const invitationId =
          new Types.ObjectId();

        const companyId =
          new Types.ObjectId();

        const expiredInvitation =
          createStoredInvitation({
            _id:
              invitationId,

            companyId,

            status:
              INVITATION_STATUSES.EXPIRED,

            expiresAt:
              new Date(
                "2026-07-27T12:00:00.000Z",
              ),
          });

        const {
          findOneAndUpdateSpy,
        } =
          mockFindOneAndUpdate(
            null,
            expiredInvitation,
          );

        await expect(
          revokeInvitation({
            invitationId:
              invitationId.toString(),

            companyId:
              companyId.toString(),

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
          findOneAndUpdateSpy,
        ).toHaveBeenCalledTimes(2);

        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenNthCalledWith(
          2,
          {
            _id:
              invitationId.toString(),

            companyId:
              companyId.toString(),

            status:
              INVITATION_STATUSES.PENDING,

            expiresAt: {
              $lte:
                CURRENT_DATE,
            },
          },
          {
            $set: {
              status:
                INVITATION_STATUSES.EXPIRED,
            },
          },
          {
              returnDocument:
    "after",

            runValidators: true,
          },
        );
      },
    );

    /*
     * Comprueba que una invitación inexistente
     * devuelva un error 404.
     *
     * Checks that a missing invitation
     * returns a 404 error.
     */
    it(
      "rejects an invitation that does not exist",
      async () => {
        const invitationId =
          new Types.ObjectId();

        const companyId =
          new Types.ObjectId();

        mockFindOneAndUpdate(
          null,
          null,
        );

        const {
          findOneSpy,
        } =
          mockFindOne(
            null,
          );

        await expect(
          revokeInvitation({
            invitationId:
              invitationId.toString(),

            companyId:
              companyId.toString(),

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
          findOneSpy,
        ).toHaveBeenCalledWith({
          _id:
            invitationId.toString(),

          companyId:
            companyId.toString(),
        });
      },
    );

    /*
     * Comprueba que una invitación aceptada
     * no pueda ser revocada.
     *
     * Checks that an accepted invitation
     * cannot be revoked.
     */
    it(
      "rejects an already accepted invitation",
      async () => {
        const invitation =
          createStoredInvitation({
            status:
              INVITATION_STATUSES.ACCEPTED,
          });

        mockFindOneAndUpdate(
          null,
          null,
        );

        mockFindOne(
          invitation,
        );

        await expect(
          revokeInvitation({
            invitationId:
              invitation._id.toString(),

            companyId:
              invitation.companyId.toString(),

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
      },
    );

    /*
     * Comprueba que una invitación revocada
     * no pueda revocarse nuevamente.
     *
     * Checks that a revoked invitation
     * cannot be revoked again.
     */
    it(
      "rejects an already revoked invitation",
      async () => {
        const invitation =
          createStoredInvitation({
            status:
              INVITATION_STATUSES.REVOKED,

            revokedAt:
              CURRENT_DATE,
          });

        mockFindOneAndUpdate(
          null,
          null,
        );

        mockFindOne(
          invitation,
        );

        await expect(
          revokeInvitation({
            invitationId:
              invitation._id.toString(),

            companyId:
              invitation.companyId.toString(),

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "INVITATION_ALREADY_REVOKED",

          message:
            "This invitation has already been revoked.",
        });
      },
    );

    /*
     * Comprueba que una invitación marcada
     * como expired sea rechazada.
     *
     * Checks that an invitation marked
     * as expired is rejected.
     */
    it(
      "rejects an already expired invitation",
      async () => {
        const invitation =
          createStoredInvitation({
            status:
              INVITATION_STATUSES.EXPIRED,
          });

        mockFindOneAndUpdate(
          null,
          null,
        );

        mockFindOne(
          invitation,
        );

        await expect(
          revokeInvitation({
            invitationId:
              invitation._id.toString(),

            companyId:
              invitation.companyId.toString(),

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
      },
    );

    /*
     * Comprueba la protección final ante
     * un cambio concurrente inesperado.
     *
     * Checks the final protection against
     * an unexpected concurrent change.
     */
    it(
      "rejects an unexpected invitation state conflict",
      async () => {
        const invitation =
          createStoredInvitation();

        mockFindOneAndUpdate(
          null,
          null,
        );

        mockFindOne(
          invitation,
        );

        await expect(
          revokeInvitation({
            invitationId:
              invitation._id.toString(),

            companyId:
              invitation.companyId.toString(),

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "INVITATION_STATE_CONFLICT",

          message:
            "This invitation cannot be revoked in its current state.",
        });
      },
    );
  },
);