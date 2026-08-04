import mongoose from "mongoose";

import {
  MongoMemoryServer,
} from "mongodb-memory-server";

/*
 * Mantiene una referencia al servidor MongoDB
 * temporal utilizado durante las pruebas.
 *
 * Keeps a reference to the temporary MongoDB
 * server used during tests.
 */
let mongoMemoryServer =
  null;

/*
 * Nombre exclusivo de la base de datos
 * temporal utilizada por los tests.
 *
 * Exclusive name of the temporary database
 * used by the tests.
 */
const TEST_DATABASE_NAME =
  "erland-well-api-test";

/*
 * Inicia MongoDB en memoria y conecta
 * la instancia compartida de Mongoose.
 *
 * Starts MongoDB in memory and connects
 * the shared Mongoose instance.
 */
export async function startTestDatabase() {
  /*
   * Evita iniciar otro servidor temporal
   * cuando ya existe uno activo.
   *
   * Prevents starting another temporary
   * server when one is already active.
   */
  if (mongoMemoryServer) {
    return mongoose.connection;
  }

  /*
   * Protege la prueba frente a una conexión
   * anterior que pudiera permanecer abierta.
   *
   * Protects the test against a previous
   * connection that might remain open.
   */
  if (
    mongoose.connection.readyState !==
    0
  ) {
    await mongoose.disconnect();
  }

  mongoMemoryServer =
    await MongoMemoryServer.create();

  const mongoUri =
    mongoMemoryServer.getUri();

  await mongoose.connect(
    mongoUri,
    {
      dbName:
        TEST_DATABASE_NAME,
    },
  );

  return mongoose.connection;
}

/*
 * Elimina todos los documentos guardados
 * durante una prueba.
 *
 * Deletes every document stored
 * during a test.
 *
 * Conservamos las colecciones y sus índices
 * para que las siguientes pruebas mantengan
 * el mismo comportamiento de MongoDB.
 *
 * Collections and their indexes are preserved
 * so following tests keep the same MongoDB
 * behavior.
 */
export async function clearTestDatabase() {
  if (
    mongoose.connection.readyState !==
    1
  ) {
    return;
  }

  const collections =
    Object.values(
      mongoose.connection.collections,
    );

  await Promise.all(
    collections.map(
      (
        collection,
      ) =>
        collection.deleteMany(
          {},
        ),
    ),
  );
}

/*
 * Cierra Mongoose y detiene completamente
 * el servidor MongoDB temporal.
 *
 * Closes Mongoose and completely stops
 * the temporary MongoDB server.
 */
export async function stopTestDatabase() {
  if (
    mongoose.connection.readyState !==
    0
  ) {
    await mongoose.disconnect();
  }

  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();

    mongoMemoryServer =
      null;
  }
}