import {
  describe,
  expect,
  it,
} from "vitest";

import {
  revokeInvitationSchema,
} from "../../src/modules/invitations/invitation.schemas.js";

/*
 * Pruebas del esquema utilizado
 * para revocar invitaciones.
 *
 * Tests for the schema used
 * to revoke invitations.
 */
describe(
  "Revoke invitation schema",
  () => {
    /*
     * Comprueba que un identificador válido
     * de MongoDB supere la validación.
     *
     * Checks that a valid MongoDB
     * identifier passes validation.
     */
    it(
      "accepts a valid invitation id",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({
            invitationId:
              "6a67e2433a9141c03ec6e8ff",
          });

        expect(
          validationResult.success,
        ).toBe(true);

        expect(
          validationResult.data,
        ).toEqual({
          invitationId:
            "6a67e2433a9141c03ec6e8ff",
        });
      },
    );

    /*
     * Comprueba que se eliminen los espacios
     * alrededor del identificador.
     *
     * Checks that surrounding whitespace
     * is removed from the identifier.
     */
    it(
      "trims the invitation id",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({
            invitationId:
              "  6a67e2433a9141c03ec6e8ff  ",
          });

        expect(
          validationResult.success,
        ).toBe(true);

        expect(
          validationResult.data.invitationId,
        ).toBe(
          "6a67e2433a9141c03ec6e8ff",
        );
      },
    );

    /*
     * Comprueba que también se acepten
     * caracteres hexadecimales en mayúscula.
     *
     * Checks that uppercase hexadecimal
     * characters are also accepted.
     */
    it(
      "accepts uppercase hexadecimal characters",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({
            invitationId:
              "6A67E2433A9141C03EC6E8FF",
          });

        expect(
          validationResult.success,
        ).toBe(true);
      },
    );

    /*
     * Comprueba que un identificador
     * demasiado corto sea rechazado.
     *
     * Checks that an identifier
     * that is too short is rejected.
     */
    it(
      "rejects an invitation id with an invalid length",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({
            invitationId:
              "6a67e2433a9141c03ec6e8",
          });

        expect(
          validationResult.success,
        ).toBe(false);

        expect(
          validationResult.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [
                "invitationId",
              ],

              message:
                "Invitation id has an invalid format.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que caracteres que no sean
     * hexadecimales sean rechazados.
     *
     * Checks that non-hexadecimal
     * characters are rejected.
     */
    it(
      "rejects an invitation id with invalid characters",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({
            invitationId:
              "6a67e2433a9141c03ec6e8zz",
          });

        expect(
          validationResult.success,
        ).toBe(false);

        expect(
          validationResult.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [
                "invitationId",
              ],

              message:
                "Invitation id has an invalid format.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que invitationId
     * sea obligatoriamente una cadena.
     *
     * Checks that invitationId
     * must be a string.
     */
    it(
      "rejects a non-string invitation id",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({
            invitationId:
              123456,
          });

        expect(
          validationResult.success,
        ).toBe(false);

        expect(
          validationResult.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [
                "invitationId",
              ],

              message:
                "Invitation id must be a string.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que invitationId
     * sea obligatorio.
     *
     * Checks that invitationId
     * is required.
     */
    it(
      "rejects a missing invitation id",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({});

        expect(
          validationResult.success,
        ).toBe(false);

        expect(
          validationResult.error.issues.some(
            (issue) =>
              issue.path[0] ===
              "invitationId",
          ),
        ).toBe(true);
      },
    );

    /*
     * Comprueba que no puedan enviarse
     * propiedades internas adicionales.
     *
     * Checks that additional internal
     * properties cannot be submitted.
     */
    it(
      "rejects unknown revocation fields",
      () => {
        const validationResult =
          revokeInvitationSchema.safeParse({
            invitationId:
              "6a67e2433a9141c03ec6e8ff",

            companyId:
              "6a658e1f71ca0a2fee78c7d8",

            status:
              "revoked",
          });

        expect(
          validationResult.success,
        ).toBe(false);

        expect(
          validationResult.error.issues.some(
            (issue) =>
              issue.code ===
              "unrecognized_keys",
          ),
        ).toBe(true);
      },
    );
  },
);