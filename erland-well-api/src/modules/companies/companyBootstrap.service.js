import mongoose from "mongoose";

import {
  AppError,
} from "../../errors/AppError.js";

import {
  hashPassword,
} from "../auth/password.service.js";

import {
  USER_ROLES,
} from "../users/user.constants.js";

import User from "../users/user.model.js";

import Company from "./company.model.js";

/*
 * Formato permitido para el slug
 * de una empresa.
 *
 * Allowed format for a company slug.
 */
const COMPANY_SLUG_PATTERN =
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/*
 * Validación básica utilizada para
 * el correo del owner inicial.
 *
 * Basic validation used for
 * the initial owner's email.
 */
const EMAIL_PATTERN =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/*
 * Comprueba los requisitos de seguridad
 * de la contraseña.
 *
 * Checks the password
 * security requirements.
 */
function isValidPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 12 &&
    password.length <= 128 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

/*
 * Convierte una empresa almacenada
 * en información pública.
 *
 * Converts a stored company
 * into public information.
 */
function createPublicCompany(company) {
  return {
    id: company._id.toString(),
    name: company.name,
    slug: company.slug,
    isActive: company.isActive,
    createdAt: company.createdAt,
    updatedAt: company.updatedAt,
  };
}

/*
 * Convierte al owner almacenado
 * en información pública.
 *
 * Converts the stored owner
 * into public information.
 */
function createPublicOwner(owner) {
  return {
    id: owner._id.toString(),
    name: owner.name,
    email: owner.email,
    role: owner.role,

    companyId: owner.companyId
      ? owner.companyId.toString()
      : null,

    isActive: owner.isActive,
    createdAt: owner.createdAt,
    updatedAt: owner.updatedAt,
  };
}

/*
 * Inicializa la primera empresa
 * y su usuario owner.
 *
 * Initializes the first company
 * and its owner user.
 */
export async function bootstrapCompanyOwner({
  companyName,
  companySlug,
  ownerName,
  ownerEmail,
  ownerPassword,
}) {
  const normalizedCompanyName =
    typeof companyName === "string"
      ? companyName.trim()
      : "";

  const normalizedCompanySlug =
    typeof companySlug === "string"
      ? companySlug
          .trim()
          .toLowerCase()
      : "";

  const normalizedOwnerName =
    typeof ownerName === "string"
      ? ownerName.trim()
      : "";

  const normalizedOwnerEmail =
    typeof ownerEmail === "string"
      ? ownerEmail
          .trim()
          .toLowerCase()
      : "";

  /*
   * Protege el contrato del servicio
   * antes de consultar MongoDB.
   *
   * Protects the service contract
   * before querying MongoDB.
   */
  if (
    normalizedCompanyName.length < 2 ||
    normalizedCompanyName.length > 120 ||
    !COMPANY_SLUG_PATTERN.test(
      normalizedCompanySlug,
    )
  ) {
    throw new AppError({
      message:
        "Valid company information is required.",

      statusCode: 400,

      code:
        "INVALID_COMPANY_BOOTSTRAP_DATA",
    });
  }

  if (
    normalizedOwnerName.length < 2 ||
    normalizedOwnerName.length > 100 ||
    !EMAIL_PATTERN.test(
      normalizedOwnerEmail,
    ) ||
    !isValidPassword(
      ownerPassword,
    )
  ) {
    throw new AppError({
      message:
        "Valid owner account information is required.",

      statusCode: 400,

      code:
        "INVALID_OWNER_BOOTSTRAP_DATA",
    });
  }

  /*
   * La contraseña se transforma antes
   * de abrir la transacción.
   *
   * The password is transformed before
   * opening the transaction.
   */
  const passwordHash =
    await hashPassword(
      ownerPassword,
    );

  const session =
    await mongoose.startSession();

  let bootstrapResult;

  try {
    await session.withTransaction(
      async () => {
        /*
         * Impide inicializar dos empresas
         * con el mismo slug.
         *
         * Prevents initializing two companies
         * with the same slug.
         */
        const existingCompany =
          await Company.findOne({
            slug:
              normalizedCompanySlug,

            isDeleted: false,
          })
            .session(session)
            .exec();

        if (existingCompany) {
          throw new AppError({
            message:
              "A company with this slug already exists.",

            statusCode: 409,

            code:
              "COMPANY_ALREADY_EXISTS",
          });
        }

        /*
         * El correo de acceso debe identificar
         * a un único usuario.
         *
         * The login email must identify
         * a single user.
         */
        const existingOwner =
          await User.findOne({
            email:
              normalizedOwnerEmail,

            isDeleted: false,
          })
            .session(session)
            .exec();

        if (existingOwner) {
          throw new AppError({
            message:
              "A user with this email already exists.",

            statusCode: 409,

            code:
              "OWNER_ALREADY_EXISTS",
          });
        }

        /*
         * La forma de arreglo permite utilizar
         * la sesión de MongoDB en create().
         *
         * The array form allows the MongoDB
         * session to be used in create().
         */
        const createdCompanies =
          await Company.create(
            [
              {
                name:
                  normalizedCompanyName,

                slug:
                  normalizedCompanySlug,

                isActive: true,
              },
            ],
            {
              session,
            },
          );

        const company =
          createdCompanies[0];

        const createdOwners =
          await User.create(
            [
              {
                name:
                  normalizedOwnerName,

                email:
                  normalizedOwnerEmail,

                passwordHash,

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

        const owner =
          createdOwners[0];

        bootstrapResult = {
          company:
            createPublicCompany(
              company,
            ),

          owner:
            createPublicOwner(
              owner,
            ),
        };
      },
    );

    return bootstrapResult;
  } catch (error) {
    /*
     * Protege contra dos inicializaciones
     * concurrentes.
     *
     * Protects against two concurrent
     * initialization attempts.
     */
    if (error?.code === 11000) {
      throw new AppError({
        message:
          "The company or owner already exists.",

        statusCode: 409,

        code:
          "COMPANY_BOOTSTRAP_CONFLICT",
      });
    }

    throw error;
  } finally {
    await session.endSession();
  }
}
