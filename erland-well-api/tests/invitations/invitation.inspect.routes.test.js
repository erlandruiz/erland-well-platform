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
 * Simula los controladores importados
 * por invitation.routes.js.
 *
 * Mocks the controllers imported
 * by invitation.routes.js.
 */
vi.mock(
  "../../src/modules/invitations/invitation.controller.js",
  () => ({

    acceptInvitationController: vi.fn(),
    createInvitationController:
      vi.fn(),

    inspectInvitationController:
     
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response.status(200).json({
            status: "success",

            data: {
              token:
                requestObject.body.token,
            },
          }),
      ),
      listInvitationsController: vi.fn(),

      revokeInvitationController: vi.fn()
  }),
);

import {
    acceptInvitationController,
  inspectInvitationController,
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
 * Crea una aplicación Express aislada
 * para probar la ruta /inspect.
 *
 * Creates an isolated Express application
 * for testing the /inspect route.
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
 * para consultar una invitación.
 *
 * Tests for the public route used
 * to inspect an invitation.
 */
describe(
  "POST /api/invitations/inspect",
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
     * Comprueba que una persona sin cuenta
     * pueda consultar una invitación válida.
     *
     * Checks that a person without an account
     * can inspect a valid invitation.
     */
    it(
      "allows public inspection with a valid token",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,
            });

        expect(
          response.statusCode,
        ).toBe(200);

        expect(
          inspectInvitationController,
        ).toHaveBeenCalledTimes(1);

        const controllerRequest =
          inspectInvitationController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.body,
        ).toEqual({
          token:
            VALID_INVITATION_TOKEN,
        });

        expect(response.body).toEqual({
          status: "success",

          data: {
            token:
              VALID_INVITATION_TOKEN,
          },
        });
      },
    );

    /*
     * Comprueba que validateBody elimine
     * los espacios exteriores del token.
     *
     * Checks that validateBody removes
     * surrounding whitespace from the token.
     */
    it(
      "trims the token before calling the controller",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                `  ${VALID_INVITATION_TOKEN}  `,
            });

        expect(
          response.statusCode,
        ).toBe(200);

        const controllerRequest =
          inspectInvitationController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.body.token,
        ).toBe(
          VALID_INVITATION_TOKEN,
        );
      },
    );

    /*
     * Comprueba que una solicitud sin token
     * sea rechazada por el esquema.
     *
     * Checks that a request without a token
     * is rejected by the schema.
     */
    it(
      "returns HTTP 422 when the token is missing",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/inspect",
            )
            .send({});

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          inspectInvitationController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un token con formato
     * incorrecto sea rechazado.
     *
     * Checks that a token with an invalid
     * format is rejected.
     */
    it(
      "returns HTTP 422 for an invalid token format",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                "invalid-token",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          inspectInvitationController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el esquema estricto
     * rechace propiedades adicionales.
     *
     * Checks that the strict schema
     * rejects additional properties.
     */
    it(
      "returns HTTP 422 for additional fields",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/invitations/inspect",
            )
            .send({
              token:
                VALID_INVITATION_TOKEN,

              status:
                "accepted",
            });

        expect(
          response.statusCode,
        ).toBe(422);

        expect(
          inspectInvitationController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);