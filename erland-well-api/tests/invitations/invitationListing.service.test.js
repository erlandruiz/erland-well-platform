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
  listInvitations,
} from "../../src/modules/invitations/invitationListing.service.js";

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
 * Crea una invitación almacenada
 * para utilizarla en las pruebas.
 *
 * Creates a stored invitation
 * for use in the tests.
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
        "2026-07-27T12:00:00.000Z",
      ),

    ...overrides,
  };
}

/*
 * Simula Invitation.updateMany().
 *
 * Mocks Invitation.updateMany().
 */
function mockUpdateMany(
  resolvedValue = {
    acknowledged: true,

    matchedCount: 0,

    modifiedCount: 0,
  },
) {
  const exec =
    vi.fn()
      .mockResolvedValue(
        resolvedValue,
      );

  const updateManySpy =
    vi.spyOn(
      Invitation,
      "updateMany",
    )
      .mockReturnValue({
        exec,
      });

  return {
    exec,
    updateManySpy,
  };
}

/*
 * Simula Invitation.find(), sort()
 * y la ejecución final de la consulta.
 *
 * Mocks Invitation.find(), sort(),
 * and the final query execution.
 */
function mockFind(
  resolvedValue,
) {
  const exec =
    vi.fn()
      .mockResolvedValue(
        resolvedValue,
      );

  const sort =
    vi.fn()
      .mockReturnValue({
        exec,
      });

  const findSpy =
    vi.spyOn(
      Invitation,
      "find",
    )
      .mockReturnValue({
        sort,
      });

  return {
    exec,
    findSpy,
    sort,
  };
}

/*
 * Pruebas del servicio encargado
 * de listar invitaciones.
 *
 * Tests for the service responsible
 * for listing invitations.
 */
