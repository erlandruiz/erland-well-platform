import { Types } from "mongoose";

import request from "supertest";

import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import app from "../../src/app.js";

import { createAccessToken } from "../../src/modules/auth/token.service.js";

import {
  WORKSPACE_CORE_VERSION,
  WORKSPACE_SCHEMA_VERSION,
  WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  WORKSPACE_VIEWER_UNIT_SYSTEMS,
} from "../../src/modules/workspaces/workspace.constants.js";

import Workspace from "../../src/modules/workspaces/workspace.model.js";

import { USER_ROLES } from "../../src/modules/users/user.constants.js";

import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "../helpers/mongoMemoryDatabase.js";

/*
 * Genera un ObjectId válido
 * convertido a texto.
 *
 * Generates a valid ObjectId
 * converted to text.
 */
function createObjectIdString() {
  return new Types.ObjectId().toString();
}

/*
 * Crea una estación válida reutilizable.
 *
 * Creates a reusable valid survey station.
 */
function createValidStation(overrides = {}) {
  return {
    md: 1000,

    inc: 10,

    azi: 90,

    dateTime: "2026-07-30T15:30:00",

    ...overrides,
  };
}

/*
 * Crea un estado válido del Viewer.
 *
 * Creates a valid Viewer state.
 */
function createValidViewerState(overrides = {}) {
  return {
    unitSystem: WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,

    plannedSurveys: [
      createValidStation(),

      createValidStation({
        md: 1010,

        inc: 11,

        azi: 91,

        dateTime: "2026-07-30T15:31:00",
      }),
    ],

    actualSurveys: [
      createValidStation({
        dateTime: "2026-07-30T15:30:10",
      }),

      createValidStation({
        md: 1008,

        inc: 10.8,

        azi: 90.7,

        dateTime: "2026-07-30T15:31:10",
      }),
    ],

    verticalSectionDirection: 90,

    trajectoryDisplayMode: WORKSPACE_TRAJECTORY_DISPLAY_MODES.BOTH,

    ...overrides,
  };
}

/*
 * Crea una solicitud válida para
 * guardar un Workspace.
 *
 * Creates a valid request for
 * saving a Workspace.
 */
function createValidPayload(overrides = {}) {
  return {
    name: "Talara ER-102",

    viewerState: createValidViewerState(),

    ...overrides,
  };
}

/*
 * Crea un Access Token para
 * una identidad autenticada.
 *
 * Creates an Access Token for
 * an authenticated identity.
 */
function createTokenForRole({
  role,
  userId = createObjectIdString(),
  companyId = createObjectIdString(),
}) {
  return createAccessToken({
    userId,
    role,
    companyId,
  });
}

/*
 * Crea y persiste un Workspace directamente
 * para preparar pruebas de consulta.
 *
 * Creates and persists a Workspace directly
 * to prepare listing tests.
 */
async function createPersistedWorkspace({
  name,
  companyId,
  userId,
  updatedAt,
  isDeleted = false,
}) {
  const workspace = await Workspace.create({
    name,

    companyId,

    createdBy: userId,

    updatedBy: userId,

    schemaVersion: WORKSPACE_SCHEMA_VERSION,

    coreVersion: WORKSPACE_CORE_VERSION,

    viewerState: createValidViewerState(),

    isDeleted,

    deletedAt: isDeleted ? new Date("2026-08-03T12:00:00.000Z") : null,

    deletedBy: isDeleted ? userId : null,
  });

  /*
   * Actualiza directamente updatedAt para
   * controlar el orden esperado del listado.
   *
   * Updates updatedAt directly to control
   * the expected listing order.
   *
   * Se utiliza la colección porque Mongoose
   * administra automáticamente los timestamps.
   *
   * The collection is used because Mongoose
   * automatically manages timestamps.
   */
  await Workspace.collection.updateOne(
    {
      _id: workspace._id,
    },
    {
      $set: {
        updatedAt,
      },
    },
  );

  return Workspace.findById(workspace._id);
}

