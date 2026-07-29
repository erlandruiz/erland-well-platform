import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createInvitationSchema,
} from "../../src/modules/invitations/invitation.schemas.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Crea datos válidos para las pruebas
 * del esquema de invitaciones.
 *
 * Creates valid data for the invitation
 * schema tests.
 */
function createValidInvitationData(
  overrides = {},
) {
  return {
    email:
      "engineer@example.com",

    role:
      USER_ROLES.ENGINEER,

    ...overrides,
  };
}

/*
 * Pruebas del esquema utilizado
 * para crear invitaciones.
 *
 * Tests for the schema used
 * to create invitations.
 */
describe(
  "Create invitation schema",
  () => {
    /*
     * Comprueba que una invitación válida
     * para un engineer sea aceptada.
     *
     * Checks that a valid invitation
     * for an engineer is accepted.
     */
    it(
      "accepts a valid engineer invitation",
      () => {
        const result =
          createInvitationSchema.safeParse(
            createValidInvitationData(),
          );

        expect(
          result.success,
        ).toBe(true);

        expect(
          result.data,
        ).toEqual({
          email:
            "engineer@example.com",

          role:
            USER_ROLES.ENGINEER,
        });
      },
    );

    /*
     * Comprueba que el rol viewer
     * también pueda ser invitado.
     *
     * Checks that the viewer role
     * can also be invited.
     */
    it(
      "accepts a valid viewer invitation",
      () => {
        const result =
          createInvitationSchema.safeParse(
            createValidInvitationData({
              role:
                USER_ROLES.VIEWER,
            }),
          );

        expect(
          result.success,
        ).toBe(true);

        expect(
          result.data.role,
        ).toBe(
          USER_ROLES.VIEWER,
        );
      },
    );

    /*
     * Comprueba que el correo sea
     * normalizado automáticamente.
     *
     * Checks that the email is
     * automatically normalized.
     */
    it(
      "normalizes the invitation email",
      () => {
        const result =
          createInvitationSchema.safeParse(
            createValidInvitationData({
              email:
                "  Engineer@Example.COM  ",
            }),
          );

        expect(
          result.success,
        ).toBe(true);

        expect(
          result.data.email,
        ).toBe(
          "engineer@example.com",
        );
      },
    );

    /*
     * Comprueba que un correo inválido
     * sea rechazado.
     *
     * Checks that an invalid email
     * is rejected.
     */
    it(
      "rejects an invalid email",
      () => {
        const result =
          createInvitationSchema.safeParse(
            createValidInvitationData({
              email:
                "invalid-email",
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
                "email",
              ],
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que el rol owner
     * no pueda asignarse por invitación.
     *
     * Checks that the owner role
     * cannot be assigned by invitation.
     */
    it(
      "rejects the owner role",
      () => {
        const result =
          createInvitationSchema.safeParse(
            createValidInvitationData({
              role:
                USER_ROLES.OWNER,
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
                "role",
              ],
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que un rol desconocido
     * sea rechazado.
     *
     * Checks that an unknown role
     * is rejected.
     */
    it(
      "rejects an unsupported role",
      () => {
        const result =
          createInvitationSchema.safeParse(
            createValidInvitationData({
              role:
                "administrator",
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
                "role",
              ],
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que el cliente no pueda
     * enviar companyId manualmente.
     *
     * Checks that the client cannot
     * manually submit companyId.
     */
    it(
      "rejects companyId supplied by the client",
      () => {
        const result =
          createInvitationSchema.safeParse({
            ...createValidInvitationData(),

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

              keys: [
                "companyId",
              ],
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que el cliente no pueda
     * modificar campos internos.
     *
     * Checks that the client cannot
     * modify internal fields.
     */
    it(
      "rejects internal invitation fields",
      () => {
        const result =
          createInvitationSchema.safeParse({
            ...createValidInvitationData(),

            status: "accepted",

            tokenDigest:
              "a".repeat(64),

            invitedBy:
              "507f1f77bcf86cd799439011",

            expiresAt:
              "2026-12-31T23:59:59.000Z",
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
                  "status",
                  "tokenDigest",
                  "invitedBy",
                  "expiresAt",
                ]),
            }),
          ]),
        );
      },
    );

    /*
     * Comprueba que email y role
     * sean obligatorios.
     *
     * Checks that email and role
     * are required.
     */
    it(
      "requires email and role",
      () => {
        const result =
          createInvitationSchema.safeParse(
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
        ).toContain("email");

        expect(
          issuePaths,
        ).toContain("role");
      },
    );
  },
);