describe(
  "List invitations service",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    /*
     * Comprueba que el servicio actualice
     * invitaciones vencidas y liste solamente
     * las pertenecientes a la empresa.
     *
     * Checks that the service updates expired
     * invitations and lists only those
     * belonging to the company.
     */
    it(
      "lists company invitations from newest to oldest",
      async () => {
        const companyId =
          new Types.ObjectId();

        const invitedBy =
          new Types.ObjectId();

        const newestInvitation =
          createStoredInvitation({
            email:
              "newest@example.com",

            companyId,

            invitedBy,

            status:
              INVITATION_STATUSES.REVOKED,

            revokedAt:
              CURRENT_DATE,

            createdAt:
              new Date(
                "2026-07-28T10:00:00.000Z",
              ),

            updatedAt:
              CURRENT_DATE,
          });

        const oldestInvitation =
          createStoredInvitation({
            email:
              "oldest@example.com",

            companyId,

            invitedBy,

            status:
              INVITATION_STATUSES.PENDING,

            createdAt:
              new Date(
                "2026-07-27T10:00:00.000Z",
              ),
          });

        const {
          updateManySpy,
        } =
          mockUpdateMany({
            acknowledged: true,

            matchedCount: 1,

            modifiedCount: 1,
          });

        const {
          findSpy,
          sort,
        } =
          mockFind([
            newestInvitation,
            oldestInvitation,
          ]);

        const result =
          await listInvitations({
            companyId:
              companyId.toString(),

            now:
              CURRENT_DATE,
          });

        expect(
          updateManySpy,
        ).toHaveBeenCalledTimes(1);

        expect(
          updateManySpy,
        ).toHaveBeenCalledWith(
          {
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
            runValidators:
              true,
          },
        );

        expect(
          findSpy,
        ).toHaveBeenCalledWith({
          companyId:
            companyId.toString(),
        });

        expect(
          sort,
        ).toHaveBeenCalledWith({
          createdAt: -1,
        });

        expect(result).toHaveLength(2);

        expect(
          result[0],
        ).toEqual({
          id:
            newestInvitation
              ._id
              .toString(),

          email:
            "newest@example.com",

          role:
            newestInvitation.role,

          companyId:
            companyId.toString(),

          invitedBy:
            invitedBy.toString(),

          status:
            INVITATION_STATUSES.REVOKED,

          expiresAt:
            newestInvitation.expiresAt,

          acceptedAt: null,

          revokedAt:
            CURRENT_DATE,

          acceptedUserId: null,

          createdAt:
            newestInvitation.createdAt,

          updatedAt:
            newestInvitation.updatedAt,
        });

        expect(
          result[1].email,
        ).toBe(
          "oldest@example.com",
        );
      },
    );

    /*
     * Comprueba que acceptedUserId
     * sea convertido a texto.
     *
     * Checks that acceptedUserId
     * is converted to a string.
     */
    it(
      "returns the accepted user id as a string",
      async () => {
        const companyId =
          new Types.ObjectId();

        const acceptedUserId =
          new Types.ObjectId();

        const invitation =
          createStoredInvitation({
            companyId,

            status:
              INVITATION_STATUSES.ACCEPTED,

            acceptedAt:
              CURRENT_DATE,

            acceptedUserId,
          });

        mockUpdateMany();

        mockFind([
          invitation,
        ]);

        const result =
          await listInvitations({
            companyId:
              companyId.toString(),

            now:
              CURRENT_DATE,
          });

        expect(
          result[0].acceptedUserId,
        ).toBe(
          acceptedUserId.toString(),
        );
      },
    );

    /*
     * Comprueba que no se exponga
     * el digest privado del token.
     *
     * Checks that the private token
     * digest is not exposed.
     */
    it(
      "does not expose the invitation token digest",
      async () => {
        const companyId =
          new Types.ObjectId();

        const invitation =
          createStoredInvitation({
            companyId,

            tokenDigest:
              "private-token-digest",
          });

        mockUpdateMany();

        mockFind([
          invitation,
        ]);

        const result =
          await listInvitations({
            companyId:
              companyId.toString(),

            now:
              CURRENT_DATE,
          });

        expect(
          result[0],
        ).not.toHaveProperty(
          "tokenDigest",
        );
      },
    );

    /*
     * Comprueba que una empresa sin
     * invitaciones reciba un arreglo vacío.
     *
     * Checks that a company without
     * invitations receives an empty array.
     */
    it(
      "returns an empty array when the company has no invitations",
      async () => {
        const companyId =
          new Types.ObjectId();

        mockUpdateMany();

        mockFind([]);

        const result =
          await listInvitations({
            companyId:
              companyId.toString(),

            now:
              CURRENT_DATE,
          });

        expect(result).toEqual([]);
      },
    );

    /*
     * Comprueba que companyId
     * sea obligatorio.
     *
     * Checks that companyId
     * is required.
     */
    it(
      "rejects a missing company membership",
      async () => {
        const updateManySpy =
          vi.spyOn(
            Invitation,
            "updateMany",
          );

        const findSpy =
          vi.spyOn(
            Invitation,
            "find",
          );

        await expect(
          listInvitations({
            companyId: null,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 403,

          code:
            "COMPANY_MEMBERSHIP_REQUIRED",

          message:
            "A company membership is required to list invitations.",
        });

        expect(
          updateManySpy,
        ).not.toHaveBeenCalled();

        expect(
          findSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un companyId
     * con formato inválido sea rechazado.
     *
     * Checks that an incorrectly formatted
     * companyId is rejected.
     */
    it(
      "rejects an invalid company membership",
      async () => {
        const updateManySpy =
          vi.spyOn(
            Invitation,
            "updateMany",
          );

        await expect(
          listInvitations({
            companyId:
              "invalid-company-id",

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          statusCode: 403,

          code:
            "COMPANY_MEMBERSHIP_REQUIRED",

          message:
            "A company membership is required to list invitations.",
        });

        expect(
          updateManySpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los errores al actualizar
     * invitaciones vencidas sean propagados.
     *
     * Checks that errors while updating
     * expired invitations are propagated.
     */
    it(
      "forwards expiration update errors",
      async () => {
        const companyId =
          new Types.ObjectId();

        const databaseError =
          new Error(
            "Expiration update failed.",
          );

        const exec =
          vi.fn()
            .mockRejectedValue(
              databaseError,
            );

        vi.spyOn(
          Invitation,
          "updateMany",
        )
          .mockReturnValue({
            exec,
          });

        const findSpy =
          vi.spyOn(
            Invitation,
            "find",
          );

        await expect(
          listInvitations({
            companyId:
              companyId.toString(),

            now:
              CURRENT_DATE,
          }),
        ).rejects.toBe(
          databaseError,
        );

        expect(
          findSpy,
        ).not.toHaveBeenCalled();
      },
    );
  },
);