import {
  describe,
  expect,
  it,
} from "vitest";

import {
  AppError,
} from "../src/errors/AppError.js";

/*
 * Pruebas unitarias para la clase AppError.
 * Unit tests for the AppError class.
 */
describe("AppError", () => {
  /*
   * Comprueba que el error conserve
   * los valores proporcionados.
   *
   * Checks that the error preserves
   * the provided values.
   */
  it(
    "creates a controlled application error",
    () => {
      const error = new AppError({
        message:
          "The workspace was not found.",
        statusCode: 404,
        code: "WORKSPACE_NOT_FOUND",
        details: {
          workspaceId: "workspace-123",
        },
      });

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(
        AppError,
      );

      expect(error.name).toBe(
        "AppError",
      );

      expect(error.message).toBe(
        "The workspace was not found.",
      );

      expect(error.statusCode).toBe(
        404,
      );

      expect(error.code).toBe(
        "WORKSPACE_NOT_FOUND",
      );

      expect(error.details).toEqual({
        workspaceId: "workspace-123",
      });
    },
  );

  /*
   * Comprueba que el error utilice
   * los valores predeterminados.
   *
   * Checks that the error uses
   * the default values.
   */
  it(
    "uses default values when optional fields are omitted",
    () => {
      const error = new AppError({
        message:
          "An unexpected error occurred.",
      });

      expect(error.statusCode).toBe(
        500,
      );

      expect(error.code).toBe(
        "INTERNAL_SERVER_ERROR",
      );

      expect(error.details).toBeNull();
    },
  );

  /*
   * Comprueba que el error incluya
   * una traza de ejecución.
   *
   * Checks that the error includes
   * an execution stack trace.
   */
  it("includes a stack trace", () => {
    const error = new AppError({
      message: "Test error.",
    });

    expect(error.stack).toEqual(
      expect.any(String),
    );

    expect(error.stack).toContain(
      "AppError",
    );
  });
});