import {
  calculateAngleDifferenceDeg,
  normalizeAngleDeg,
  radToDeg,
} from "../math/angles.js";

/**
 * Calcula el Build Rate entre dos inclinaciones.
 * Calculates the Build Rate between two inclinations.
 *
 * ESPAÑOL:
 * Build Rate mide cuánto cambia la inclinación por una longitud de curso.
 * Normalmente se expresa en grados por 100 ft o grados por 30 m.
 *
 * ENGLISH:
 * Build Rate measures how much inclination changes over a course length.
 * It is commonly expressed in degrees per 100 ft or degrees per 30 m.
 *
 * Fórmula / Formula:
 * Build Rate = ((INC2 - INC1) * CourseLength) / DeltaMD
 *
 * @param {number} previousIncDeg - Inclinación anterior en grados / Previous inclination in degrees.
 * @param {number} currentIncDeg - Inclinación actual en grados / Current inclination in degrees.
 * @param {number} deltaMd - Diferencia de MD / MD difference.
 * @param {number} courseLength - Longitud de curso / Course length.
 * @returns {number} Build Rate calculado / Calculated Build Rate.
 */
export function calculateBuildRate(
  previousIncDeg,
  currentIncDeg,
  deltaMd,
  courseLength,
) {
  if (deltaMd <= 0) {
    throw new Error(
      "deltaMd debe ser mayor que 0 / deltaMd must be greater than 0.",
    );
  }

  return ((currentIncDeg - previousIncDeg) * courseLength) / deltaMd;
}

/**
 * Calcula el Turn Rate entre dos azimuts.
 * Calculates the Turn Rate between two azimuths.
 *
 * ESPAÑOL:
 * Turn Rate mide cuánto cambia el azimut por una longitud de curso.
 * Usa la diferencia angular corta para evitar errores al cruzar 0°/360°.
 *
 * ENGLISH:
 * Turn Rate measures how much azimuth changes over a course length.
 * It uses the shortest angular difference to avoid errors when crossing 0°/360°.
 *
 * Fórmula / Formula:
 * Turn Rate = ShortestDeltaAZI * CourseLength / DeltaMD
 *
 * @param {number} previousAziDeg - Azimut anterior en grados / Previous azimuth in degrees.
 * @param {number} currentAziDeg - Azimut actual en grados / Current azimuth in degrees.
 * @param {number} deltaMd - Diferencia de MD / MD difference.
 * @param {number} courseLength - Longitud de curso / Course length.
 * @returns {number} Turn Rate calculado / Calculated Turn Rate.
 */
export function calculateTurnRate(
  previousAziDeg,
  currentAziDeg,
  deltaMd,
  courseLength,
) {
  if (deltaMd <= 0) {
    throw new Error(
      "deltaMd debe ser mayor que 0 / deltaMd must be greater than 0.",
    );
  }

  const deltaAzi = calculateAngleDifferenceDeg(currentAziDeg, previousAziDeg);

  return (deltaAzi * courseLength) / deltaMd;
}

/**
 * Calcula el Tool Face a partir de Build Rate y Turn Rate.
 * Calculates Tool Face from Build Rate and Turn Rate.
 *
 * ESPAÑOL:
 * Este valor representa un Tool Face calculado desde el cambio de trayectoria.
 * No reemplaza un Tool Face real medido por una herramienta MWD.
 *
 * Convención usada:
 * - 0°   = Build / construir inclinación
 * - 90°  = Right Turn / girar a la derecha
 * - 180° = Drop / tumbar inclinación
 * - 270° = Left Turn / girar a la izquierda
 *
 * ENGLISH:
 * This value represents a calculated Tool Face from the trajectory change.
 * It does not replace an actual Tool Face measured by an MWD tool.
 *
 * Convention used:
 * - 0°   = Build
 * - 90°  = Right Turn
 * - 180° = Drop
 * - 270° = Left Turn
 *
 * Si Build y Turn son prácticamente cero, no hay dirección confiable.
 * If Build and Turn are nearly zero, there is no reliable direction.
 *
 * @param {number} buildRate - Build Rate calculado / Calculated Build Rate.
 * @param {number} turnRate - Turn Rate calculado / Calculated Turn Rate.
 * @param {object} options - Opciones / Options.
 * @param {number} [options.tolerance=1e-12] - Tolerancia numérica / Numeric tolerance.
 * @returns {number | null} Tool Face en grados o null / Tool Face in degrees or null.
 */
export function calculateToolface(buildRate, turnRate, options = {}) {
  const { tolerance = 1e-12 } = options;

  if (!Number.isFinite(buildRate) || !Number.isFinite(turnRate)) {
    return null;
  }

  if (Math.abs(buildRate) <= tolerance && Math.abs(turnRate) <= tolerance) {
    return null;
  }

  return normalizeAngleDeg(radToDeg(Math.atan2(turnRate, buildRate)));
}

/**
 * Calcula Build Rate, Turn Rate y Tool Face para un intervalo de survey.
 * Calculates Build Rate, Turn Rate, and Tool Face for a survey interval.
 *
 * @param {object} previousSurvey - Survey anterior / Previous survey.
 * @param {object} currentSurvey - Survey actual / Current survey.
 * @param {number} deltaMd - Diferencia de MD / MD difference.
 * @param {number} courseLength - Longitud de curso / Course length.
 * @returns {object} Resultados direccionales / Steering results.
 */
export function calculateSteeringRates(
  previousSurvey,
  currentSurvey,
  deltaMd,
  courseLength,
) {
  const buildRate = calculateBuildRate(
    previousSurvey.inc,
    currentSurvey.inc,
    deltaMd,
    courseLength,
  );

  const turnRate = calculateTurnRate(
    previousSurvey.azi,
    currentSurvey.azi,
    deltaMd,
    courseLength,
  );

  const toolface = calculateToolface(buildRate, turnRate);

  return {
    buildRate,
    turnRate,
    toolface,
  };
}