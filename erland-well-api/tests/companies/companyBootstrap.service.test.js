import mongoose, { Types } from "mongoose";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el servicio de contraseñas
 * para evitar ejecutar bcrypt.
 *
 * Mocks the password service
 * to avoid running bcrypt.
 */
vi.mock(
  "../../src/modules/auth/password.service.js",
  () => ({
    hashPassword: vi.fn(),
  }),
);

import {
  hashPassword,
} from "../../src/modules/auth/password.service.js";

import Company from "../../src/modules/companies/company.model.js";

import {
  bootstrapCompanyOwner,
} from "../../src/modules/companies/companyBootstrap.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

import User from "../../src/modules/users/user.model.js";

/*
 * Valores fijos utilizados
 * durante las pruebas.
 *
 * Fixed values used
 * during the tests.
 */
const VALID_PASSWORD =
  "SecurePassword#2026";

const TEST_PASSWORD_HASH =
  "$2b$12$test-password-hash";

/*
 * Crea una sesión simulada
 * de MongoDB.
 *
 * Creates a mocked
 * MongoDB session.
 */
function mockMongoSession() {
  const session = {
    withTransaction: vi.fn(
      async (callback) => callback(),
    ),

    endSession: vi.fn()
      .mockResolvedValue(undefined),
  };

  const startSessionSpy = vi
    .spyOn(
      mongoose,
      "startSession",
    )
    .mockResolvedValue(session);

  return {
    session,
    startSessionSpy,
  };
}

/*
 * Simula una consulta Mongoose
 * con session() y exec().
 *
 * Mocks a Mongoose query
 * with session() and exec().
 */
function mockFindOneWithSession({
  model,
  resolvedValue,
}) {
  const exec = vi.fn()
    .mockResolvedValue(
      resolvedValue,
    );

  const sessionMethod = vi.fn()
    .mockReturnValue({
      exec,
    });

  const findOneSpy = vi
    .spyOn(
      model,
      "findOne",
    )
    .mockReturnValue({
      session: sessionMethod,
    });

  return {
    exec,
    findOneSpy,
    sessionMethod,
  };
}

/*
 * Crea los datos válidos utilizados
 * para inicializar la empresa.
 *
 * Creates the valid data used
 * to initialize the company.
 */
function createValidInput(
  overrides = {},
) {
  return {
    companyName:
      "Erland Well Services",

    companySlug:
      "erland-well-services",

    ownerName:
      "Erland Ruiz",

    ownerEmail:
      "erland@example.com",

    ownerPassword:
      VALID_PASSWORD,

    ...overrides,
  };
}

/*
 * Crea una empresa simulada
 * almacenada por Mongoose.
 *
 * Creates a mocked company
 * stored by Mongoose.
 */
function createStoredCompany() {
  return {
    _id:
      new Types.ObjectId(),

    name:
      "Erland Well Services",

    slug:
      "erland-well-services",

    isActive: true,

    createdAt:
      new Date(
        "2026-07-25T12:00:00.000Z",
      ),

    updatedAt:
      new Date(
        "2026-07-25T12:00:00.000Z",
      ),
  };
}

/*
 * Crea un owner simulado
 * almacenado por Mongoose.
 *
 * Creates a mocked owner
 * stored by Mongoose.
 */
function createStoredOwner({
  company,
}) {
  return {
    _id:
      new Types.ObjectId(),

    name:
      "Erland Ruiz",

    email:
      "erland@example.com",

    role:
      USER_ROLES.OWNER,

    companyId:
      company._id,

    isActive: true,

    createdAt:
      new Date(
        "2026-07-25T12:00:01.000Z",
      ),

    updatedAt:
      new Date(
        "2026-07-25T12:00:01.000Z",
      ),
  };
}

/*
 * Pruebas del servicio encargado
 * de inicializar empresa y owner.
 *
 * Tests for the service responsible
 * for initializing company and owner.
 */
