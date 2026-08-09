import {
  Types,
} from "mongoose";

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  PROJECT_SCHEMA_VERSION,
} from "../../src/modules/projects/project.constants.js";

import Project from "../../src/modules/projects/project.model.js";

import {
  createProject,
  getProjectById,
  listProjects,
  updateProject,
} from "../../src/modules/projects/project.service.js";

/*
 * Crea un sistema de referencia
 * geográfica válido reutilizable.
 *
 * Creates a reusable valid
 * geographic reference system.
 */
function createValidGeographicReferenceSystem(
  overrides = {},
) {
  return {
    geodeticSystem:
      "Flat Earth",

    geodeticDatum:
      "WGS 1984",

    mapZone:
      "17S",

    ...overrides,
  };
}

/*
 * Crea una entrada válida para
 * el servicio createProject().
 *
 * Creates valid input for
 * the createProject() service.
 */
function createValidInput(
  overrides = {},
) {
  return {
    name:
      "Talara 2026",

    geographicReferenceSystem:
      createValidGeographicReferenceSystem(),

    companyId:
      new Types.ObjectId()
        .toString(),

    createdBy:
      new Types.ObjectId()
        .toString(),

    ...overrides,
  };
}

/*
 * Crea la representación pública esperada
 * de un Project almacenado.
 *
 * Creates the expected public representation
 * of a stored Project.
 */
function createPublicProjectExpectation(
  project,
) {
  return {
    id:
      project._id.toString(),

    name:
      project.name,

    companyId:
      project.companyId.toString(),

    geographicReferenceSystem:
      project.geographicReferenceSystem,

    createdBy:
      project.createdBy.toString(),

    updatedBy:
      project.updatedBy.toString(),

    schemaVersion:
      project.schemaVersion,

    createdAt:
      project.createdAt,

    updatedAt:
      project.updatedAt,
  };
}

/*
 * Crea un documento simulado devuelto
 * por Project.create().
 *
 * Creates a mocked document returned
 * by Project.create().
 */
function createStoredProject({
  name,
  geographicReferenceSystem,
  companyId,
  createdBy,
}) {
  return {
    _id:
      new Types.ObjectId(),

    name,

    geographicReferenceSystem,

    companyId:
      new Types.ObjectId(
        companyId.toString(),
      ),

    createdBy:
      new Types.ObjectId(
        createdBy.toString(),
      ),

    updatedBy:
      new Types.ObjectId(
        createdBy.toString(),
      ),

    schemaVersion:
      PROJECT_SCHEMA_VERSION,

    isDeleted:
      false,

    deletedAt:
      null,

    deletedBy:
      null,

    createdAt:
      new Date(
        "2026-08-08T18:00:00.000Z",
      ),

    updatedAt:
      new Date(
        "2026-08-08T18:00:00.000Z",
      ),
  };
}

/*
 * Captura el error generado por una
 * operación asíncrona.
 *
 * Captures the error generated
 * by an asynchronous operation.
 */
async function captureAsyncError(
  operation,
) {
  try {
    await operation();

    return null;
  } catch (error) {
    return error;
  }
}

/*
 * Pruebas del servicio encargado
 * de crear Projects.
 *
 * Tests for the service responsible
 * for creating Projects.
 */
