import {
  describe,
  expect,
  it,
} from "vitest";

import {
  acceptInvitationSchema,
} from "../../src/modules/invitations/invitation.schemas.js";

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
 * Contraseña que cumple todos
 * los requisitos de seguridad.
 *
 * Password that satisfies all
 * security requirements.
 */
const VALID_PASSWORD =
  "SecurePassword#2026";

/*
 * Crea datos válidos para aceptar
 * una invitación.
 *
 * Creates valid data for accepting
 * an invitation.
 */
function createValidAcceptanceData(
  overrides = {},
) {
  return {
    token:
      VALID_INVITATION_TOKEN,

    name:
      "Juan Pérez",

    password:
      VALID_PASSWORD,

    ...overrides,
  };
}

/*
 * Pruebas del esquema utilizado
 * para aceptar invitaciones.
 *
 * Tests for the schema used
 * to accept invitations.
 */
describe(
  "Accept invitation schema",
  () => {
    /*
     * Comprueba que los datos válidos
     * sean aceptados.
     *
     * Checks that valid data
     * is accepted.
     */
    it(
      "accepts valid invitation acceptance data",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData(),
          );

        expect(
          result.success,
        ).toBe(true);

        expect(
          result.data,
        ).toEqual({
          token:
            VALID_INVITATION_TOKEN,

          name:
            "Juan Pérez",

          password:
            VALID_PASSWORD,
        });
      },
    );

    /*
     * Comprueba que el token y el nombre
     * sean normalizados.
     *
     * Checks that the token and name
     * are normalized.
     */
    it(
      "trims the token and user name",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              token:
                `  ${VALID_INVITATION_TOKEN}  `,

              name:
                "  Juan Pérez  ",
            }),
          );

        expect(
          result.success,
        ).toBe(true);

        expect(
          result.data.token,
        ).toBe(
          VALID_INVITATION_TOKEN,
        );

        expect(
          result.data.name,
        ).toBe(
          "Juan Pérez",
        );
      },
    );

    /*
     * Comprueba que un token inválido
     * sea rechazado.
     *
     * Checks that an invalid token
     * is rejected.
     */
    it(
      "rejects an invalid invitation token",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              token:
                "invalid-token",
            }),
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
     * Comprueba que el nombre tenga
     * al menos dos caracteres.
     *
     * Checks that the name contains
     * at least two characters.
     */
    it(
      "rejects a name that is too short",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              name: "J",
            }),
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
                "name",
              ],

              message:
                "Name must contain at least 2 characters.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que el nombre no exceda
     * los cien caracteres.
     *
     * Checks that the name does not exceed
     * one hundred characters.
     */
    it(
      "rejects a name that is too long",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              name:
                "A".repeat(101),
            }),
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
                "name",
              ],

              message:
                "Name cannot exceed 100 characters.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba la longitud mínima
     * de la contraseña.
     *
     * Checks the minimum
     * password length.
     */
    it(
      "rejects a password shorter than 12 characters",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              password:
                "Short#1A",
            }),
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
                "password",
              ],

              message:
                "Password must contain at least 12 characters.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que la contraseña tenga
     * una letra minúscula.
     *
     * Checks that the password contains
     * a lowercase letter.
     */
    it(
      "requires a lowercase letter in the password",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              password:
                "SECUREPASSWORD#2026",
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              message:
                "Password must contain a lowercase letter.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que la contraseña tenga
     * una letra mayúscula.
     *
     * Checks that the password contains
     * an uppercase letter.
     */
    it(
      "requires an uppercase letter in the password",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              password:
                "securepassword#2026",
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              message:
                "Password must contain an uppercase letter.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que la contraseña tenga
     * al menos un número.
     *
     * Checks that the password contains
     * at least one number.
     */
    it(
      "requires a number in the password",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              password:
                "SecurePassword#",
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              message:
                "Password must contain a number.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que la contraseña tenga
     * un carácter especial.
     *
     * Checks that the password contains
     * a special character.
     */
    it(
      "requires a special character in the password",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            createValidAcceptanceData({
              password:
                "SecurePassword2026",
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          result.error.issues,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              message:
                "Password must contain a special character.",
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que el invitado no pueda
     * seleccionar role o companyId.
     *
     * Checks that the invitee cannot
     * select role or companyId.
     */
    it(
      "rejects role and companyId supplied by the client",
      () => {
        const result =
          acceptInvitationSchema.safeParse({
            ...createValidAcceptanceData(),

            role:
              "owner",

            companyId:
              "507f1f77bcf86cd799439011",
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

              keys:
                expect.arrayContaining([
                  "role",
                  "companyId",
                ]),
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que todos los campos
     * sean obligatorios.
     *
     * Checks that all fields
     * are required.
     */
    it(
      "requires token name and password",
      () => {
        const result =
          acceptInvitationSchema.safeParse(
            {},
          );

        expect(
          result.success,
        ).toBe(false);

        const issuePaths =
          result.error.issues.map(
            (issue) =>
              issue.path[0],
          );

        expect(
          issuePaths,
        ).toContain("token");

        expect(
          issuePaths,
        ).toContain("name");

        expect(
          issuePaths,
        ).toContain("password");
      },
    );
  },
);