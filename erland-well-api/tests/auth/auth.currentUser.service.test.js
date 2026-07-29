import { Types } from "mongoose";

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import User from "../../src/modules/users/user.model.js";

import {
  getCurrentUser,
} from "../../src/modules/auth/auth.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Restaura las funciones simuladas
 * después de cada prueba.
 *
 * Restores mocked functions
 * after each test.
 */
afterEach(() => {
  vi.restoreAllMocks();
});

/*
 * Simula la consulta utilizada para obtener
 * al usuario autenticado.
 *
 * Mocks the query used to retrieve
 * the query used to the authenticated user.
 */
function mockCurrentUserQuery(
  resolvedValue,
) {
  const exec = vi
    .fn()
    .mockResolvedValue(
      resolvedValue,
    );

  const select = vi
    .fn()
    .mockReturnValue({
      exec,
    });

  const findOneSpy = vi
    .spyOn(
      User,
      "findOne",
    )
    .mockReturnValue({
      select,
    });

  return {
    exec,
    findOneSpy,
    select,
  };
}

/*
 * Pruebas del servicio encargado de obtener
 * al usuario autenticado actual.
 *
 * Tests for the service responsible for retrieving
 * the current authenticated user.
 */
describe("Get current user service", () => {
  /*
   * Comprueba que un usuario activo
   * pueda obtener su información pública.
   *
   * Checks that an active user can retrieve
   * their public information.
   */
  it(
    "returns the authenticated public user",
    async () => {
      const userId =
        new Types.ObjectId();

      const companyId =
        new Types.ObjectId();

      const createdAt =
        new Date(
          "2026-01-01T10:00:00.000Z",
        );

      const updatedAt =
        new Date(
          "2026-01-02T10:00:00.000Z",
        );

      const storedUser = {
        _id: userId,
        name: "Erland Ruiz",
        email: "erland@example.com",
        role: USER_ROLES.OWNER,
        companyId,
        isActive: true,
        createdAt,
        updatedAt,
      };

      const {
        exec,
        findOneSpy,
        select,
      } = mockCurrentUserQuery(
        storedUser,
      );

      const result =
        await getCurrentUser({
          userId:
            userId.toString(),
        });

      expect(
        findOneSpy,
      ).toHaveBeenCalledWith({
        _id:
          userId.toString(),

        isActive: true,
        isDeleted: false,
      });

      expect(
        select,
      ).toHaveBeenCalledWith(
        "_id name email role companyId isActive createdAt updatedAt",
      );

      expect(
        exec,
      ).toHaveBeenCalledTimes(1);

      expect(result).toEqual({
        id: userId.toString(),
        name: "Erland Ruiz",
        email: "erland@example.com",
        role: USER_ROLES.OWNER,
        companyId:
          companyId.toString(),
        isActive: true,
        createdAt,
        updatedAt,
      });

      expect(
        result.password,
      ).toBeUndefined();

      expect(
        result.passwordHash,
      ).toBeUndefined();
    },
  );

  /*
   * Comprueba que companyId pueda ser null
   * para un usuario independiente.
   *
   * Checks that companyId can be null
   * for an independent user.
   */
  it(
    "returns a null companyId when the user has no company",
    async () => {
      const userId =
        new Types.ObjectId();

      mockCurrentUserQuery({
        _id: userId,
        name: "Independent User",
        email:
          "independent@example.com",
        role: USER_ROLES.VIEWER,
        companyId: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result =
        await getCurrentUser({
          userId:
            userId.toString(),
        });

      expect(
        result.companyId,
      ).toBeNull();
    },
  );

  /*
   * Comprueba que un identificador inválido
   * sea rechazado antes de consultar Mongoose.
   *
   * Checks that an invalid identifier is rejected
   * before querying Mongoose.
   */
  it(
    "rejects an invalid authenticated userId",
    async () => {
      const findOneSpy = vi.spyOn(
        User,
        "findOne",
      );

      await expect(
        getCurrentUser({
          userId:
            "invalid-user-id",
        }),
      ).rejects.toMatchObject({
        name: "AppError",

        message:
          "A valid authenticated user is required.",

        statusCode: 401,

        code:
          "AUTHENTICATION_REQUIRED",
      });

      expect(
        findOneSpy,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que un usuario eliminado
   * o desactivado ya no esté disponible.
   *
   * Checks that a deleted or disabled user
   * is no longer available.
   */
  it(
    "rejects an unavailable authenticated user",
    async () => {
      const userId =
        new Types.ObjectId();

      mockCurrentUserQuery(null);

      await expect(
        getCurrentUser({
          userId:
            userId.toString(),
        }),
      ).rejects.toMatchObject({
        name: "AppError",

        message:
          "The authenticated user is no longer available.",

        statusCode: 401,

        code:
          "AUTHENTICATED_USER_NOT_AVAILABLE",
      });
    },
  );
});