/*
 * Pruebas reales de persistencia para
 * los endpoints de Workspaces.
 *
 * Real persistence tests for
 * the Workspace endpoints.
 *
 * Estas pruebas utilizan una instancia temporal
 * y desechable de MongoDB.
 *
 * These tests use a temporary
 * and disposable MongoDB instance.
 */
describe.sequential(
  "Workspace persistence integration / Integración de persistencia de Workspaces",
  () => {
    /*
     * Inicia MongoDB temporal antes
     * de ejecutar las pruebas.
     *
     * Starts temporary MongoDB before
     * running the tests.
     */
    beforeAll(async () => {
      await startTestDatabase();

      /*
       * Crea la colección y sus índices
       * dentro de MongoDB temporal.
       *
       * Creates the collection and its indexes
       * inside temporary MongoDB.
       */
      await Workspace.init();
    });

    /*
     * Limpia los documentos después
     * de cada prueba.
     *
     * Clears documents after
     * every test.
     */
    afterEach(async () => {
      await clearTestDatabase();
    });

    /*
     * Cierra Mongoose y elimina completamente
     * MongoDB temporal al terminar.
     *
     * Closes Mongoose and completely removes
     * temporary MongoDB when finished.
     */
    afterAll(async () => {
      await stopTestDatabase();
    });

    /*
     * Comprueba el flujo completo desde HTTP
     * hasta la persistencia real.
     *
     * Checks the complete flow from HTTP
     * through real persistence.
     */
    it("creates and persists a normalized Workspace / crea y persiste un Workspace normalizado", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      const accessToken = createTokenForRole({
        role: USER_ROLES.OWNER,

        userId,

        companyId,
      });

      const response = await request(app)
        .post("/api/workspaces")
        .set("Authorization", `Bearer ${accessToken}`)
        .send(
          createValidPayload({
            name: "  Talara ER-102  ",

            viewerState: createValidViewerState({
              verticalSectionDirection: "-10",
            }),
          }),
        );

      expect(response.statusCode).toBe(201);

      /*
       * Consulta directamente la base temporal
       * para confirmar la persistencia.
       *
       * Queries the temporary database directly
       * to confirm persistence.
       */
      const storedWorkspace = await Workspace.findOne({
        companyId,
      });

      expect(storedWorkspace).not.toBeNull();

      expect(await Workspace.countDocuments()).toBe(1);

      expect(storedWorkspace.name).toBe("Talara ER-102");

      /*
       * La dirección recibida como "-10"
       * debe persistirse normalizada como 350.
       *
       * The direction received as "-10"
       * must be persisted normalized as 350.
       */
      expect(storedWorkspace.viewerState.verticalSectionDirection).toBe(350);

      expect(storedWorkspace.companyId.toString()).toBe(companyId);

      expect(storedWorkspace.createdBy.toString()).toBe(userId);

      expect(storedWorkspace.updatedBy.toString()).toBe(userId);

      expect(storedWorkspace.schemaVersion).toBe(WORKSPACE_SCHEMA_VERSION);

      expect(storedWorkspace.coreVersion).toBe(WORKSPACE_CORE_VERSION);

      expect(storedWorkspace.isDeleted).toBe(false);

      expect(storedWorkspace.deletedAt).toBeNull();

      expect(storedWorkspace.deletedBy).toBeNull();

      expect(storedWorkspace.createdAt).toBeInstanceOf(Date);

      expect(storedWorkspace.updatedAt).toBeInstanceOf(Date);

      /*
       * La respuesta pública debe utilizar
       * el mismo documento persistido.
       *
       * The public response must use
       * the same persisted document.
       */
      expect(response.body.status).toBe("success");

      expect(response.body.data.workspace.id).toBe(
        storedWorkspace._id.toString(),
      );

      expect(response.body.data.workspace.name).toBe("Talara ER-102");

      expect(
        response.body.data.workspace.viewerState.verticalSectionDirection,
      ).toBe(350);

      /*
       * Los campos internos de eliminación lógica
       * no deben exponerse en la respuesta.
       *
       * Internal soft-deletion fields must not
       * be exposed in the response.
       */
      expect(response.body.data.workspace).not.toHaveProperty("isDeleted");

      expect(response.body.data.workspace).not.toHaveProperty("deletedAt");

      expect(response.body.data.workspace).not.toHaveProperty("deletedBy");
    });

    /*
     * Comprueba que un engineer también
     * pueda persistir un Workspace.
     *
     * Checks that an engineer can also
     * persist a Workspace.
     */
    it("allows an engineer to persist a Workspace / permite a un engineer persistir un Workspace", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      const accessToken = createTokenForRole({
        role: USER_ROLES.ENGINEER,

        userId,

        companyId,
      });

      const response = await request(app)
        .post("/api/workspaces")
        .set("Authorization", `Bearer ${accessToken}`)
        .send(
          createValidPayload({
            name: "Piura ER-205",
          }),
        );

      expect(response.statusCode).toBe(201);

      const storedWorkspace = await Workspace.findOne({
        name: "Piura ER-205",
      });

      expect(storedWorkspace).not.toBeNull();

      expect(storedWorkspace.companyId.toString()).toBe(companyId);

      expect(storedWorkspace.createdBy.toString()).toBe(userId);
    });

    /*
     * Comprueba que un viewer no pueda
     * guardar documentos en MongoDB.
     *
     * Checks that a viewer cannot
     * store documents in MongoDB.
     */
    it("does not persist a Workspace for a viewer / no persiste un Workspace para un viewer", async () => {
      const accessToken = createTokenForRole({
        role: USER_ROLES.VIEWER,
      });

      const response = await request(app)
        .post("/api/workspaces")
        .set("Authorization", `Bearer ${accessToken}`)
        .send(createValidPayload());

      expect(response.statusCode).toBe(403);

      expect(await Workspace.countDocuments()).toBe(0);
    });

    /*
     * Comprueba que datos técnicos inválidos
     * nunca lleguen a persistirse.
     *
     * Checks that invalid technical data
     * is never persisted.
     */
    it("does not persist invalid survey Date/Time values / no persiste valores inválidos de fecha y hora del survey", async () => {
      const accessToken = createTokenForRole({
        role: USER_ROLES.OWNER,
      });

      const response = await request(app)
        .post("/api/workspaces")
        .set("Authorization", `Bearer ${accessToken}`)
        .send(
          createValidPayload({
            viewerState: createValidViewerState({
              plannedSurveys: [
                createValidStation({
                  dateTime: "2026-07-30T15:30:00.4",
                }),

                createValidStation({
                  md: 1010,

                  dateTime: "2026-07-30T15:30:00.400",
                }),
              ],
            }),
          }),
        );

      expect(response.statusCode).toBe(422);

      expect(await Workspace.countDocuments()).toBe(0);
    });

    /*
     * Comprueba que el listado real:
     *
     * Checks that the real listing:
     *
     * - aísle los datos por empresa;
     * - isolate data by company;
     *
     * - excluya documentos eliminados;
     * - exclude deleted documents;
     *
     * - ordene por actualización descendente.
     * - sort by latest update first.
     */
    it("lists only active company Workspaces ordered by latest update / lista solamente los Workspaces activos de la empresa ordenados por la actualización más reciente", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      const otherCompanyId = createObjectIdString();

      /*
       * Workspace activo más antiguo
       * de la empresa autenticada.
       *
       * Older active Workspace
       * from the authenticated company.
       */
      const olderWorkspace = await createPersistedWorkspace({
        name: "Talara ER-102",

        companyId,

        userId,

        updatedAt: new Date("2026-08-01T15:00:00.000Z"),
      });

      /*
       * Workspace activo más reciente
       * de la empresa autenticada.
       *
       * Newer active Workspace
       * from the authenticated company.
       */
      const newerWorkspace = await createPersistedWorkspace({
        name: "Piura ER-205",

        companyId,

        userId,

        updatedAt: new Date("2026-08-03T14:30:00.000Z"),
      });

      /*
       * Este Workspace pertenece a la empresa,
       * pero fue eliminado lógicamente.
       *
       * This Workspace belongs to the company
       * but was soft-deleted.
       */
      await createPersistedWorkspace({
        name: "Deleted ER-300",

        companyId,

        userId,

        updatedAt: new Date("2026-08-03T16:00:00.000Z"),

        isDeleted: true,
      });

      /*
       * Este Workspace está activo, pero pertenece
       * a una empresa diferente.
       *
       * This Workspace is active but belongs
       * to a different company.
       */
      await createPersistedWorkspace({
        name: "Other Company ER-400",

        companyId: otherCompanyId,

        userId,

        updatedAt: new Date("2026-08-03T17:00:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.OWNER,

        userId,

        companyId,
      });

      const response = await request(app)
        .get("/api/workspaces")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(200);

      /*
       * Los cuatro documentos deben existir
       * realmente en MongoDB temporal.
       *
       * All four documents must actually exist
       * in temporary MongoDB.
       */
      expect(await Workspace.countDocuments()).toBe(4);

      /*
       * La respuesta solamente debe contener
       * los dos Workspaces activos de la empresa.
       *
       * The response must contain only
       * the company's two active Workspaces.
       */
      expect(response.body.data.workspaces).toHaveLength(2);

      expect(
        response.body.data.workspaces.map((workspace) => workspace.name),
      ).toEqual(["Piura ER-205", "Talara ER-102"]);

      /*
       * Confirma explícitamente el orden
       * descendente por updatedAt.
       *
       * Explicitly confirms descending
       * updatedAt ordering.
       */
      expect(
        response.body.data.workspaces.map((workspace) => workspace.id),
      ).toEqual([newerWorkspace._id.toString(), olderWorkspace._id.toString()]);

      expect(
        response.body.data.workspaces.every(
          (workspace) => workspace.companyId === companyId,
        ),
      ).toBe(true);

      /*
       * Los campos internos del soft delete
       * no deben exponerse públicamente.
       *
       * Internal soft-delete fields
       * must not be publicly exposed.
       */
      for (const workspace of response.body.data.workspaces) {
        expect(workspace).not.toHaveProperty("isDeleted");

        expect(workspace).not.toHaveProperty("deletedAt");

        expect(workspace).not.toHaveProperty("deletedBy");
      }
    });

    /*
     * Comprueba que un engineer pueda consultar
     * los Workspaces persistidos de su empresa.
     *
     * Checks that an engineer can retrieve
     * persisted Workspaces from their company.
     */
    it("allows an engineer to list persisted Workspaces / permite a un engineer listar Workspaces persistidos", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      await createPersistedWorkspace({
        name: "Engineer ER-501",

        companyId,

        userId,

        updatedAt: new Date("2026-08-03T15:00:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.ENGINEER,

        userId,

        companyId,
      });

      const response = await request(app)
        .get("/api/workspaces")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body).toMatchObject({
        status: "success",

        data: {
          workspaces: [
            {
              name: "Engineer ER-501",

              companyId,
            },
          ],
        },
      });
    });

    /*
     * Comprueba que un viewer pueda consultar
     * Workspaces sin modificarlos.
     *
     * Checks that a viewer can retrieve
     * Workspaces without modifying them.
     */
    it("allows a viewer to list persisted Workspaces / permite a un viewer listar Workspaces persistidos", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      const storedWorkspace = await createPersistedWorkspace({
        name: "Viewer ER-601",

        companyId,

        userId,

        updatedAt: new Date("2026-08-03T15:30:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.VIEWER,

        userId,

        companyId,
      });

      const response = await request(app)
        .get("/api/workspaces")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.data.workspaces).toHaveLength(1);

      expect(response.body.data.workspaces[0].id).toBe(
        storedWorkspace._id.toString(),
      );

      expect(response.body.data.workspaces[0].name).toBe("Viewer ER-601");

      /*
       * La consulta no debe alterar
       * el documento persistido.
       *
       * The query must not modify
       * the persisted document.
       */
      expect(
        await Workspace.countDocuments({
          companyId,

          isDeleted: false,
        }),
      ).toBe(1);
    });

    /*
     * Comprueba la recuperación real de un Workspace
     * activo perteneciente a la empresa autenticada.
     *
     * Checks the real retrieval of an active Workspace
     * belonging to the authenticated company.
     */
    it("retrieves a persisted company Workspace by ID / recupera un Workspace persistido de la empresa por ID", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      const storedWorkspace = await createPersistedWorkspace({
        name: "Retrieval ER-701",

        companyId,

        userId,

        updatedAt: new Date("2026-08-04T05:00:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.OWNER,

        userId,

        companyId,
      });

      const response = await request(app)
        .get(`/api/workspaces/${storedWorkspace._id.toString()}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.status).toBe("success");

      expect(response.body.data.workspace).toMatchObject({
        id: storedWorkspace._id.toString(),

        name: "Retrieval ER-701",

        companyId,

        createdBy: userId,

        updatedBy: userId,

        schemaVersion: WORKSPACE_SCHEMA_VERSION,

        coreVersion: WORKSPACE_CORE_VERSION,
      });

      expect(response.body.data.workspace.viewerState).toEqual(
        createValidViewerState(),
      );

      /*
       * Los campos internos del soft delete
       * no deben exponerse.
       *
       * Internal soft-delete fields
       * must not be exposed.
       */
      expect(response.body.data.workspace).not.toHaveProperty("isDeleted");

      expect(response.body.data.workspace).not.toHaveProperty("deletedAt");

      expect(response.body.data.workspace).not.toHaveProperty("deletedBy");
    });

    /*
     * Comprueba que un usuario no pueda conocer
     * si un Workspace pertenece a otra empresa.
     *
     * Checks that a user cannot discover whether
     * a Workspace belongs to another company.
     */
    it("returns HTTP 404 for a Workspace belonging to another company / devuelve HTTP 404 para un Workspace perteneciente a otra empresa", async () => {
      const userId = createObjectIdString();

      const ownerCompanyId = createObjectIdString();

      const otherCompanyId = createObjectIdString();

      const storedWorkspace = await createPersistedWorkspace({
        name: "Other Company ER-801",

        companyId: otherCompanyId,

        userId,

        updatedAt: new Date("2026-08-04T05:10:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.OWNER,

        userId,

        companyId: ownerCompanyId,
      });

      const response = await request(app)
        .get(`/api/workspaces/${storedWorkspace._id.toString()}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(404);

      expect(response.body).toEqual({
        status: "error",

        code: "WORKSPACE_NOT_FOUND",

        message: "The Workspace was not found.",
      });

      /*
       * El documento continúa existiendo,
       * pero permanece aislado por companyId.
       *
       * The document still exists but remains
       * isolated by companyId.
       */
      expect(await Workspace.findById(storedWorkspace._id)).not.toBeNull();
    });

    /*
     * Comprueba que un Workspace eliminado
     * lógicamente no pueda recuperarse.
     *
     * Checks that a soft-deleted Workspace
     * cannot be retrieved.
     */
    it("returns HTTP 404 for a soft-deleted Workspace / devuelve HTTP 404 para un Workspace eliminado lógicamente", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      const storedWorkspace = await createPersistedWorkspace({
        name: "Deleted Retrieval ER-901",

        companyId,

        userId,

        updatedAt: new Date("2026-08-04T05:20:00.000Z"),

        isDeleted: true,
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.VIEWER,

        userId,

        companyId,
      });

      const response = await request(app)
        .get(`/api/workspaces/${storedWorkspace._id.toString()}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(404);

      expect(response.body).toEqual({
        status: "error",

        code: "WORKSPACE_NOT_FOUND",

        message: "The Workspace was not found.",
      });

      /*
       * El documento eliminado continúa persistido
       * para auditoría y recuperación futura.
       *
       * The deleted document remains persisted
       * for auditing and possible future recovery.
       */
      const deletedWorkspace = await Workspace.findById(storedWorkspace._id);

      expect(deletedWorkspace).not.toBeNull();

      expect(deletedWorkspace.isDeleted).toBe(true);
    });

    /*
     * Comprueba la actualización real de un Workspace
     * y la normalización de los datos recibidos.
     *
     * Checks the real update of a Workspace
     * and normalization of submitted data.
     */
    it("updates and persists normalized Workspace data / actualiza y persiste datos normalizados del Workspace", async () => {
      const createdBy = createObjectIdString();

      const updatedBy = createObjectIdString();

      const companyId = createObjectIdString();

      const storedWorkspace = await createPersistedWorkspace({
        name: "Talara ER-102",

        companyId,

        userId: createdBy,

        updatedAt: new Date("2026-08-04T05:30:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.OWNER,

        userId: updatedBy,

        companyId,
      });

      const response = await request(app)
        .patch(`/api/workspaces/${storedWorkspace._id.toString()}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          name: "  Talara ER-102 Updated  ",

          viewerState: createValidViewerState({
            verticalSectionDirection: "-10",
          }),
        });

      expect(response.statusCode).toBe(200);

      /*
       * Consulta directamente MongoDB para confirmar
       * que la modificación fue persistida.
       *
       * Queries MongoDB directly to confirm
       * that the modification was persisted.
       */
      const updatedWorkspace = await Workspace.findById(storedWorkspace._id);

      expect(updatedWorkspace).not.toBeNull();

      expect(updatedWorkspace.name).toBe("Talara ER-102 Updated");

      expect(updatedWorkspace.viewerState.verticalSectionDirection).toBe(350);

      /*
       * createdBy debe conservarse y updatedBy
       * debe registrar al usuario actual.
       *
       * createdBy must remain unchanged and updatedBy
       * must record the current user.
       */
      expect(updatedWorkspace.createdBy.toString()).toBe(createdBy);

      expect(updatedWorkspace.updatedBy.toString()).toBe(updatedBy);

      expect(updatedWorkspace.companyId.toString()).toBe(companyId);

      expect(updatedWorkspace.schemaVersion).toBe(WORKSPACE_SCHEMA_VERSION);

      expect(updatedWorkspace.coreVersion).toBe(WORKSPACE_CORE_VERSION);

      expect(updatedWorkspace.isDeleted).toBe(false);

      /*
       * La respuesta pública debe reflejar
       * el documento actualizado.
       *
       * The public response must reflect
       * the updated document.
       */
      expect(response.body.data.workspace).toMatchObject({
        id: storedWorkspace._id.toString(),

        name: "Talara ER-102 Updated",

        companyId,

        createdBy,

        updatedBy,

        viewerState: {
          verticalSectionDirection: 350,
        },
      });

      expect(response.body.data.workspace).not.toHaveProperty("isDeleted");

      expect(response.body.data.workspace).not.toHaveProperty("deletedAt");

      expect(response.body.data.workspace).not.toHaveProperty("deletedBy");
    });

    /*
     * Comprueba que un engineer pueda persistir
     * una actualización parcial del nombre.
     *
     * Checks that an engineer can persist
     * a partial name update.
     */
    it("allows an engineer to persist a Workspace update / permite a un engineer persistir una actualización del Workspace", async () => {
      const createdBy = createObjectIdString();

      const engineerId = createObjectIdString();

      const companyId = createObjectIdString();

      const storedWorkspace = await createPersistedWorkspace({
        name: "Piura ER-205",

        companyId,

        userId: createdBy,

        updatedAt: new Date("2026-08-04T05:40:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.ENGINEER,

        userId: engineerId,

        companyId,
      });

      const response = await request(app)
        .patch(`/api/workspaces/${storedWorkspace._id.toString()}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          name: "Piura ER-205 Updated",
        });

      expect(response.statusCode).toBe(200);

      const updatedWorkspace = await Workspace.findById(storedWorkspace._id);

      expect(updatedWorkspace.name).toBe("Piura ER-205 Updated");

      expect(updatedWorkspace.updatedBy.toString()).toBe(engineerId);

      /*
       * Una actualización solamente del nombre
       * debe conservar el estado del Viewer.
       *
       * A name-only update must preserve
       * the Viewer state.
       */
      expect(updatedWorkspace.viewerState.toObject()).toEqual(
        expect.objectContaining(createValidViewerState()),
      );
    });

    /*
     * Comprueba que un viewer no pueda modificar
     * un Workspace persistido.
     *
     * Checks that a viewer cannot modify
     * a persisted Workspace.
     */
    it("does not update a Workspace for a viewer / no actualiza un Workspace para un viewer", async () => {
      const userId = createObjectIdString();

      const companyId = createObjectIdString();

      const storedWorkspace = await createPersistedWorkspace({
        name: "Viewer Protected ER-301",

        companyId,

        userId,

        updatedAt: new Date("2026-08-04T05:50:00.000Z"),
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.VIEWER,

        userId,

        companyId,
      });

      const response = await request(app)
        .patch(`/api/workspaces/${storedWorkspace._id.toString()}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          name: "Unauthorized Update",
        });

      expect(response.statusCode).toBe(403);

      const unchangedWorkspace = await Workspace.findById(storedWorkspace._id);

      expect(unchangedWorkspace.name).toBe("Viewer Protected ER-301");

      expect(unchangedWorkspace.updatedBy.toString()).toBe(userId);
    });

    /*
     * Comprueba que la actualización mantenga
     * el aislamiento empresarial y el soft delete.
     *
     * Checks that updates preserve company
     * isolation and soft deletion.
     */
    it("returns HTTP 404 for unavailable Workspaces during update / devuelve HTTP 404 para Workspaces no disponibles durante la actualización", async () => {
      const userId = createObjectIdString();

      const authenticatedCompanyId = createObjectIdString();

      const otherCompanyId = createObjectIdString();

      const otherCompanyWorkspace = await createPersistedWorkspace({
        name: "Other Company ER-401",

        companyId: otherCompanyId,

        userId,

        updatedAt: new Date("2026-08-04T06:00:00.000Z"),
      });

      const deletedWorkspace = await createPersistedWorkspace({
        name: "Deleted ER-402",

        companyId: authenticatedCompanyId,

        userId,

        updatedAt: new Date("2026-08-04T06:10:00.000Z"),

        isDeleted: true,
      });

      const accessToken = createTokenForRole({
        role: USER_ROLES.OWNER,

        userId,

        companyId: authenticatedCompanyId,
      });

      const unavailableWorkspaces = [otherCompanyWorkspace, deletedWorkspace];

      for (const workspace of unavailableWorkspaces) {
        const response = await request(app)
          .patch(`/api/workspaces/${workspace._id.toString()}`)
          .set("Authorization", `Bearer ${accessToken}`)
          .send({
            name: "Blocked Update",
          });

        expect(response.statusCode).toBe(404);

        expect(response.body).toEqual({
          status: "error",

          code: "WORKSPACE_NOT_FOUND",

          message: "The Workspace was not found.",
        });
      }

      /*
       * Ninguno de los dos documentos
       * debe haber sido modificado.
       *
       * Neither document
       * must have been modified.
       */
      const unchangedOtherWorkspace = await Workspace.findById(
        otherCompanyWorkspace._id,
      );

      const unchangedDeletedWorkspace = await Workspace.findById(
        deletedWorkspace._id,
      );

      expect(unchangedOtherWorkspace.name).toBe("Other Company ER-401");

      expect(unchangedDeletedWorkspace.name).toBe("Deleted ER-402");

      expect(unchangedDeletedWorkspace.isDeleted).toBe(true);
    });
    
  },
);
