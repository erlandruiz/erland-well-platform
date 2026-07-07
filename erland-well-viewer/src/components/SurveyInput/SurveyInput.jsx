import { getUnitConfig } from "../../config/units";
import "./SurveyInput.css";

function getCurrentDateTimeLocal() {
  const now = new Date();
  const timezoneOffsetMs = now.getTimezoneOffset() * 60 * 1000;

  return new Date(now.getTime() - timezoneOffsetMs).toISOString().slice(0, 19);
}

function SurveyInput({ surveys, onChangeSurveys, unitSystem }) {
  const unitConfig = getUnitConfig(unitSystem);
  function updateStation(index, field, value) {
    /*
     * Español:
     * MD, INC y AZI son valores numéricos.
     * Date / Time se guarda como texto interno para mantener formato seguro.
     *
     * English:
     * MD, INC and AZI are numeric values.
     * Date / Time is stored as internal text to keep a safe format.
     */
    const nextValue =
      field === "dateTime" ? value : value === "" ? 0 : Number(value);

    onChangeSurveys((currentSurveys) =>
      currentSurveys.map((station, stationIndex) =>
        stationIndex === index
          ? {
              ...station,
              [field]: nextValue,
            }
          : station,
      ),
    );
  }

  function formatDateTimeInputValue(value) {
    if (!value) {
      return "";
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

  function parseDateTimeInputValue(value, previousInternalValue = "") {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return "";
    }

    const match = trimmedValue.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/,
    );

    if (!match) {
      return value;
    }

    const [, day, month, year, hour, minute] = match;

    const formattedDay = day.padStart(2, "0");
    const formattedMonth = month.padStart(2, "0");
    const formattedHour = hour.padStart(2, "0");

    /*
     * Español:
     * Conservamos los segundos internos si ya existían.
     * Si no existían, usamos los segundos actuales.
     *
     * English:
     * We keep internal seconds if they already existed.
     * If they did not exist, we use current seconds.
     */
    const previousSeconds = previousInternalValue.split(":")[2];
    const currentSeconds = getCurrentDateTimeLocal().split(":")[2];
    const seconds = previousSeconds ?? currentSeconds;

    return `${year}-${formattedMonth}-${formattedDay}T${formattedHour}:${minute}:${seconds}`;
  }

  function addStation() {
    const lastStation = surveys[surveys.length - 1];

    const newStation = {
      md: lastStation.md + unitConfig.addMdInterval,
      inc: lastStation.inc,
      azi: lastStation.azi,
      dateTime: getCurrentDateTimeLocal(),
    };

    onChangeSurveys((currentSurveys) => [...currentSurveys, newStation]);
  }

  function removeStation(index) {
    if (surveys.length <= 1) {
      return;
    }

    const station = surveys[index];

    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar la estación ${index + 1}?\n\n` +
        `MD: ${station.md}\n` +
        `INC: ${station.inc}\n` +
        `AZI: ${station.azi}\n\n` +
        "Esta acción no se puede deshacer.",
    );

    if (!confirmed) {
      return;
    }

    onChangeSurveys((currentSurveys) =>
      currentSurveys.filter((_, stationIndex) => stationIndex !== index),
    );
  }

  return (
    <section className="survey-input">
      <div className="survey-input__header">
        <h2 className="survey-input__title">Entrada Survey / Survey Input</h2>

        <p className="survey-input__description">
          Ingresa MD, INC y AZI. Los resultados se calculan automáticamente.
        </p>
      </div>

      <div className="survey-input__table-wrapper">
        <table className="survey-input__table">
          <thead>
            <tr>
              <th>Station</th>
              <th>MD ({unitConfig.lengthUnit})</th>
              <th>INC ({unitConfig.angleUnit})</th>
              <th>AZI ({unitConfig.angleUnit})</th>
              <th>Date / Time</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            {surveys.map((station, index) => (
              <tr key={index}>
                <td>{index + 1}</td>

                <td>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    value={station.md}
                    onFocus={(event) => event.currentTarget.select()}
                    onWheel={(event) => event.currentTarget.blur()}
                    onChange={(event) =>
                      updateStation(index, "md", event.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    value={station.inc}
                    onFocus={(event) => event.currentTarget.select()}
                    onWheel={(event) => event.currentTarget.blur()}
                    onChange={(event) =>
                      updateStation(index, "inc", event.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    value={station.azi}
                    onFocus={(event) => event.currentTarget.select()}
                    onWheel={(event) => event.currentTarget.blur()}
                    onChange={(event) =>
                      updateStation(index, "azi", event.target.value)
                    }
                  />
                </td>

                <td>
                  <div className="survey-input__datetime-group">
                    <input
                      type="text"
                      className="survey-input__datetime-text"
                      placeholder="dd/mm/yyyy HH:mm"
                      value={formatDateTimeInputValue(station.dateTime)}
                      onFocus={(event) => event.currentTarget.select()}
                      onChange={(event) =>
                        updateStation(
                          index,
                          "dateTime",
                          parseDateTimeInputValue(
                            event.target.value,
                            station.dateTime,
                          ),
                        )
                      }
                    />

                    <button
                      type="button"
                      className="survey-input__datetime-button"
                      title="Seleccionar fecha y hora"
                      onClick={() => {
                        const picker = document.getElementById(
                          `datetime-picker-${index}`,
                        );

                        if (picker?.showPicker) {
                          picker.showPicker();
                          return;
                        }

                        picker?.click();
                      }}
                    >
                      📅
                    </button>

                    <input
                      id={`datetime-picker-${index}`}
                      type="datetime-local"
                      step="1"
                      className="survey-input__datetime-hidden-picker"
                      value={
                        station.dateTime?.includes("T") ? station.dateTime : ""
                      }
                      onChange={(event) =>
                        updateStation(index, "dateTime", event.target.value)
                      }
                    />
                  </div>
                </td>

                <td>
                  <button
                    type="button"
                    className="survey-input__delete"
                    onClick={() => removeStation(index)}
                    disabled={surveys.length <= 1}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" className="survey-input__add" onClick={addStation}>
        Agregar estación
      </button>
    </section>
  );
}

export default SurveyInput;
