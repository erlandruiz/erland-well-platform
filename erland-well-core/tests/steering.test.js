import { describe, expect, it } from "vitest";
import {
  calculateBuildRate,
  calculateSteeringRates,
  calculateToolface,
  calculateTurnRate,
} from "../src/index.js";

describe("Steering calculations / Cálculos direccionales", () => {
  it("calcula Build Rate en grados por longitud de curso / calculates build rate in degrees per course length", () => {
    /*
     * Español:
     * INC cambia de 10° a 12° en 100 ft.
     * El Build Rate esperado es +2.00 °/100ft.
     *
     * English:
     * INC changes from 10° to 12° over 100 ft.
     * The expected Build Rate is +2.00 °/100ft.
     */
    const buildRate = calculateBuildRate(10, 12, 100, 100);

    expect(buildRate).toBeCloseTo(2, 10);
  });

  it("calcula Turn Rate usando la diferencia corta de azimut / calculates turn rate using the shortest azimuth difference", () => {
    /*
     * Español:
     * AZI cambia de 359° a 1°.
     * El cambio correcto es +2°, no -358°.
     *
     * English:
     * AZI changes from 359° to 1°.
     * The correct change is +2°, not -358°.
     */
    const turnRate = calculateTurnRate(359, 1, 100, 100);

    expect(turnRate).toBeCloseTo(2, 10);
  });

  it("calcula Turn Rate negativo usando la diferencia corta de azimut / calculates negative turn rate using the shortest azimuth difference", () => {
    /*
     * Español:
     * AZI cambia de 1° a 359°.
     * El cambio correcto es -2°, no +358°.
     *
     * English:
     * AZI changes from 1° to 359°.
     * The correct change is -2°, not +358°.
     */
    const turnRate = calculateTurnRate(1, 359, 100, 100);

    expect(turnRate).toBeCloseTo(-2, 10);
  });

  it("calcula Tool Face de build / calculates build toolface", () => {
    /*
     * Español:
     * Build positivo y Turn cero representa Tool Face 0°.
     *
     * English:
     * Positive Build and zero Turn represents 0° Tool Face.
     */
    const toolface = calculateToolface(2, 0);

    expect(toolface).toBeCloseTo(0, 10);
  });

  it("calcula Tool Face de giro a la derecha / calculates right-turn toolface", () => {
    /*
     * Español:
     * Build cero y Turn positivo representa Tool Face 90°.
     *
     * English:
     * Zero Build and positive Turn represents 90° Tool Face.
     */
    const toolface = calculateToolface(0, 2);

    expect(toolface).toBeCloseTo(90, 10);
  });

  it("calcula Tool Face de drop / calculates drop toolface", () => {
    /*
     * Español:
     * Build negativo y Turn cero representa Tool Face 180°.
     *
     * English:
     * Negative Build and zero Turn represents 180° Tool Face.
     */
    const toolface = calculateToolface(-2, 0);

    expect(toolface).toBeCloseTo(180, 10);
  });

  it("calcula Tool Face de giro a la izquierda / calculates left-turn toolface", () => {
    /*
     * Español:
     * Build cero y Turn negativo representa Tool Face 270°.
     *
     * English:
     * Zero Build and negative Turn represents 270° Tool Face.
     */
    const toolface = calculateToolface(0, -2);

    expect(toolface).toBeCloseTo(270, 10);
  });

  it("devuelve Tool Face null cuando Build y Turn son cero / returns null toolface when build and turn are zero", () => {
    /*
     * Español:
     * Si no hay cambio de inclinación ni cambio de azimut,
     * no existe una dirección confiable de Tool Face.
     *
     * English:
     * If there is no inclination change and no azimuth change,
     * there is no reliable Tool Face direction.
     */
    const toolface = calculateToolface(0, 0);

    expect(toolface).toBeNull();
  });

  it("calcula Build, Turn y Tool Face para un intervalo de survey / calculates build, turn and toolface for one survey interval", () => {
    /*
     * Español:
     * Entre estas dos estaciones:
     * - INC cambia +2°
     * - AZI cambia +3°
     * - El Tool Face se calcula desde Build y Turn.
     *
     * English:
     * Between these two stations:
     * - INC changes by +2°
     * - AZI changes by +3°
     * - Tool Face is calculated from Build and Turn.
     */
    const previousSurvey = {
      md: 1000,
      inc: 10,
      azi: 80,
    };

    const currentSurvey = {
      md: 1100,
      inc: 12,
      azi: 83,
    };

    const result = calculateSteeringRates(
      previousSurvey,
      currentSurvey,
      100,
      100,
    );

    expect(result.buildRate).toBeCloseTo(2, 10);
    expect(result.turnRate).toBeCloseTo(3, 10);
    expect(result.toolface).toBeCloseTo(56.309932474, 10);
  });
});