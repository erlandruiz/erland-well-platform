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
 * Simula las funciones del servicio
 * de tokens de invitación.
 *
 * Mocks the invitation token
 * service functions.
 */
vi.mock(
  "../../src/modules/invitations/invitationToken.service.js",
  () => ({
    createInvitationTokenDigest:
      vi.fn(),

    createInvitationTokenPair:
      vi.fn(),
  }),
);

import Invitation from "../../src/modules/invitations/invitation.model.js";

import {
  INVITATION_STATUSES,
} from "../../src/modules/invitations/invitation.constants.js";

import {
  inspectInvitation,
} from "../../src/modules/invitations/invitation.service.js";



import {
  createInvitationTokenDigest,
} from "../../src/modules/invitations/invitationToken.service.js";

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
 * Digest utilizado durante
 * las pruebas.
 *
 * Digest used during
 * the tests.
 */
const TEST_TOKEN_DIGEST =
  "a".repeat(64);

/*
 * Fecha fija para obtener resultados
 * deterministas.
 *
 * Fixed date used to obtain
 * deterministic results.
 */
const CURRENT_DATE =
  new Date(
    "2026-07-24T12:00:00.000Z",
  );

/*
 * Simula una consulta de Mongoose
 * que termina con exec().
 *
 * Mocks a Mongoose query
 * that ends with exec().
 */
function mockInvitationFindOne(
  resolvedValue,
) {
  const exec = vi
    .fn()
    .mockResolvedValue(
      resolvedValue,
    );

  const findOneSpy = vi
    .spyOn(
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
 * Crea una invitación almacenada
 * con datos válidos.
 *
 * Creates a stored invitation
 * with valid data.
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
        "2026-07-25T12:00:00.000Z",
      ),

    save:
      vi.fn()
        .mockResolvedValue(
          undefined,
        ),

    ...overrides,
  };
}

/*
 * Pruebas del servicio encargado
 * de consultar una invitación por token.
 *
 * Tests for the service responsible
 * for inspecting an invitation by token.
 */
describe(
  "Inspect invitation service",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();

      createInvitationTokenDigest
        .mockReturnValue(
          TEST_TOKEN_DIGEST,
        );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    /*
     * Comprueba que una invitación pendiente
     * y vigente pueda consultarse.
     *
     * Checks that a pending and active
     * invitation can be inspected.
     */
    it(
      "returns a public preview for a valid invitation",
      async () => {
        const invitation =
          createStoredInvitation();

        const {
          exec,
          findOneSpy,
        } =
          mockInvitationFindOne(
            invitation,
          );

        const result =
          await inspectInvitation({
            token:
              VALID_INVITATION_TOKEN,

            now:
              CURRENT_DATE,
          });

        expect(
          createInvitationTokenDigest,
        ).toHaveBeenCalledTimes(1);

        expect(
          createInvitationTokenDigest,
        ).toHaveBeenCalledWith(
          VALID_INVITATION_TOKEN,
        );

        expect(
          findOneSpy,
        ).toHaveBeenCalledWith({
          tokenDigest:
            TEST_TOKEN_DIGEST,
        });

        expect(
          exec,
        ).toHaveBeenCalledTimes(1);

        expect(result).toEqual({
          id:
            invitation._id
              .toString(),

          email:
            invitation.email,

          role:
            invitation.role,

          companyId:
            invitation.companyId
              .toString(),

          status:
            INVITATION_STATUSES.PENDING,

          expiresAt:
            invitation.expiresAt,
        });

        expect(
          result.tokenDigest,
        ).toBeUndefined();
      },
    );

    /*
     * Comprueba que el token sea
     * normalizado antes de crear el digest.
     *
     * Checks that the token is normalized
     * before creating the digest.
     */
    it(
      "trims the token before inspecting the invitation",
      async () => {
        const invitation =
          createStoredInvitation();

        mockInvitationFindOne(
          invitation,
        );

        await inspectInvitation({
          token:
            `  ${VALID_INVITATION_TOKEN}  `,

          now:
            CURRENT_DATE,
        });

        expect(
          createInvitationTokenDigest,
        ).toHaveBeenCalledWith(
          VALID_INVITATION_TOKEN,
        );
      },
    );

    /*
     * Comprueba que un token mal formado
     * sea rechazado antes de consultar MongoDB.
     *
     * Checks that a malformed token is rejected
     * before querying MongoDB.
     */
    it(
      "rejects an invalid invitation token format",
      async () => {
        const findOneSpy =
          vi.spyOn(
            Invitation,
            "findOne",
          );

        await expect(
          inspectInvitation({
            token:
              "invalid-token",

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          name: "AppError",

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
          findOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un digest desconocido
     * sea rechazado.
     *
     * Checks that an unknown digest
     * is rejected.
     */
    it(
      "rejects an invitation that does not exist",
      async () => {
        mockInvitationFindOne(
          null,
        );

        await expect(
          inspectInvitation({
            token:
              VALID_INVITATION_TOKEN,

            now:
              CURRENT_DATE,
          }),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 404,

          code:
            "INVITATION_NOT_FOUND",

          message:
            "Invitation is invalid or unavailable.",
        });
      },
    );

    /*
     * Comprueba que una invitación aceptada
     * no pueda reutilizarse.
     *
     * Checks that an accepted invitation
     * cannot be reused.
     */
    it(
      "rejects an already accepted invitation",
      async () => {
        mockInvitationFindOne(
          createStoredInvitation({
            status:
              INVITATION_STATUSES.ACCEPTED,
          }),
        );

        await expect(
          inspectInvitation({
            token:
              VALID_INVITATION_TOKEN,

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
     * ya no esté disponible.
     *
     * Checks that a revoked invitation
     * is no longer available.
     */
    it(
      "rejects a revoked invitation",
      async () => {
        mockInvitationFindOne(
          createStoredInvitation({
            status:
              INVITATION_STATUSES.REVOKED,
          }),
        );

        await expect(
          inspectInvitation({
            token:
              VALID_INVITATION_TOKEN,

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
      "rejects an invitation already marked as expired",
      async () => {
        mockInvitationFindOne(
          createStoredInvitation({
            status:
              INVITATION_STATUSES.EXPIRED,
          }),
        );

        await expect(
          inspectInvitation({
            token:
              VALID_INVITATION_TOKEN,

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
     * Comprueba que una invitación pendiente
     * sea actualizada cuando su fecha ya venció.
     *
     * Checks that a pending invitation is updated
     * when its expiration date has passed.
     */
    it(
      "marks an expired pending invitation as expired",
      async () => {
        const invitation =
          createStoredInvitation({
            expiresAt:
              new Date(
                "2026-07-23T12:00:00.000Z",
              ),
          });

        mockInvitationFindOne(
          invitation,
        );

        await expect(
          inspectInvitation({
            token:
              VALID_INVITATION_TOKEN,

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
        ).toHaveBeenCalledTimes(1);
      },
    );
  },
);