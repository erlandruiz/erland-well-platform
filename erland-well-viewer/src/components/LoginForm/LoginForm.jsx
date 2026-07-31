import {
  useState,
} from "react";

import {
  AUTH_SESSION_STATUS,
} from "../../auth/authSession.js";

import "./LoginForm.css"

/*
 * Obtiene un mensaje visible y traducido
 * para los errores de autenticación.
 *
 * Gets a visible and translated message
 * for authentication errors.
 */
function getAuthenticationErrorMessage(
  error,
  translations,
) {
  if (!error) {
    return null;
  }

  if (
    error.code ===
    "INVALID_CREDENTIALS"
  ) {
    return translations
      .invalidCredentials;
  }

  if (
    error.code ===
    "API_CONNECTION_FAILED"
  ) {
    return translations
      .connectionError;
  }

  return translations
    .unexpectedError;
}

/*
 * Formulario de inicio de sesión
 * de Erland Well Viewer.
 *
 * Erland Well Viewer
 * sign-in form.
 */
function LoginForm({
  status,
  error,
  onSignIn,
  translations,
}) {
  const [
    email,
    setEmail,
  ] = useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const isRestoring =
    status ===
    AUTH_SESSION_STATUS.RESTORING;

  const isAuthenticating =
    status ===
    AUTH_SESSION_STATUS.AUTHENTICATING;

  const errorMessage =
    getAuthenticationErrorMessage(
      error,
      translations,
    );

  /*
   * Envía las credenciales al hook
   * de autenticación.
   *
   * Sends the credentials to the
   * authentication hook.
   */
  async function handleSubmit(
    event,
  ) {
    event.preventDefault();

    if (
      isAuthenticating ||
      isRestoring
    ) {
      return;
    }

    const result =
      await onSignIn({
        email:
          email.trim(),

        password,
      });

    /*
     * Limpia la contraseña después de
     * un intento de acceso fallido.
     *
     * Clears the password after
     * an unsuccessful sign-in attempt.
     */
    if (!result?.success) {
      setPassword("");
    }
  }

  /*
   * Mientras se comprueba la cookie
   * HttpOnly, no mostramos el formulario.
   *
   * While the HttpOnly cookie is being
   * checked, the form is not displayed.
   */
  if (isRestoring) {
    return (
      <section
        className="
          login-form
          login-form--restoring
        "
        aria-live="polite"
      >
        <div
          className="login-form__loader"
          aria-hidden="true"
        />

        <p className="login-form__restoring-text">
          {
            translations
              .restoringSession
          }
        </p>
      </section>
    );
  }

  return (
    <section className="login-form">
      <header className="login-form__header">
        <span
          className="login-form__logo"
          aria-hidden="true"
        >
          EW
        </span>

        <div>
          <h1 className="login-form__title">
            {translations.title}
          </h1>

          <p className="login-form__subtitle">
            {translations.subtitle}
          </p>
        </div>
      </header>

      <form
        className="login-form__fields"
        onSubmit={handleSubmit}
      >
        <label className="login-form__field">
          <span className="login-form__label">
            {translations.email}
          </span>

          <input
            type="email"
            name="email"
            value={email}
            placeholder={
              translations
                .emailPlaceholder
            }
            autoComplete="email"
            required
            disabled={
              isAuthenticating
            }
            onChange={(event) =>
              setEmail(
                event.target.value,
              )
            }
          />
        </label>

        <label className="login-form__field">
          <span className="login-form__label">
            {translations.password}
          </span>

          <input
            type="password"
            name="password"
            value={password}
            placeholder={
              translations
                .passwordPlaceholder
            }
            autoComplete="current-password"
            required
            disabled={
              isAuthenticating
            }
            aria-describedby={
              errorMessage
                ? "login-form-error"
                : undefined
            }
            onChange={(event) =>
              setPassword(
                event.target.value,
              )
            }
          />
        </label>

        {errorMessage && (
          <p
            id="login-form-error"
            className="login-form__error"
            role="alert"
          >
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          className="login-form__submit"
          disabled={
            isAuthenticating
          }
        >
          {isAuthenticating
            ? translations.signingIn
            : translations.signIn}
        </button>
      </form>
    </section>
  );
}

export default LoginForm;

// Qué hará este componente
// RESTORING
// └── muestra “Comprobando sesión...”

// ANONYMOUS
// └── muestra correo, contraseña y botón

// AUTHENTICATING
// └── desactiva los campos
//     y muestra “Iniciando sesión...”

// También convierte los errores técnicos en mensajes visibles:

// INVALID_CREDENTIALS
// └── El correo o la contraseña son incorrectos.

// API_CONNECTION_FAILED
// └── No se pudo conectar con Erland Well API.