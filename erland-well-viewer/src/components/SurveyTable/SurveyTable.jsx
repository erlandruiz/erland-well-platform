import { formatFixed } from "erland-well-core";
import { getUnitConfig } from "../../config/units";
import "./SurveyTable.css";

function formatNullableFixed(value, decimals) {
  /*
   * Español:
   * La primera estación no tiene estación anterior,
   * por eso algunos valores como buildRate, turnRate y toolface pueden ser null.
   *
   * English:
   * The first station has no previous station,
   * so some values like buildRate, turnRate and toolface can be null.
   */
  if (value === null || value === undefined) {
    return "—";
  }

  return formatFixed(value, decimals);
}

function formatDateTime(value) {
  if (!value) {
    return "—";
  }

  if (!value.includes("T")) {
    return value;
  }

  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-");
  const [hour, minute] = timePart.split(":");

  if (!year || !month || !day || !hour || !minute) {
    return value;
  }

  return `${day}/${month}/${year} ${hour}:${minute}`;
}

function SurveyTable({ results, unitSystem }) {
  const unitConfig = getUnitConfig(unitSystem);

  return (
    <section className="survey-table">
      <div className="survey-table__header">
        <h2 className="survey-table__title">Resultados / Results</h2>

        <p className="survey-table__description">
          Cálculos completos de trayectoria usando Minimum Curvature.
        </p>
      </div>

      <div className="survey-table__table-wrapper">
        <table className="survey-table__table">
          <thead>
            <tr>
              <th className="survey-table__th">
                MD
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                INC
                <br />
                <span>{unitConfig.angleUnit}</span>
              </th>

              <th className="survey-table__th">
                AZI
                <br />
                <span>{unitConfig.angleUnit}</span>
              </th>

              <th className="survey-table__th">
                Delta MD
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                Dogleg
                <br />
                <span>{unitConfig.angleUnit}</span>
              </th>

              <th className="survey-table__th">
                Ratio Factor
                <br />
                <span>-</span>
              </th>

              <th className="survey-table__th">
                Delta TVD
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                TVD
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                Delta North
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                North
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                Delta East
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                East
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                Vertical Section
                <br />
                <span>{unitConfig.lengthUnit}</span>
              </th>

              <th className="survey-table__th">
                Build Rate
                <br />
                <span>{unitConfig.dlsUnit}</span>
              </th>

              <th className="survey-table__th">
                Turn Rate
                <br />
                <span>{unitConfig.dlsUnit}</span>
              </th>

              {/* <th className="survey-table__th">
                Tool Face
                <br />
                <span>{unitConfig.angleUnit}</span>
              </th> */}

              <th className="survey-table__th">
                DLS
                <br />
                <span>{unitConfig.dlsUnit}</span>
              </th>
              <th className="survey-table__th">
                Date / Time
                <br />
                <span>-</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {results.map((row, index) => (
              <tr key={`${row.md}-${index}`}>
                <td className="survey-table__td">{formatFixed(row.md, 2)}</td>

                <td className="survey-table__td">{formatFixed(row.inc, 2)}</td>

                <td className="survey-table__td">{formatFixed(row.azi, 2)}</td>

                <td className="survey-table__td">
                  {formatFixed(row.deltaMd, 15)}
                </td>

                <td className="survey-table__td">
                  {formatFixed(row.doglegDeg, 15)}
                </td>

                <td className="survey-table__td">
                  {formatFixed(row.ratioFactor, 15)}
                </td>

                <td className="survey-table__td">
                  {formatFixed(row.deltaTvd, 15)}
                </td>

                <td className="survey-table__td">{formatFixed(row.tvd, 15)}</td>

                <td className="survey-table__td">
                  {formatFixed(row.deltaNorth, 15)}
                </td>

                <td className="survey-table__td">
                  {formatFixed(row.north, 15)}
                </td>

                <td className="survey-table__td">
                  {formatFixed(row.deltaEast, 15)}
                </td>

                <td className="survey-table__td">
                  {formatFixed(row.east, 15)}
                </td>

                <td className="survey-table__td">
                  {formatFixed(row.verticalSection, 15)}
                </td>

                <td className="survey-table__td">
                  {formatNullableFixed(row.buildRate, 15)}
                </td>

                <td className="survey-table__td">
                  {formatNullableFixed(row.turnRate, 15)}
                </td>

                {/* <td className="survey-table__td">
                  {formatNullableFixed(row.toolface, 15)}
                </td> */}

                <td className="survey-table__td">{formatFixed(row.dls, 15)}</td>

                <td className="survey-table__td">
                  {formatDateTime(row.dateTime)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default SurveyTable;
