import mongoose from "mongoose";

import { env } from "./env.js";

/*
 * Conecta la aplicación con MongoDB Atlas.
 * Connects the application to MongoDB Atlas.
 */
export async function connectDatabase() {
  /*
   * Evita crear una conexión nueva cuando
   * Mongoose ya se encuentra conectado.
   *
   * Prevents creating a new connection when
   * Mongoose is already connected.
   */
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    const mongooseInstance =
      await mongoose.connect(
        env.mongodbUri,
        {
          dbName:
            env.mongodbDatabaseName,
        },
      );

    console.log(
      `MongoDB connected to database: ${mongooseInstance.connection.name}`,
    );

    return mongooseInstance.connection;
  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error.message,
    );

    throw error;
  }
}

/*
 * Cierra la conexión activa con MongoDB.
 * Closes the active MongoDB connection.
 *
 * Será útil durante pruebas automáticas
 * y durante el cierre controlado del servidor.
 *
 * It will be useful during automated tests
 * and during graceful server shutdown.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();

  console.log(
    "MongoDB connection closed.",
  );
}

// Sobre readyState

// Mongoose representa el estado de conexión mediante números:

// 0 → desconectado
// 1 → conectado
// 2 → conectándose
// 3 → desconectándose

// Esta condición:

// mongoose.connection.readyState === 1

// evita abrir otra conexión cuando ya existe una activa.