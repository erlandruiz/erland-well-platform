import {
  describe,
  expect,
  it,
} from "vitest";

import {
  invitationTokenSchema,
} from "../../src/modules/invitations/invitation.schemas.js";

/*
 * Token válido de 43 caracteres,
 * compatible con base64url.
 *
 * Valid 43-character token,
 * compatible with base64url.
 */
const VALID_INVITATION_TOKEN =
  "A".repeat(43);

/*
 * Pr_INVITATION_TOKEN =
  "A".repeat(43);

/uebas del esquema encargado
 * de validar tokens de invitación.
 *
 * Tests for the schema responsible
 * for validating invitation tokens.
 */
describe(
  "Invitation token schema",
  () => {
    /*
     * Comprueba que un token válido
     * sea aceptado.
     *
     * Checks that a valid token
     * is accepted.
     */
    it(
      "accepts a valid invitation token",
      () => {
        const result =
          invitationTokenSchema.safeParse({
            token:
              VALID_INVITATION_TOKEN,
          });

        expect(
          result.success,
        ).toBe(true);

        expect(
          result.data,
        ).toEqual({
          token:
            VALID_INVITATION_TOKEN,
        });
      },
    );

    /*
     * Comprueba que los espacios exteriores
     * sean eliminados.
     *
     * Checks that surrounding whitespace
     * is removed.
     */
    it(
      "trims the invitation token",
      () => {
        const result =
          invitationTokenSchema.safeParse({
            token:
              `  ${VALID_INVITATION_TOKEN}  `,
          });

        expect(
          result.success,
        ).toBe(true);

        expect(
          result.data.token,
        ).toBe(
          VALID_INVITATION_TOKEN,
        );
      },
    );

    /*
     * Comprueba que un token demasiado corto
     * sea rechazado.
     *
     * Checks that a token that is too short
     * is rejected.
     */
    it(
      "rejects a token shorter than 43 characters",
      () => {
        const result =
          invitationTokenSchema.safeParse({
            token:
              "A".repeat(42),
          });

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [
                "token",
              ],
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que un token demasiado largo
     * sea rechazado.
     *
     * Checks that a token that is too long
     * is rejected.
     */
    it(
      "rejects a token longer than 43 characters",
      () => {
        const result =
          invitationTokenSchema.safeParse({
            token:
              "A".repeat(44),
          });

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [
                "token",
              ],
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que caracteres incompatibles
     * con base64url sean rechazados.
     *
     * Checks that characters incompatible
     * with base64url are rejected.
     */
    it(
      "rejects invalid token characters",
      () => {
        const result =
          invitationTokenSchema.safeParse({
            token:
              `${"A".repeat(42)}+`,
          });

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [
                "token",
              ],

              message:
                "Invitation token has an invalid format.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que el token
     * sea obligatorio.
     *
     * Checks that the token
     * is required.
     */
    it(
      "requires an invitation token",
      () => {
        const result =
          invitationTokenSchema.safeParse(
            {},
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [
                "token",
              ],
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que no puedan enviarse
     * propiedades adicionales.
     *
     * Checks that additional properties
     * cannot be submitted.
     */
    it(
      "rejects additional fields",
      () => {
        const result =
          invitationTokenSchema.safeParse({
            token:
              VALID_INVITATION_TOKEN,

            status:
              "accepted",
          });

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              code:
                "unrecognized_keys",

              keys: [
                "status",
              ],
            }),
          ]),
        );
      },
    );
  },
);