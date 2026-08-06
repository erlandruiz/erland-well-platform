import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createInvitationToken,
  createInvitationTokenDigest,
  createInvitationTokenPair,
  verifyInvitationTokenDigest,
} from "../../src/modules/invitations/invitationToken.service.js";

/*
 * Pruebas del servicio encargado
 * de generar y verificar tokens de invitación.
 *
 * Tests for the service responsible
 * for generating and verifying invitation tokens.
 */
describe(
  "Invitation token service",
  () => {
    /*
     * Comprueba que el token tenga el formato
     * base64url esperado para 32 bytes.
     *
     * Checks that the token has the expected
     * base64url format for 32 bytes.
     */
    it(
      "creates a URL-safe invitation token",
      () => {
        const token =
          createInvitationToken();

        expect(
          typeof token,
        ).toBe("string");

        /*
         * 32 bytes codificados como base64url
         * sin padding producen 43 caracteres.
         *
         * 32 bytes encoded as base64url
         * without padding produce 43 characters.
         */
        expect(
          token,
        ).toHaveLength(43);

        expect(token).toMatch(
          /^[A-Za-z0-9_-]+$/,
        );
      },
    );

    /*
     * Comprueba que cada token generado
     * sea diferente.
     *
     * Checks that each generated token
     * is different.
     */
    it(
      "creates unique invitation tokens",
      () => {
        const firstToken =
          createInvitationToken();

        const secondToken =
          createInvitationToken();

        expect(
          firstToken,
        ).not.toBe(secondToken);
      },
    );

    /*
     * Comprueba que SHA-256 produzca
     * un digest hexadecimal estable.
     *
     * Checks that SHA-256 produces
     * a stable hexadecimal digest.
     */
    it(
      "creates a deterministic SHA-256 digest",
      () => {
        const token =
          "secure-invitation-token";

        const firstDigest =
          createInvitationTokenDigest(
            token,
          );

        const secondDigest =
          createInvitationTokenDigest(
            token,
          );

        expect(
          firstDigest,
        ).toBe(secondDigest);

        expect(
          firstDigest,
        ).toHaveLength(64);

        expect(firstDigest).toMatch(
          /^[a-f0-9]{64}$/,
        );
      },
    );

    /*
     * Comprueba que no pueda crearse
     * un digest desde un token vacío.
     *
     * Checks that a digest cannot be created
     * from an empty token.
     */
    it(
      "rejects an invalid token when creating a digest",
      () => {
        expect(() =>
          createInvitationTokenDigest(
            "",
          ),
        ).toThrow(
          "Invitation token must be a non-empty string.",
        );

        expect(() =>
          createInvitationTokenDigest(),
        ).toThrow(TypeError);
      },
    );

    /*
     * Comprueba que el par generado
     * contenga un token y su digest correcto.
     *
     * Checks that the generated pair
     * contains a token and its correct digest.
     */
    it(
      "creates a consistent token pair",
      () => {
        const {
          token,
          tokenDigest,
        } =
          createInvitationTokenPair();

        expect(
          tokenDigest,
        ).toBe(
          createInvitationTokenDigest(
            token,
          ),
        );

        expect(
          tokenDigest,
        ).not.toBe(token);
      },
    );

    /*
     * Comprueba que el token original
     * coincida con su digest almacenado.
     *
     * Checks that the original token
     * matches its stored digest.
     */
    it(
      "verifies a matching invitation token",
      () => {
        const {
          token,
          tokenDigest,
        } =
          createInvitationTokenPair();

        const isValid =
          verifyInvitationTokenDigest({
            token,
            tokenDigest,
          });

        expect(
          isValid,
        ).toBe(true);
      },
    );

    /*
     * Comprueba que un token diferente
     * sea rechazado.
     *
     * Checks that a different token
     * is rejected.
     */
    it(
      "rejects an incorrect invitation token",
      () => {
        const {
          tokenDigest,
        } =
          createInvitationTokenPair();

        const isValid =
          verifyInvitationTokenDigest({
            token:
              "incorrect-invitation-token",

            tokenDigest,
          });

        expect(
          isValid,
        ).toBe(false);
      },
    );

    /*
     * Comprueba que valores mal formados
     * sean rechazados sin producir errores.
     *
     * Checks that malformed values
     * are rejected without throwing errors.
     */
    it(
      "rejects malformed token verification values",
      () => {
        expect(
          verifyInvitationTokenDigest({
            token: "",
            tokenDigest:
              "a".repeat(64),
          }),
        ).toBe(false);

        expect(
          verifyInvitationTokenDigest({
            token: "valid-token",
            tokenDigest: "short",
          }),
        ).toBe(false);

        expect(
          verifyInvitationTokenDigest({
            token: "valid-token",
            tokenDigest:
              "z".repeat(64),
          }),
        ).toBe(false);

        expect(
          verifyInvitationTokenDigest({
            token: "valid-token",
            tokenDigest: null,
          }),
        ).toBe(false);
      },
    );
  },
);