describe(
  "Create Project service / Servicio de creación de Project",
  () => {
    /*
     * Restaura todos los mocks después
     * de cada prueba.
     *
     * Restores every mock after
     * each test.
     */
    afterEach(
      () => {
        vi.restoreAllMocks();
      },
    );

    /*
     * Comprueba la creación completa,
     * normalización y respuesta pública.
     *
     * Checks complete creation,
     * normalization, and public response.
     */
    it(
      "creates a normalized Project and returns public data / crea un Project normalizado y devuelve datos públicos",
      async () => {
        const input =
          createValidInput({
            name:
              "  Talara 2026  ",

            geographicReferenceSystem:
              createValidGeographicReferenceSystem({
                geodeticSystem:
                  "  Flat Earth  ",

                geodeticDatum:
                  "  WGS 1984  ",

                mapZone:
                  "  17S  ",
              }),
          });

        const normalizedGeographicReferenceSystem = {
          geodeticSystem:
            "Flat Earth",

          geodeticDatum:
            "WGS 1984",

          mapZone:
            "17S",
        };

        const storedProject =
          createStoredProject({
            name:
              "Talara 2026",

            geographicReferenceSystem:
              normalizedGeographicReferenceSystem,

            companyId:
              input.companyId,

            createdBy:
              input.createdBy,
          });

        const createSpy =
          vi
            .spyOn(
              Project,
              "create",
            )
            .mockResolvedValue(
              storedProject,
            );

        const result =
          await createProject(
            input,
          );

        /*
         * El modelo recibe únicamente
         * datos validados y normalizados.
         *
         * The model receives only
         * validated and normalized data.
         */
        expect(
          createSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          createSpy,
        ).toHaveBeenCalledWith({
          name:
            "Talara 2026",

          geographicReferenceSystem:
            normalizedGeographicReferenceSystem,

          companyId:
            input.companyId,

          createdBy:
            input.createdBy,

          updatedBy:
            input.createdBy,
        });

        /*
         * La respuesta pública contiene
         * únicamente los datos permitidos.
         *
         * The public response contains
         * only the allowed data.
         */
        expect(
          result,
        ).toEqual({
          id:
            storedProject
              ._id
              .toString(),

          name:
            "Talara 2026",

          companyId:
            input.companyId,

          geographicReferenceSystem:
            normalizedGeographicReferenceSystem,

          createdBy:
            input.createdBy,

          updatedBy:
            input.createdBy,

          schemaVersion:
            PROJECT_SCHEMA_VERSION,

          createdAt:
            storedProject.createdAt,

          updatedAt:
            storedProject.updatedAt,
        });

        /*
         * Los campos de eliminación lógica
         * no se exponen al cliente.
         *
         * Soft-deletion fields are not
         * exposed to the client.
         */
        expect(
          result,
        ).not.toHaveProperty(
          "isDeleted",
        );

        expect(
          result,
        ).not.toHaveProperty(
          "deletedAt",
        );

        expect(
          result,
        ).not.toHaveProperty(
          "deletedBy",
        );
      },
    );

    /*
     * Comprueba que el servicio acepte
     * ObjectId como objeto además de texto.
     *
     * Checks that the service accepts
     * ObjectId as an object as well as text.
     */
    it(
      "accepts ObjectId objects for authenticated identity / acepta objetos ObjectId para la identidad autenticada",
      async () => {
        const companyId =
          new Types.ObjectId();

        const createdBy =
          new Types.ObjectId();

        const input =
          createValidInput({
            companyId,

            createdBy,
          });

        const storedProject =
          createStoredProject({
            name:
              input.name,

            geographicReferenceSystem:
              input
                .geographicReferenceSystem,

            companyId,

            createdBy,
          });

        const createSpy =
          vi
            .spyOn(
              Project,
              "create",
            )
            .mockResolvedValue(
              storedProject,
            );

        const result =
          await createProject(
            input,
          );

        expect(
          createSpy,
        ).toHaveBeenCalledWith({
          name:
            input.name,

          geographicReferenceSystem:
            input
              .geographicReferenceSystem,

          companyId:
            companyId.toString(),

          createdBy:
            createdBy.toString(),

          updatedBy:
            createdBy.toString(),
        });

        expect(
          result.companyId,
        ).toBe(
          companyId.toString(),
        );

        expect(
          result.createdBy,
        ).toBe(
          createdBy.toString(),
        );
      },
    );

    /*
     * Comprueba que una empresa válida
     * sea obligatoria.
     *
     * Checks that a valid company
     * is required.
     */
    it(
      "rejects a missing company membership / rechaza una empresa faltante",
      async () => {
        const createSpy =
          vi.spyOn(
            Project,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createProject(
                createValidInput({
                  companyId:
                    undefined,
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(403);

        expect(
          error.code,
        ).toBe(
          "COMPANY_MEMBERSHIP_REQUIRED",
        );

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que companyId inválido
     * también sea rechazado.
     *
     * Checks that an invalid companyId
     * is also rejected.
     */
    it(
      "rejects an invalid company membership / rechaza una empresa inválida",
      async () => {
        const createSpy =
          vi.spyOn(
            Project,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createProject(
                createValidInput({
                  companyId:
                    "invalid-company-id",
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(403);

        expect(
          error.code,
        ).toBe(
          "COMPANY_MEMBERSHIP_REQUIRED",
        );

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el usuario autenticado
     * sea obligatorio.
     *
     * Checks that an authenticated user
     * is required.
     */
    it(
      "rejects a missing authenticated user / rechaza un usuario autenticado faltante",
      async () => {
        const createSpy =
          vi.spyOn(
            Project,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createProject(
                createValidInput({
                  createdBy:
                    undefined,
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(401);

        expect(
          error.code,
        ).toBe(
          "AUTHENTICATION_REQUIRED",
        );

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un identificador
     * de usuario inválido sea rechazado.
     *
     * Checks that an invalid
     * user identifier is rejected.
     */
    it(
      "rejects an invalid authenticated user / rechaza un usuario autenticado inválido",
      async () => {
        const createSpy =
          vi.spyOn(
            Project,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createProject(
                createValidInput({
                  createdBy:
                    "invalid-user-id",
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(401);

        expect(
          error.code,
        ).toBe(
          "AUTHENTICATION_REQUIRED",
        );

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que datos inválidos
     * del Project sean rechazados.
     *
     * Checks that invalid Project
     * data is rejected.
     */
    it(
      "rejects invalid Project data / rechaza datos inválidos de Project",
      async () => {
        const createSpy =
          vi.spyOn(
            Project,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createProject(
                createValidInput({
                  name:
                    " ",

                  geographicReferenceSystem: {
                    geodeticSystem:
                      "",

                    geodeticDatum:
                      "",
                  },
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(400);

        expect(
          error.code,
        ).toBe(
          "INVALID_PROJECT_DATA",
        );

        expect(
          error.details,
        ).toBeDefined();

        expect(
          Array.isArray(
            error.details,
          ),
        ).toBe(true);

        expect(
          error.details.length,
        ).toBeGreaterThan(0);

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los errores de validación
     * indiquen el campo correspondiente.
     *
     * Checks that validation errors
     * identify the corresponding field.
     */
    it(
      "returns readable validation details / devuelve detalles legibles de validación",
      async () => {
        const error =
          await captureAsyncError(
            () =>
              createProject(
                createValidInput({
                  name:
                    "",
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.details,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field:
                "name",

              message:
                expect.any(
                  String,
                ),
            }),
          ]),
        );
      },
    );
  },
);


/*
 * Pruebas del servicio encargado
 * de listar Projects.
 *
 * Tests for the service responsible
 * for listing Projects.
 */
describe(
  "List Project service / Servicio de listado de Project",
  () => {
    /*
     * Restaura todos los mocks después
     * de cada prueba.
     *
     * Restores every mock after
     * each test.
     */
    afterEach(
      () => {
        vi.restoreAllMocks();
      },
    );

    /*
     * Comprueba que solamente se consulten
     * Projects activos de la empresa autenticada.
     *
     * Checks that only active Projects
     * from the authenticated company are queried.
     */
    it(
      "lists Projects from the authenticated company / lista Projects de la empresa autenticada",
      async () => {
        const companyId =
          new Types.ObjectId()
            .toString();

        const createdBy =
          new Types.ObjectId()
            .toString();

        const storedProjects = [
          createStoredProject({
            name:
              "Talara 2026",

            geographicReferenceSystem:
              createValidGeographicReferenceSystem(),

            companyId,

            createdBy,
          }),

          createStoredProject({
            name:
              "Lobitos 2026",

            geographicReferenceSystem:
              createValidGeographicReferenceSystem({
                mapZone:
                  "17S",
              }),

            companyId,

            createdBy,
          }),
        ];

        /*
         * Simula:
         *
         * Project.find(...).sort(...)
         */
        const sortMock =
          vi.fn()
            .mockResolvedValue(
              storedProjects,
            );

        const findSpy =
          vi
            .spyOn(
              Project,
              "find",
            )
            .mockReturnValue({
              sort:
                sortMock,
            });

        const result =
          await listProjects({
            companyId,
          });

        expect(
          findSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          findSpy,
        ).toHaveBeenCalledWith({
          companyId,

          isDeleted:
            false,
        });

        expect(
          sortMock,
        ).toHaveBeenCalledWith({
          updatedAt:
            -1,
        });

        expect(
          result,
        ).toHaveLength(
          2,
        );

        expect(
          result[0],
        ).toEqual(
          createPublicProjectExpectation(
            storedProjects[0],
          ),
        );

        expect(
          result[1],
        ).toEqual(
          createPublicProjectExpectation(
            storedProjects[1],
          ),
        );
      },
    );

    /*
     * Comprueba que una empresa sin Projects
     * reciba una lista vacía.
     *
     * Checks that a company without Projects
     * receives an empty list.
     */
    it(
      "returns an empty list when no Projects exist / devuelve una lista vacía cuando no existen Projects",
      async () => {
        const companyId =
          new Types.ObjectId()
            .toString();

        const sortMock =
          vi.fn()
            .mockResolvedValue(
              [],
            );

        vi
          .spyOn(
            Project,
            "find",
          )
          .mockReturnValue({
            sort:
              sortMock,
          });

        const result =
          await listProjects({
            companyId,
          });

        expect(
          result,
        ).toEqual(
          [],
        );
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
      "rejects a missing company membership when listing / rechaza una empresa faltante al listar",
      async () => {
        const findSpy =
          vi.spyOn(
            Project,
            "find",
          );

        const error =
          await captureAsyncError(
            () =>
              listProjects({
                companyId:
                  undefined,
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(403);

        expect(
          error.code,
        ).toBe(
          "COMPANY_MEMBERSHIP_REQUIRED",
        );

        expect(
          findSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un companyId
     * inválido sea rechazado.
     *
     * Checks that an invalid companyId
     * is rejected.
     */
    it(
      "rejects an invalid company membership when listing / rechaza una empresa inválida al listar",
      async () => {
        const findSpy =
          vi.spyOn(
            Project,
            "find",
          );

        const error =
          await captureAsyncError(
            () =>
              listProjects({
                companyId:
                  "invalid-company-id",
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(403);

        expect(
          error.code,
        ).toBe(
          "COMPANY_MEMBERSHIP_REQUIRED",
        );

        expect(
          findSpy,
        ).not.toHaveBeenCalled();
      },
    );
  },
);

/*
 * Pruebas del servicio encargado
 * de recuperar un Project por ID.
 *
 * Tests for the service responsible
 * for retrieving a Project by ID.
 */
describe(
  "Get Project by ID service / Servicio de recuperación de Project por ID",
  () => {
    /*
     * Restaura todos los mocks después
     * de cada prueba.
     *
     * Restores every mock after
     * each test.
     */
    afterEach(
      () => {
        vi.restoreAllMocks();
      },
    );

    /*
     * Comprueba que un Project activo
     * de la empresa autenticada sea recuperado.
     *
     * Checks that an active Project
     * from the authenticated company is retrieved.
     */
    it(
      "retrieves a Project from the authenticated company / recupera un Project de la empresa autenticada",
      async () => {
        const companyId =
          new Types.ObjectId()
            .toString();

        const projectId =
          new Types.ObjectId()
            .toString();

        const createdBy =
          new Types.ObjectId()
            .toString();

        const storedProject =
          createStoredProject({
            name:
              "Talara 2026",

            geographicReferenceSystem:
              createValidGeographicReferenceSystem(),

            companyId,

            createdBy,
          });

        /*
         * Fuerza el ID simulado para que coincida
         * con el Project solicitado.
         *
         * Forces the mocked ID to match
         * the requested Project.
         */
        storedProject._id =
          new Types.ObjectId(
            projectId,
          );

        const execMock =
          vi.fn()
            .mockResolvedValue(
              storedProject,
            );

        const findOneSpy =
          vi
            .spyOn(
              Project,
              "findOne",
            )
            .mockReturnValue({
              exec:
                execMock,
            });

        const result =
          await getProjectById({
            projectId,

            companyId,
          });

        expect(
          findOneSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          findOneSpy,
        ).toHaveBeenCalledWith({
          _id:
            projectId,

          companyId,

          isDeleted:
            false,
        });

        expect(
          execMock,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          result,
        ).toEqual(
          createPublicProjectExpectation(
            storedProject,
          ),
        );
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
      "rejects a missing company membership when retrieving / rechaza una empresa faltante al recuperar",
      async () => {
        const findOneSpy =
          vi.spyOn(
            Project,
            "findOne",
          );

        const error =
          await captureAsyncError(
            () =>
              getProjectById({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  undefined,
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(403);

        expect(
          error.code,
        ).toBe(
          "COMPANY_MEMBERSHIP_REQUIRED",
        );

        expect(
          findOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que companyId inválido
     * sea rechazado.
     *
     * Checks that an invalid companyId
     * is rejected.
     */
    it(
      "rejects an invalid company membership when retrieving / rechaza una empresa inválida al recuperar",
      async () => {
        const findOneSpy =
          vi.spyOn(
            Project,
            "findOne",
          );

        const error =
          await captureAsyncError(
            () =>
              getProjectById({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  "invalid-company-id",
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(403);

        expect(
          error.code,
        ).toBe(
          "COMPANY_MEMBERSHIP_REQUIRED",
        );

        expect(
          findOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que projectId inválido
     * sea rechazado antes de consultar MongoDB.
     *
     * Checks that an invalid projectId
     * is rejected before querying MongoDB.
     */
    it(
      "rejects an invalid Project identifier / rechaza un identificador de Project inválido",
      async () => {
        const findOneSpy =
          vi.spyOn(
            Project,
            "findOne",
          );

        const error =
          await captureAsyncError(
            () =>
              getProjectById({
                projectId:
                  "invalid-project-id",

                companyId:
                  new Types.ObjectId()
                    .toString(),
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(400);

        expect(
          error.code,
        ).toBe(
          "INVALID_PROJECT_ID",
        );

        expect(
          findOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que Project inexistente,
     * eliminado o perteneciente a otra empresa
     * produzca la misma respuesta 404.
     *
     * Checks that a missing, deleted,
     * or cross-company Project produces
     * the same 404 response.
     */
    it(
      "returns not found when the Project is unavailable / devuelve no encontrado cuando el Project no está disponible",
      async () => {
        const execMock =
          vi.fn()
            .mockResolvedValue(
              null,
            );

        vi
          .spyOn(
            Project,
            "findOne",
          )
          .mockReturnValue({
            exec:
              execMock,
          });

        const error =
          await captureAsyncError(
            () =>
              getProjectById({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(404);

        expect(
          error.code,
        ).toBe(
          "PROJECT_NOT_FOUND",
        );
      },
    );
  },
);

/*
 * Pruebas del servicio encargado
 * de actualizar un Project.
 *
 * Tests for the service responsible
 * for updating a Project.
 */
describe(
  "Update Project service / Servicio de actualización de Project",
  () => {
    /*
     * Restaura todos los mocks después
     * de cada prueba.
     *
     * Restores every mock after
     * each test.
     */
    afterEach(
      () => {
        vi.restoreAllMocks();
      },
    );

    /*
     * Comprueba una actualización válida
     * del nombre de Project.
     *
     * Checks a valid Project
     * name update.
     */
    it(
      "updates a Project and returns public data / actualiza un Project y devuelve datos públicos",
      async () => {
        const companyId =
          new Types.ObjectId()
            .toString();

        const projectId =
          new Types.ObjectId()
            .toString();

        const updatedBy =
          new Types.ObjectId()
            .toString();

        const createdBy =
          new Types.ObjectId()
            .toString();

        const storedProject =
          createStoredProject({
            name:
              "Talara 2026 Updated",

            geographicReferenceSystem:
              createValidGeographicReferenceSystem(),

            companyId,

            createdBy,
          });

        storedProject._id =
          new Types.ObjectId(
            projectId,
          );

        storedProject.updatedBy =
          new Types.ObjectId(
            updatedBy,
          );

        const execMock =
          vi.fn()
            .mockResolvedValue(
              storedProject,
            );

        const findOneAndUpdateSpy =
          vi
            .spyOn(
              Project,
              "findOneAndUpdate",
            )
            .mockReturnValue({
              exec:
                execMock,
            });

        const result =
          await updateProject({
            projectId,

            companyId,

            updatedBy,

            updates: {
              name:
                "  Talara 2026 Updated  ",
            },
          });

        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenCalledWith(
          {
            _id:
              projectId,

            companyId,

            isDeleted:
              false,
          },
          {
            $set: {
              name:
                "Talara 2026 Updated",

              updatedBy,
            },
          },
          {
            returnDocument:
              "after",

            runValidators:
              true,
          },
        );

        expect(
          execMock,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          result,
        ).toEqual(
          createPublicProjectExpectation(
            storedProject,
          ),
        );
      },
    );

    /*
     * Comprueba que companyId
     * sea obligatorio al actualizar.
     *
     * Checks that companyId
     * is required when updating.
     */
    it(
      "rejects a missing company membership when updating / rechaza una empresa faltante al actualizar",
      async () => {
        const updateSpy =
          vi.spyOn(
            Project,
            "findOneAndUpdate",
          );

        const error =
          await captureAsyncError(
            () =>
              updateProject({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  undefined,

                updatedBy:
                  new Types.ObjectId()
                    .toString(),

                updates: {
                  name:
                    "Talara Updated",
                },
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(403);

        expect(
          error.code,
        ).toBe(
          "COMPANY_MEMBERSHIP_REQUIRED",
        );

        expect(
          updateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que updatedBy
     * sea obligatorio.
     *
     * Checks that updatedBy
     * is required.
     */
    it(
      "rejects a missing authenticated user when updating / rechaza un usuario autenticado faltante al actualizar",
      async () => {
        const updateSpy =
          vi.spyOn(
            Project,
            "findOneAndUpdate",
          );

        const error =
          await captureAsyncError(
            () =>
              updateProject({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),

                updatedBy:
                  undefined,

                updates: {
                  name:
                    "Talara Updated",
                },
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(401);

        expect(
          error.code,
        ).toBe(
          "AUTHENTICATION_REQUIRED",
        );

        expect(
          updateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que projectId inválido
     * sea rechazado.
     *
     * Checks that an invalid projectId
     * is rejected.
     */
    it(
      "rejects an invalid Project identifier when updating / rechaza un identificador inválido al actualizar",
      async () => {
        const updateSpy =
          vi.spyOn(
            Project,
            "findOneAndUpdate",
          );

        const error =
          await captureAsyncError(
            () =>
              updateProject({
                projectId:
                  "invalid-project-id",

                companyId:
                  new Types.ObjectId()
                    .toString(),

                updatedBy:
                  new Types.ObjectId()
                    .toString(),

                updates: {
                  name:
                    "Talara Updated",
                },
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(400);

        expect(
          error.code,
        ).toBe(
          "INVALID_PROJECT_ID",
        );

        expect(
          updateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un PATCH vacío
     * sea rechazado por Zod.
     *
     * Checks that an empty PATCH
     * is rejected by Zod.
     */
    it(
      "rejects an empty Project update / rechaza una actualización vacía de Project",
      async () => {
        const updateSpy =
          vi.spyOn(
            Project,
            "findOneAndUpdate",
          );

        const error =
          await captureAsyncError(
            () =>
              updateProject({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),

                updatedBy:
                  new Types.ObjectId()
                    .toString(),

                updates:
                  {},
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(400);

        expect(
          error.code,
        ).toBe(
          "INVALID_PROJECT_DATA",
        );

        expect(
          updateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que campos controlados
     * por el backend sean rechazados.
     *
     * Checks that backend-controlled
     * fields are rejected.
     */
    it(
      "rejects backend-controlled fields when updating / rechaza campos controlados por el backend al actualizar",
      async () => {
        const updateSpy =
          vi.spyOn(
            Project,
            "findOneAndUpdate",
          );

        const error =
          await captureAsyncError(
            () =>
              updateProject({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),

                updatedBy:
                  new Types.ObjectId()
                    .toString(),

                updates: {
                  name:
                    "Talara Updated",

                  companyId:
                    new Types.ObjectId()
                      .toString(),
                },
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(400);

        expect(
          error.code,
        ).toBe(
          "INVALID_PROJECT_DATA",
        );

        expect(
          updateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el sistema geográfico
     * deba enviarse completo.
     *
     * Checks that the geographic reference
     * system must be submitted completely.
     */
    it(
      "rejects an incomplete geographic reference update / rechaza una actualización geográfica incompleta",
      async () => {
        const updateSpy =
          vi.spyOn(
            Project,
            "findOneAndUpdate",
          );

        const error =
          await captureAsyncError(
            () =>
              updateProject({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),

                updatedBy:
                  new Types.ObjectId()
                    .toString(),

                updates: {
                  geographicReferenceSystem: {
                    geodeticDatum:
                      "WGS 1984",
                  },
                },
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(400);

        expect(
          error.code,
        ).toBe(
          "INVALID_PROJECT_DATA",
        );

        expect(
          updateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que Project inexistente,
     * eliminado o de otra empresa
     * produzca el mismo 404.
     *
     * Checks that a missing, deleted,
     * or cross-company Project produces
     * the same 404.
     */
    it(
      "returns not found when the Project cannot be updated / devuelve no encontrado cuando el Project no puede actualizarse",
      async () => {
        const execMock =
          vi.fn()
            .mockResolvedValue(
              null,
            );

        vi
          .spyOn(
            Project,
            "findOneAndUpdate",
          )
          .mockReturnValue({
            exec:
              execMock,
          });

        const error =
          await captureAsyncError(
            () =>
              updateProject({
                projectId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),

                updatedBy:
                  new Types.ObjectId()
                    .toString(),

                updates: {
                  name:
                    "Talara Updated",
                },
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error.statusCode,
        ).toBe(404);

        expect(
          error.code,
        ).toBe(
          "PROJECT_NOT_FOUND",
        );
      },
    );
  },
);