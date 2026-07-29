import { Types } from "mongoose";

import { describe, expect, it } from "vitest";

import Invitation from "../../src/modules/invitations/invitation.model.js";

import {
  INVITABLE_USER_ROLES,
  INVITATION_STATUSES,
  INVITATION_STATUS_VALUES,
} from "../../src/modules/invitations/invitation.constants.js";

import { USER_ROLES } from "../../src/modules/users/user.constants.js";

/*
 * Crea los datos válidos utilizados
 * por las pruebas del modelo.
 *
 * Creates the valid data used
 * by the model tests.
 */
function createValidInvitationData(overrides = {}) {
  return {
    email: "engineer@example.com",

    role: USER_ROLES.ENGINEER,

    companyId: new Types.ObjectId(),

    invitedBy: new Types.ObjectId(),

    tokenDigest: "a".repeat(64),

    expiresAt: new Date("2026-12-31T23:59:59.000Z"),

    ...overrides,
  };
}

/*
 * Busca un índice por las propiedades
 * que forman su clave.
 *
 * Finds an index by the properties
 * that form its key.
 */
function findSchemaIndex(expectedFields) {
  return Invitation.schema
    .indexes()
    .find(([fields]) =>
      Object.entries(expectedFields).every(
        ([field, direction]) => fields[field] === direction,
      ),
    );
}

/*
 * Pruebas de la estructura persistente
 * de las invitaciones.
 *
 * Tests for the persistent structure
 * of invitations.
 */
describe("Invitation model", () => {
  /*
   * Comprueba el nombre del modelo
   * y de la colección.
   *
   * Checks the model
   * and collection names.
   */
  it("uses the expected model and collection names", () => {
    expect(Invitation.modelName).toBe("Invitation");

    expect(Invitation.collection.name).toBe("invitations");
  });

  /*
   * Comprueba la normalización del correo
   * y los valores predeterminados.
   *
   * Checks email normalization
   * and default values.
   */
  it("normalizes the email and applies default values", () => {
    const invitation = new Invitation(
      createValidInvitationData({
        email: "  Engineer@Example.COM  ",
      }),
    );

    expect(invitation.email).toBe("engineer@example.com");

    expect(invitation.status).toBe(INVITATION_STATUSES.PENDING);

    expect(invitation.acceptedAt).toBeNull();

    expect(invitation.revokedAt).toBeNull();

    expect(invitation.acceptedUserId).toBeNull();
  });

  /*
   * Comprueba que los campos principales
   * sean obligatorios.
   *
   * Checks that the main fields
   * are required.
   */

  it("requires the invitation identity and expiration fields", async () => {
    const invitation = new Invitation();

    /*
     * Captura el error producido
     * por la validación asíncrona.
     *
     * Captures the error produced
     * by asynchronous validation.
     */
    let validationError;

    try {
      await invitation.validate();
    } catch (error) {
      validationError = error;
    }

    expect(validationError).toBeDefined();

    expect(validationError.errors.email).toBeDefined();

    expect(validationError.errors.role).toBeDefined();

    expect(validationError.errors.companyId).toBeDefined();

    expect(validationError.errors.invitedBy).toBeDefined();

    expect(validationError.errors.tokenDigest).toBeDefined();

    expect(validationError.errors.expiresAt).toBeDefined();
  });

  /*
   * Comprueba los roles permitidos
   * para una invitación normal.
   *
   * Checks the roles allowed
   * for a regular invitation.
   */

  it("allows engineer and viewer roles", async () => {
    expect(INVITABLE_USER_ROLES).toEqual([
      USER_ROLES.ENGINEER,
      USER_ROLES.VIEWER,
    ]);

    for (const role of INVITABLE_USER_ROLES) {
      const invitation = new Invitation(
        createValidInvitationData({
          role,
        }),
      );

      /*
       * La validación debe completarse
       * sin producir errores.
       *
       * Validation must complete
       * without producing errors.
       */
      await expect(invitation.validate()).resolves.toBeUndefined();
    }
  });

  /*
   * Comprueba que el rol owner
   * no pueda asignarse mediante invitación.
   *
   * Checks that the owner role
   * cannot be assigned through an invitation.
   */

  it("rejects the owner role", async () => {
    const invitation = new Invitation(
      createValidInvitationData({
        role: USER_ROLES.OWNER,
      }),
    );

    /*
     * Captura el error para comprobar
     * específicamente la validación enum.
     *
     * Captures the error to specifically
     * check the enum validation.
     */
    let validationError;

    try {
      await invitation.validate();
    } catch (error) {
      validationError = error;
    }

    expect(validationError).toBeDefined();

    expect(validationError.errors.role).toBeDefined();

    expect(validationError.errors.role.kind).toBe("enum");
  });

  /*
   * Comprueba los estados permitidos
   * por el modelo.
   *
   * Checks the statuses allowed
   * by the model.
   */
  it("uses the supported invitation statuses", () => {
    const statusPath = Invitation.schema.path("status");

    expect(statusPath.enumValues).toEqual(INVITATION_STATUS_VALUES);

    expect(statusPath.options.default).toBe(INVITATION_STATUSES.PENDING);
  });

  /*
   * Comprueba que el digest del token
   * no sea seleccionado automáticamente.
   *
   * Checks that the token digest
   * is not selected automatically.
   */
  it("protects the stored token digest", () => {
    const tokenDigestPath = Invitation.schema.path("tokenDigest");

    expect(tokenDigestPath.options.select).toBe(false);

    expect(tokenDigestPath.options.unique).toBe(true);

    expect(tokenDigestPath.options.required).toBe(true);
  });

  /*
   * Comprueba las referencias de empresa
   * y usuarios.
   *
   * Checks company
   * and user references.
   */
  it("defines the expected document references", () => {
    const companyPath = Invitation.schema.path("companyId");

    const invitedByPath = Invitation.schema.path("invitedBy");

    const acceptedUserPath = Invitation.schema.path("acceptedUserId");

    expect(companyPath.options.ref).toBe("Company");

    expect(invitedByPath.options.ref).toBe("User");

    expect(acceptedUserPath.options.ref).toBe("User");
  });

  /*
   * Comprueba los índices necesarios
   * para consultas y restricciones.
   *
   * Checks the indexes needed
   * for queries and restrictions.
   */
  it("defines invitation indexes", () => {
    const pendingEmailIndex = findSchemaIndex({
      companyId: 1,
      email: 1,
    });

    expect(pendingEmailIndex).toBeDefined();

    expect(pendingEmailIndex[1].unique).toBe(true);

    expect(pendingEmailIndex[1].partialFilterExpression).toEqual({
      status: INVITATION_STATUSES.PENDING,
    });

    const companyIndex = findSchemaIndex({
      companyId: 1,
      createdAt: -1,
    });

    expect(companyIndex).toBeDefined();

    const expirationIndex = findSchemaIndex({
      status: 1,
      expiresAt: 1,
    });

    expect(expirationIndex).toBeDefined();
  });
});