describe(
  "Company owner bootstrap service",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();

      hashPassword.mockResolvedValue(
        TEST_PASSWORD_HASH,
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    /*
     * Comprueba la creación completa
     * de empresa y owner.
     *
     * Checks the complete creation
     * of company and owner.
     */
    it(
      "creates a company and its first owner in one transaction",
      async () => {
        const {
          session,
          startSessionSpy,
        } = mockMongoSession();

        const company =
          createStoredCompany();

        const owner =
          createStoredOwner({
            company,
          });

        const companyQuery =
          mockFindOneWithSession({
            model: Company,
            resolvedValue: null,
          });

        const ownerQuery =
          mockFindOneWithSession({
            model: User,
            resolvedValue: null,
          });

        const companyCreateSpy = vi
          .spyOn(
            Company,
            "create",
          )
          .mockResolvedValue([
            company,
          ]);

        const userCreateSpy = vi
          .spyOn(
            User,
            "create",
          )
          .mockResolvedValue([
            owner,
          ]);

        const result =
          await bootstrapCompanyOwner({
            companyName:
              "  Erland Well Services  ",

            companySlug:
              "  ERLAND-WELL-SERVICES  ",

            ownerName:
              "  Erland Ruiz  ",

            ownerEmail:
              "  ERLAND@EXAMPLE.COM  ",

            ownerPassword:
              VALID_PASSWORD,
          });

        expect(
          hashPassword,
        ).toHaveBeenCalledWith(
          VALID_PASSWORD,
        );

        expect(
          startSessionSpy,
        ).toHaveBeenCalledTimes(1);

        expect(
          session.withTransaction,
        ).toHaveBeenCalledTimes(1);

        expect(
          companyQuery.findOneSpy,
        ).toHaveBeenCalledWith({
          slug:
            "erland-well-services",

          isDeleted: false,
        });

        expect(
          companyQuery.sessionMethod,
        ).toHaveBeenCalledWith(
          session,
        );

        expect(
          ownerQuery.findOneSpy,
        ).toHaveBeenCalledWith({
          email:
            "erland@example.com",

          isDeleted: false,
        });

        expect(
          ownerQuery.sessionMethod,
        ).toHaveBeenCalledWith(
          session,
        );

        expect(
          companyCreateSpy,
        ).toHaveBeenCalledWith(
          [
            {
              name:
                "Erland Well Services",

              slug:
                "erland-well-services",

              isActive: true,
            },
          ],
          {
            session,
          },
        );

        expect(
          userCreateSpy,
        ).toHaveBeenCalledWith(
          [
            {
              name:
                "Erland Ruiz",

              email:
                "erland@example.com",

              passwordHash:
                TEST_PASSWORD_HASH,

              role:
                USER_ROLES.OWNER,

              companyId:
                company._id,

              isActive: true,
            },
          ],
          {
            session,
          },
        );

        expect(result).toEqual({
          company: {
            id:
              company._id.toString(),

            name:
              company.name,

            slug:
              company.slug,

            isActive: true,

            createdAt:
              company.createdAt,

            updatedAt:
              company.updatedAt,
          },

          owner: {
            id:
              owner._id.toString(),

            name:
              owner.name,

            email:
              owner.email,

            role:
              USER_ROLES.OWNER,

            companyId:
              company._id.toString(),

            isActive: true,

            createdAt:
              owner.createdAt,

            updatedAt:
              owner.updatedAt,
          },
        });

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que los datos inválidos
     * de la empresa sean rechazados.
     *
     * Checks that invalid company
     * data is rejected.
     */
    it(
      "rejects invalid company information before hashing",
      async () => {
        const startSessionSpy =
          vi.spyOn(
            mongoose,
            "startSession",
          );

        await expect(
          bootstrapCompanyOwner(
            createValidInput({
              companySlug:
                "invalid company slug",
            }),
          ),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 400,

          code:
            "INVALID_COMPANY_BOOTSTRAP_DATA",

          message:
            "Valid company information is required.",
        });

        expect(
          hashPassword,
        ).not.toHaveBeenCalled();

        expect(
          startSessionSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los datos inválidos
     * del owner sean rechazados.
     *
     * Checks that invalid owner
     * data is rejected.
     */
    it(
      "rejects invalid owner information before hashing",
      async () => {
        const startSessionSpy =
          vi.spyOn(
            mongoose,
            "startSession",
          );

        await expect(
          bootstrapCompanyOwner(
            createValidInput({
              ownerPassword:
                "weak-password",
            }),
          ),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 400,

          code:
            "INVALID_OWNER_BOOTSTRAP_DATA",

          message:
            "Valid owner account information is required.",
        });

        expect(
          hashPassword,
        ).not.toHaveBeenCalled();

        expect(
          startSessionSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que no pueda crearse
     * una empresa con un slug existente.
     *
     * Checks that a company cannot be created
     * with an existing slug.
     */
    it(
      "rejects an existing company slug",
      async () => {
        const {
          session,
        } = mockMongoSession();

        mockFindOneWithSession({
          model: Company,

          resolvedValue: {
            _id:
              new Types.ObjectId(),
          },
        });

        const userFindOneSpy =
          vi.spyOn(
            User,
            "findOne",
          );

        const companyCreateSpy =
          vi.spyOn(
            Company,
            "create",
          );

        await expect(
          bootstrapCompanyOwner(
            createValidInput(),
          ),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "COMPANY_ALREADY_EXISTS",

          message:
            "A company with this slug already exists.",
        });

        expect(
          userFindOneSpy,
        ).not.toHaveBeenCalled();

        expect(
          companyCreateSpy,
        ).not.toHaveBeenCalled();

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba que no pueda crearse
     * un owner con un correo existente.
     *
     * Checks that an owner cannot be created
     * with an existing email.
     */
    it(
      "rejects an existing owner email",
      async () => {
        const {
          session,
        } = mockMongoSession();

        mockFindOneWithSession({
          model: Company,
          resolvedValue: null,
        });

        mockFindOneWithSession({
          model: User,

          resolvedValue: {
            _id:
              new Types.ObjectId(),
          },
        });

        const companyCreateSpy =
          vi.spyOn(
            Company,
            "create",
          );

        await expect(
          bootstrapCompanyOwner(
            createValidInput(),
          ),
        ).rejects.toMatchObject({
          statusCode: 409,

          code:
            "OWNER_ALREADY_EXISTS",

          message:
            "A user with this email already exists.",
        });

        expect(
          companyCreateSpy,
        ).not.toHaveBeenCalled();

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );

    /*
     * Comprueba la protección contra
     * inicializaciones concurrentes.
     *
     * Checks protection against
     * concurrent initialization attempts.
     */
    it(
      "converts duplicate key errors into a bootstrap conflict",
      async () => {
        const {
          session,
        } = mockMongoSession();

        mockFindOneWithSession({
          model: Company,
          resolvedValue: null,
        });

        mockFindOneWithSession({
          model: User,
          resolvedValue: null,
        });

        vi.spyOn(
          Company,
          "create",
        ).mockRejectedValue({
          code: 11000,
        });

        await expect(
          bootstrapCompanyOwner(
            createValidInput(),
          ),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 409,

          code:
            "COMPANY_BOOTSTRAP_CONFLICT",

          message:
            "The company or owner already exists.",
        });

        expect(
          session.endSession,
        ).toHaveBeenCalledTimes(1);
      },
    );
  },
);