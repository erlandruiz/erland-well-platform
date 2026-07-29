import express from "express";
import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula todos los controladores importados
 * por invitation.routes.js.
 *
 * Mocks all controllers imported
 * by invitation.routes.js.
 */
vi.mock(
  "../../src/modules/invitations/invitation.controller.js",
  () => ({
    acceptInvitationController:
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response.status(201).json({
            status: "success",

            data: {
              token:
                requestObject.body.token,

              name:
                requestObject.body.name,
            },
          }),
      ),

    createInvitationController:
      vi.fn(),

    inspectInvitationController:
      vi.fn(),
      listInvitationsController: vi.fn(),
      revokeInvitationController: vi.fn(),
  }),
);

import {
  acceptInvitationController,
  listInvitationsController,
  revokeInvitationController,
} from "../../src/modules/invitations/invitation.controller.js";

import invitationRouter from "../../src/modules/invitations/invitation.routes.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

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
 * Contraseña válida utilizada
 * durante las pruebas.
 *
 * Valid password used
 * during the tests.
 */
const VALID_PASSWORD =
  "SecurePassword#2026";

/*
 * Crea una aplicación Express aislada
 * para probar la ruta /accept.
 *
 * Creates an isolated Express application
 * for testing the /accept route.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());

  app.use(
    "/api/invitations",
    invitationRouter,
  );

  app.use(errorHandler);

  return app;
}

/*
 * Pruebas de la ruta pública utilizada
 * para aceptar una invitación.
 *
 * Tests for the public route used
 * to accept an invitation.
 */
describe(
  "POST /api/invitations/accept",
  () => {
    /*
     * Limpia el historial de los mocks
     * antes de cada prueba.
     *
     * Clears mock history
     * before each test.
     */
    beforeEach(() => {
      vi.clearAllMocks();
    });

    /*
     * Comprueba que una persona invitada
     * pueda aceptar una invitación válida.
     *
     * Checks that an invited person
     * can accept a valid invitation.
     */
    it(
      "allows public acceptance with valid account data",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",

              password:
                VALID_PASSWORD,
            });

        expect(
          response.statusCode,
        ).toBe(201);

        expect(
          acceptInvitationController,
        ).toHaveBeenCalledTimes(1);

        const controllerRequest =
          acceptInvitationController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.body,
        ).toEqual({
          token:
            VALID_INVITATION_TOKEN,

          name:
            "Juan Pérez",

          password:
            VALID_PASSWORD,
        });

        expect(response.body).toEqual({
          status: "success",

          data: {
            token:
              VALID_INVITATION_TOKEN,

            name:
              "Juan Pérez",
          },
        });
      },
    );

    /*
     * Comprueba que validateBody elimine
     * espacios exteriores del token y nombre.
     *
     * Checks that validateBody removes
     * surrounding whitespace from token and name.
     */
    it(
      "trims the token and name before calling the controller",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                `  ${VALID_INVITATION_TOKEN}  `,

              name:
                "  Juan Pérez  ",

              password:
                VALID_PASSWORD,
            });

        expect(
          response.statusCode,
        ).toBe(201);

        const controllerRequest =
          acceptInvitationController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.body,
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
     * Comprueba que una contraseña débil
     * sea rechazada por el esquema.
     *
     * Checks that a weak password
     * is rejected by the schema.
     */
    it(
      "returns HTTP 422 for a weak password",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",

              password:
                "weak-password",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          acceptInvitationController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el invitado no pueda
     * elegir role o companyId.
     *
     * Checks that the invitee cannot
     * select role or companyId.
     */
    it(
      "returns HTTP 422 for protected account fields",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",

              password:
                VALID_PASSWORD,

              role:
                "owner",

              companyId:
                "507f1f77bcf86cd799439011",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          acceptInvitationController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que todos los datos
     * de aceptación sean obligatorios.
     *
     * Checks that all acceptance
     * data is required.
     */
    it(
      "returns HTTP 422 when acceptance data is missing",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/accept",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              name:
                "Juan Pérez",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          acceptInvitationController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);