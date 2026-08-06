import { Types } from "mongoose";

import {
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import User from "../../src/modules/users/user.model.js";

import {
  loginUser,
} from "../../src/modules/auth/auth.service.js";

import {
  hashPassword,
} from "../../src/modules/auth/password.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Hash utilizado por las pruebas de login.
 *
 * Se genera una sola vez para evitar ejecutar
 * bcrypt innecesariamente en cada prueba.
 *
 * Hash used by the login tests.
 *
 * It is generated only once to avoid running
 * bcrypt unnecessarily in every test.
 */
let storedPasswordHash;

beforeAll(async () => {
  storedPasswordHash =
    await hashPassword(
      "CorrectPassword123!",
    );
});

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
 * Simula la consulta utilizada por loginUser().
 *
 * Mocks the query used by loginUser().
 */
function mockLoginUserQuery(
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
 * Pruebas del inicio de sesión.
 *
 * Sign-in tests.
 */
describe("Auth login service", () => {
  /*
   * Comprueba un inicio de sesión correcto.
   *
   * Checks a successful sign-in.
   */
  it(
    "logs in a user with valid credentials",
    async () => {
      const userId =
        new Types.ObjectId();

      const createdAt =
        new Date(
          "2026-01-01T10:00:00.000Z",
        );

      const updatedAt =
        new Date(
          "2026-01-02T10:00:00.000Z",
        );

      const save = vi
        .fn()
        .mockResolvedValue(
          undefined,
        );

      const storedUser = {
        _id: userId,
        name: "Erland Ruiz",
        email: "erland@example.com",
        passwordHash:
          storedPasswordHash,
        role: USER_ROLES.VIEWER,
        companyId: null,
        isActive: true,
        lastLoginAt: null,
        createdAt,
        updatedAt,
        save,
      };

      const {
        exec,
        findOneSpy,
        select,
      } = mockLoginUserQuery(
        storedUser,
      );

      const result =
        await loginUser({
          email:
            "erland@example.com",

          password:
            "CorrectPassword123!",
        });

      expect(
        findOneSpy,
      ).toHaveBeenCalledWith({
        email:
          "erland@example.com",
        isActive: true,
        isDeleted: false,
      });

      expect(
        select,
      ).toHaveBeenCalledWith(
        "+passwordHash",
      );

      expect(
        exec,
      ).toHaveBeenCalledTimes(1);

      /*
       * El login exitoso debe actualizar
       * la fecha del último acceso.
       *
       * A successful login must update
       * the latest sign-in date.
       */
      expect(
        storedUser.lastLoginAt,
      ).toEqual(
        expect.any(Date),
      );

      expect(
        save,
      ).toHaveBeenCalledTimes(1);

      /*
       * La respuesta pública no debe revelar
       * el hash de la contraseña.
       *
       * The public response must not reveal
       * the password hash.
       */
      expect(result).toEqual({
        id: userId.toString(),
        name: "Erland Ruiz",
        email:
          "erland@example.com",
        role: USER_ROLES.VIEWER,
        companyId: null,
        isActive: true,
        createdAt,
        updatedAt,
      });

      expect(
        result.passwordHash,
      ).toBeUndefined();

      expect(
        result.password,
      ).toBeUndefined();
    },
  );

  /*
   * Comprueba que un correo inexistente
   * produzca un error genérico.
   *
   * Checks that an unknown email
   * produces a generic error.
   */
  it(
    "rejects an unknown email",
    async () => {
      const {
        select,
        exec,
      } = mockLoginUserQuery(
        null,
      );

      await expect(
        loginUser({
          email:
            "unknown@example.com",

          password:
            "CorrectPassword123!",
        }),
      ).rejects.toMatchObject({
        name: "AppError",

        message:
          "The email or password is incorrect.",

        statusCode: 401,

        code:
          "INVALID_CREDENTIALS",
      });

      expect(
        select,
      ).toHaveBeenCalledWith(
        "+passwordHash",
      );

      expect(
        exec,
      ).toHaveBeenCalledTimes(1);
    },
  );

  /*
   * Comprueba que una contraseña incorrecta
   * produzca el mismo error genérico.
   *
   * Checks that an incorrect password
   * produces the same generic error.
   */
  it(
    "rejects an incorrect password",
    async () => {
      const save = vi.fn();

      const storedUser = {
        _id:
          new Types.ObjectId(),
        name: "Erland Ruiz",
        email:
          "erland@example.com",
        passwordHash:
          storedPasswordHash,
        role:
          USER_ROLES.VIEWER,
        companyId: null,
        isActive: true,
        lastLoginAt: null,
        createdAt:
          new Date(),
        updatedAt:
          new Date(),
        save,
      };

      mockLoginUserQuery(
        storedUser,
      );

      await expect(
        loginUser({
          email:
            "erland@example.com",

          password:
            "IncorrectPassword123!",
        }),
      ).rejects.toMatchObject({
        name: "AppError",

        message:
          "The email or password is incorrect.",

        statusCode: 401,

        code:
          "INVALID_CREDENTIALS",
      });

      /*
       * Un login rechazado no debe actualizar
       * lastLoginAt ni guardar el usuario.
       *
       * A rejected login must not update
       * lastLoginAt or save the user.
       */
      expect(
        storedUser.lastLoginAt,
      ).toBeNull();

      expect(
        save,
      ).not.toHaveBeenCalled();
    },
  );
});