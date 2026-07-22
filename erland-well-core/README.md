# Erland Well Core

**Español:**
Librería privada en JavaScript para cálculos de pozos direccionales usando el método **Minimum Curvature**.

**English:**
Private JavaScript library for directional well calculations using the **Minimum Curvature** method.

---

## Estado del proyecto / Project Status

**Español:**

Librería privada en desarrollo activo para cálculos de trayectoria de pozos direccionales, configuración de surveys, georreferenciación, manejo profesional de unidades y preparación de resultados para aplicaciones de visualización.

**English:**

Private library under active development for directional well trajectory calculations, survey configuration, georeferencing, professional unit handling, and preparation of results for visualization applications.

```txt
Version: 0.5.0
Status: Active development
Package: Private
```

```txt
{
  "private": true,
  "license": "UNLICENSED"
}
```
###  Arquitectura actual / Current architecture
```txt
Input Survey Data
        ↓
Validation
        ↓
Unit Normalization
        ↓
Internal Calculations in Meters
        ↓
Georeferencing
        ↓
Presentation Unit Conversion
        ↓
Viewer / Export
```


### Principios principales / Main principles
* Los datos originales de entrada se conservan sin modificaciones.
* Original input data is preserved without mutation.
* Las longitudes se normalizan internamente a metros.
* Length values are internally normalized to meters.
* Los cálculos no aplican redondeos anticipados.
* Calculations do not apply premature rounding.
* El formato y el redondeo se aplican únicamente al mostrar o exportar resultados.
* Formatting and rounding are applied only when displaying or exporting results.
* Las representaciones para el Viewer no recalculan ni modifican la trayectoria interna.
* Viewer presentations do not recalculate or mutate the internal trajectory.

---

## Objetivo / Goal

**Español:**

Crear un motor propio, modular y verificable para procesar información de pozos direccionales, desde las estaciones originales de survey hasta una trayectoria calculada, validada, georreferenciada y preparada para visualización.

El Core concentra los modelos, validaciones, conversiones de unidades y cálculos matemáticos. Las aplicaciones externas, como `erland-well-viewer`, se encargan únicamente de la interfaz, el formato visual y la interacción con el usuario.

**English:**

Create a custom, modular, and verifiable engine for processing directional well information, from the original survey stations to a calculated, validated, georeferenced, and visualization-ready trajectory.

The Core owns the models, validations, unit conversions, and mathematical calculations. External applications, such as `erland-well-viewer`, are responsible only for the interface, visual formatting, and user interaction.

### Alcance actual / Current scope

El Core permite trabajar con:

The Core currently supports:

- Jerarquías de Company, Project, Site, Well y Wellbore.
- Company, Project, Site, Well, and Wellbore hierarchies.

- Configuración completa de Survey Datasets.
- Complete Survey Dataset configuration.

- Validación de propiedades, Tie-on, herramientas, auditoría y estaciones.
- Validation of properties, Tie-on, tools, audit information, and stations.

- Cálculo de trayectorias usando Minimum Curvature.
- Trajectory calculation using Minimum Curvature.

- Comparación entre trayectorias Planned y Actual.
- Comparison between Planned and Actual trajectories.

- Conversión entre sistemas SI, API, API-US Survey Feet y Mixed API.
- Conversion between SI, API, API-US Survey Feet, and Mixed API systems.

- Normalización de longitudes internas a metros.
- Internal length normalization to meters.

- Georreferenciación mediante coordenadas del wellhead y referencia del CRS.
- Georeferencing using wellhead coordinates and the CRS reference.

- Preparación de resultados para el Viewer sin modificar la trayectoria interna.
- Preparation of results for the Viewer without mutating the internal trajectory.


### Resultados direccionales / Directional results

Las trayectorias procesadas pueden incluir:

Processed trajectories may include:

- `md` — Measured Depth.
- `inc` — Inclination.
- `azi` — Azimuth.
- `deltaMd`
- `doglegDeg`
- `doglegRad`
- `ratioFactor`
- `deltaTvd`
- `tvd`
- `deltaNorth`
- `north`
- `deltaEast`
- `east`
- `verticalSection`
- `closureDistance`
- `dls`
- `buildRate`
- `turnRate`
- `toolface`

Las trayectorias georreferenciadas también pueden incluir:

Georeferenced trajectories may also include:

- `mapNorthing`
- `mapEasting`
- `elevationMsl`


---

## Método principal / Main Method

**Español:**

El cálculo principal de trayectoria utiliza el método **Minimum Curvature**.

Este método **Minimum Curvature construye una trayectoria suavizada entre estaciones de survey usando:

- Measured Depth.
- Inclination.
- Azimuth.
- Dogleg Angle.
- Ratio Factor.

Además, el Core integra el cálculo de valores direccionales derivados y el origen definido por el Tie-on.

**English:**

The main trajectory calculation uses the **Minimum Curvature** method.

This method constructs a smoothed trajectory between survey stations using:

- Measured Depth.
- Inclination.
- Azimuth.
- Dogleg Angle.
- Ratio Factor.

The Core also integrates derived directional calculations and the origin defined by the Tie-on.

### Flujo de cálculo / Calculation flow

```txt
Survey Dataset
      ↓
Dataset Validation
      ↓
Input Unit Normalization
      ↓
Tie-on Preparation
      ↓
Minimum Curvature
      ↓
Vertical Section and Directional Rates
      ↓
Local Trajectory in Internal Meters
```

### Entradas principales / Main inputs

Cada estación original contiene:

Each original station contains:

```txt
md
inc
azi
```

La configuración también puede definir un Tie-on con:

The configuration may also define a Tie-on with:

```txt
md
inc
azi
tvd
north
east
```

### Salidas principales / Main outputs
```txt
deltaMd
doglegDeg
doglegRad
ratioFactor
deltaTvd
tvd
deltaNorth
north
deltaEast
east
verticalSection
closureDistance
dls
buildRate
turnRate
toolface
```

### Unidad interna / Internal unit

**Español:**

Las longitudes utilizadas por la trayectoria procesada se normalizan internamente a metros, independientemente del sistema de unidades utilizado por los datos de entrada.

**English:**

Lengths used by the processed trajectory are internally normalized to meters, regardless of the unit system used by the input data.

### Precisión / Precision

**Español:**

Los cálculos conservan la precisión disponible de JavaScript Number. No se utiliza toFixed() dentro del motor matemático.

**English:**

Calculations preserve the available precision of JavaScript Number. toFixed() is not used inside the mathematical engine.

---

## Estructura del proyecto / Project Structure

```txt
erland-well-core/
├── examples/
│   └── basicSurvey.js
│
├── src/
│   ├── comparison/
│   │   ├── plannedActualComparison.js
│   │   └── surveyDatasetComparison.js
│   │
│   ├── constants/
│   │   ├── units.js
│   │   └── unitSystems.js
│   │
│   ├── coordinates/
│   │   ├── globalTrajectoryCoordinates.js
│   │   └── georeferencedSurveyDatasetProcessor.js
│   │
│   ├── format/
│   │   └── numberFormat.js
│   │
│   ├── interpolation/
│   │   └── trajectoryInterpolation.js
│   │
│   ├── math/
│   │   └── angles.js
│   │
│   ├── project/
│   │   ├── geographicReference.js
│   │   └── projectHierarchy.js
│   │
│   ├── survey/
│   │   ├── surveyAuditInformation.js
│   │   ├── surveyConfiguration.js
│   │   ├── surveyDataset.js
│   │   ├── surveyDatasetProcessor.js
│   │   ├── surveyProperties.js
│   │   ├── surveyTieOn.js
│   │   ├── surveyToolCatalog.js
│   │   ├── surveyUnitSettings.js
│   │   └── surveyValidationSettings.js
│   │
│   ├── trajectory/
│   │   ├── dls.js
│   │   ├── dogleg.js
│   │   ├── minimumCurvature.js
│   │   ├── ratioFactor.js
│   │   ├── steering.js
│   │   ├── trajectoryWithVerticalSection.js
│   │   └── verticalSection.js
│   │
│   ├── units/
│   │   ├── directionalRateConversion.js
│   │   ├── directionalRateCourseLength.js
│   │   ├── lengthConversion.js
│   │   └── surveyDatasetPresentation.js
│   │
│   ├── validation/
│   │   ├── geographicReferenceValidator.js
│   │   ├── surveyAuditInformationValidator.js
│   │   ├── surveyConfigurationValidator.js
│   │   ├── surveyDatasetValidator.js
│   │   ├── surveyPropertiesValidator.js
│   │   ├── surveyTieOnValidator.js
│   │   ├── surveyToolValidator.js
│   │   ├── surveyUnitSettingsValidator.js
│   │   ├── surveyValidationSettingsValidator.js
│   │   └── surveyValidator.js
│   │
│   ├── well/
│   │   └── wellLocation.js
│   │
│   └── index.js
│
├── tests/
│   ├── comparison tests
│   ├── coordinate tests
│   ├── survey model and validator tests
│   ├── trajectory calculation tests
│   ├── unit conversion tests
│   └── presentation tests
│
├── CHANGELOG.md
├── README.md
├── package.json
└── package-lock.json
```

### Separación de responsabilidades / Separation of responsibilities
```txt
project/
└── Jerarquía y referencia geográfica
    Project hierarchy and geographic reference

survey/
└── Modelos, configuración y procesamiento de surveys
    Survey models, configuration, and processing

trajectory/
└── Cálculos matemáticos de trayectoria
    Mathematical trajectory calculations

coordinates/
└── Conversión de trayectoria local a coordenadas globales
    Conversion from local trajectory to global coordinates

units/
└── Conversión de longitudes, tasas y presentación
    Length, rate, and presentation conversion

validation/
└── Validación de modelos y datos de entrada
    Model and input data validation

comparison/
└── Comparación entre trayectorias y datasets
    Trajectory and dataset comparison

well/
└── Coordenadas y elevaciones propias de cada pozo
    Coordinates and elevations belonging to each well
```

---

## Módulos principales / Main Modules

### `src/index.js`

**Español:**

Punto público de entrada de la librería. Reúne las funciones, constantes y modelos que pueden utilizar otras aplicaciones.

**English:**

Public entry point of the library. It exposes the functions, constants, and models that can be used by external applications.

Ejemplo / Example:

```js
import {
  processSurveyDataset,
  createSurveyDatasetPresentation,
  UNIT_SYSTEM,
} from "erland-well-core";
```

---

## Proyecto y ubicación / Project and Location

### `src/project/projectHierarchy.js`

**Español:**

Define la jerarquía principal utilizada para organizar compañías, proyectos, Sites, pozos y wellbores.

**English:**

Defines the main hierarchy used to organize companies, projects, Sites, wells, and wellbores.

```txt
Company
└── Project
    └── Site
        └── Well
            └── Wellbore
```

---

### `src/project/geographicReference.js`

**Español:**

Representa la referencia geográfica compartida por un Site.

Puede almacenar:

- CRS.
- Familia del sistema geodésico.
- Hemisferio.
- Unidad de coordenadas.
- Centro opcional del Site.
- Referencia vertical.

**English:**

Represents the geographic reference shared by a Site.

It may store:

- CRS.
- Geodetic system family.
- Hemisphere.
- Coordinate unit.
- Optional Site center.
- Vertical reference.

---

### `src/well/wellLocation.js`

**Español:**

Almacena la ubicación propia de cada pozo.

Incluye:

- Northing del wellhead.
- Easting del wellhead.
- Unidad de coordenadas.
- Ground Level.
- Elevación del wellhead.
- Survey datum.
- Elevación del datum sobre el nivel medio del mar.

**English:**

Stores the location belonging to each well.

It includes:

- Wellhead northing.
- Wellhead easting.
- Coordinate unit.
- Ground level.
- Wellhead elevation.
- Survey datum.
- Datum elevation above mean sea level.

**Importante / Important:**

El origen horizontal de la trayectoria global es el wellhead del pozo, no el centro del Site.

The horizontal origin of the global trajectory is the well's wellhead, not the Site center.

---

## Modelos de Survey / Survey Models

### `src/survey/surveyProperties.js`

**Español:**

Define las propiedades generales de un survey, como nombre, compañía y herramienta seleccionada.

**English:**

Defines the general properties of a survey, such as its name, company, and selected tool.

---

### `src/survey/surveyToolCatalog.js`

**Español:**

Permite representar herramientas disponibles para la adquisición de surveys.

**English:**

Represents tools available for survey acquisition.

---

### `src/survey/surveyTieOn.js`

**Español:**

Define el punto inicial desde el cual se calculará la trayectoria.

Puede incluir:

```txt
md
inc
azi
tvd
north
east
```

**English:**

Defines the initial point from which the trajectory will be calculated.

---

### `src/survey/surveyValidationSettings.js`

**Español:**

Contiene opciones relacionadas con la validación del survey.

**English:**

Contains options related to survey validation.

---

### `src/survey/surveyAuditInformation.js`

**Español:**

Conserva información de auditoría y trazabilidad del survey.

**English:**

Preserves survey audit and traceability information.

---

### `src/survey/surveyConfiguration.js`

**Español:**

Agrupa en una sola configuración:

- Propiedades generales.
- Tie-on.
- Opciones de validación.
- Información de auditoría.

**English:**

Groups the following into one configuration:

- General properties.
- Tie-on.
- Validation settings.
- Audit information.

---

### `src/survey/surveyDataset.js`

**Español:**

Representa un conjunto de estaciones de survey asociado a un wellbore.

Un dataset contiene:

```txt
id
wellboreId
type
configuration
unitSettings
stations
```

Los tipos principales son:

```txt
planned
actual
```

**English:**

Represents a collection of survey stations associated with a wellbore.

The primary dataset types are:

```txt
planned
actual
```

---

### `src/survey/surveyDatasetProcessor.js`

**Español:**

Valida y procesa un Survey Dataset completo.

Responsabilidades principales:

- Validar la configuración.
- Validar las estaciones.
- Normalizar las longitudes de entrada a metros.
- Normalizar el Tie-on.
- Crear un Tie-on sintético cuando corresponda.
- Ejecutar Minimum Curvature.
- Conservar las estaciones originales sin modificarlas.

**English:**

Validates and processes a complete Survey Dataset.

Main responsibilities:

- Validate the configuration.
- Validate the stations.
- Normalize input lengths to meters.
- Normalize the Tie-on.
- Create a synthetic Tie-on when required.
- Execute Minimum Curvature.
- Preserve the original stations without mutation.

Función principal / Main function:

```js
processSurveyDataset(dataset, options);
```

---

## Cálculos de trayectoria / Trajectory Calculations

### `src/trajectory/minimumCurvature.js`

**Español:**

Calcula la trayectoria usando el método Minimum Curvature.

**English:**

Calculates the trajectory using the Minimum Curvature method.

Función principal / Main function:

```js
calculateMinimumCurvature(surveys, options);
```

Entradas principales / Main inputs:

```txt
md
inc
azi
```

Salidas principales / Main outputs:

```txt
deltaMd
doglegDeg
doglegRad
ratioFactor
deltaTvd
tvd
deltaNorth
north
deltaEast
east
dls
buildRate
turnRate
toolface
```

---

### `src/trajectory/dogleg.js`

Incluye / Includes:

```js
calculateDoglegRad();
calculateDoglegDeg();
```

Calcula el Dogleg Angle entre dos estaciones.

Calculates the Dogleg Angle between two stations.

---

### `src/trajectory/ratioFactor.js`

Incluye / Includes:

```js
calculateRatioFactor();
```

Calcula el factor utilizado por Minimum Curvature para suavizar el intervalo entre estaciones.

Calculates the factor used by Minimum Curvature to smooth the interval between stations.

---

### `src/trajectory/dls.js`

Incluye / Includes:

```js
calculateDls();
```

Calcula Dogleg Severity usando Dogleg, Delta MD y la longitud de curso configurada.

Calculates Dogleg Severity using Dogleg, Delta MD, and the configured course length.

---

### `src/trajectory/steering.js`

Incluye / Includes:

```js
calculateBuildRate();
calculateTurnRate();
calculateToolface();
calculateSteeringRates();
```

Calcula tasas direccionales derivadas entre estaciones.

Calculates derived directional rates between stations.

---

### `src/trajectory/verticalSection.js`

Incluye / Includes:

```js
calculateVerticalSection();
```

Fórmula / Formula:

```txt
VS = North × cos(direction)
   + East × sin(direction)
```

---

### `src/trajectory/trajectoryWithVerticalSection.js`

**Español:**

Calcula una trayectoria y agrega Vertical Section a cada estación.

**English:**

Calculates a trajectory and adds Vertical Section to each station.

---

### `src/interpolation/trajectoryInterpolation.js`

**Español:**

Interpola una trayectoria en un MD determinado.

**English:**

Interpolates a trajectory at a given MD.

Función principal / Main function:

```js
interpolateTrajectoryAtMd();
```

---

## Coordenadas globales / Global Coordinates

### `src/coordinates/globalTrajectoryCoordinates.js`

**Español:**

Convierte la trayectoria local del pozo en coordenadas globales.

Calcula:

```txt
mapNorthing
mapEasting
elevationMsl
```

La conversión toma en cuenta:

- Unidad interna de la trayectoria.
- Unidad horizontal del CRS.
- Unidad de elevación del pozo.
- Coordenadas del wellhead.
- Elevación del survey datum.

**English:**

Converts the well's local trajectory into global coordinates.

The conversion considers:

- Internal trajectory unit.
- Horizontal CRS unit.
- Well elevation unit.
- Wellhead coordinates.
- Survey datum elevation.

Función principal / Main function:

```js
calculateGlobalTrajectoryCoordinates(
  trajectory,
  geographicReference,
  wellLocation,
  trajectoryLengthUnit,
);
```

---

### `src/coordinates/georeferencedSurveyDatasetProcessor.js`

**Español:**

Combina el procesamiento del Survey Dataset con la conversión a coordenadas globales.

**English:**

Combines Survey Dataset processing with global coordinate conversion.

Función principal / Main function:

```js
processGeoreferencedSurveyDataset(
  dataset,
  geographicReference,
  wellLocation,
  options,
);
```

Flujo / Flow:

```txt
Survey Dataset
      ↓
Internal trajectory in meters
      ↓
Wellhead coordinates
      ↓
CRS and elevation units
      ↓
Georeferenced trajectory
```

---

## Sistemas de unidades / Unit Systems

### `src/constants/unitSystems.js`

Define los sistemas de unidades disponibles.

Defines the available unit systems.

```txt
SI
API
API-US Survey Feet
Mixed API
```

Unidades lineales / Linear units:

```txt
m
ft
us_survey_ft
```

Tasas direccionales / Directional rates:

```txt
deg_per_30_m
deg_per_100_ft
deg_per_100_us_survey_ft
```

---

### `src/survey/surveyUnitSettings.js`

**Español:**

Define las unidades originales del dataset y la unidad interna utilizada para los cálculos.

**English:**

Defines the dataset's original units and the internal unit used for calculations.

Ejemplo / Example:

```js
{
  input: {
    unitSystem: "api",
    lengthUnit: "ft",
    directionalRateUnit: "deg_per_100_ft",
  },

  internal: {
    lengthUnit: "m",
  },
}
```

---

### `src/units/lengthConversion.js`

Incluye / Includes:

```js
convertLength();
isSupportedLengthUnit();
```

Conversiones soportadas / Supported conversions:

```txt
meters
international feet
US survey feet
```

Relaciones principales / Main relationships:

```txt
1 international foot = 0.3048 meters

1 US survey foot = 1200 / 3937 meters
```

---

### `src/units/directionalRateCourseLength.js`

**Español:**

Obtiene la longitud de referencia correspondiente a una unidad de tasa direccional.

**English:**

Returns the reference course length corresponding to a directional rate unit.

Ejemplos / Examples:

```txt
°/30 m
°/100 ft
°/100 US Survey ft
```

---

### `src/units/directionalRateConversion.js`

Incluye / Includes:

```js
convertDirectionalRate();
```

Convierte DLS, Build Rate y Turn Rate entre unidades compatibles.

Converts DLS, Build Rate, and Turn Rate between compatible units.

---

### `src/units/surveyDatasetPresentation.js`

Incluye / Includes:

```js
createSurveyDatasetPresentation();
```

**Español:**

Crea una copia de la trayectoria preparada para mostrar en el sistema de unidades solicitado.

**English:**

Creates a copy of the trajectory prepared for display in the requested unit system.

Sistemas disponibles / Available systems:

```txt
SI
API
API-US Survey Feet
Mixed API
```

Puede convertir:

```txt
MD
Delta MD
TVD
Delta TVD
North
East
Vertical Section
Closure Distance
Map Northing
Map Easting
Elevation MSL
DLS
Build Rate
Turn Rate
```

**Importante / Important:**

Esta función no modifica la trayectoria procesada ni vuelve a ejecutar Minimum Curvature.

This function does not mutate the processed trajectory or execute Minimum Curvature again.

---

## Comparación / Comparison

### `src/comparison/plannedActualComparison.js`

Incluye / Includes:

```js
comparePlannedActualByInterpolatedMd();
```

Compara una trayectoria Actual con una trayectoria Planned interpolada al mismo MD.

Compares an Actual trajectory with a Planned trajectory interpolated at the same MD.

---

### `src/comparison/surveyDatasetComparison.js`

**Español:**

Permite comparar Survey Datasets procesados.

**English:**

Supports comparison between processed Survey Datasets.

---

## Validación / Validation

La carpeta:

The folder:

```txt
src/validation/
```

contiene validadores independientes para:

contains independent validators for:

- Survey stations.
- Survey properties.
- Survey tools.
- Tie-on.
- Validation settings.
- Audit information.
- Survey configuration.
- Survey Dataset.
- Survey unit settings.
- Geographic reference.

**Español:**

Los procesadores ejecutan estas validaciones antes de realizar cálculos.

**English:**

Processors execute these validations before performing calculations.

---

## Formato numérico / Numeric Formatting

### `src/format/numberFormat.js`

Incluye / Includes:

```js
formatFixed();
```

**Español:**

Se utiliza únicamente para presentación o exportación.

No debe utilizarse dentro de cálculos internos.

**English:**

It is used only for presentation or export.

It must not be used inside internal calculations.


---

## Pruebas / Tests

**Español:**

La librería utiliza **Vitest** para comprobar los cálculos matemáticos, modelos, validadores, conversiones de unidades, procesamiento de datasets y georreferenciación.

**English:**

The library uses **Vitest** to verify mathematical calculations, models, validators, unit conversions, dataset processing, and georeferencing.

### Cobertura actual / Current coverage

Las pruebas incluyen:

Current tests include:

#### Cálculos matemáticos / Mathematical calculations

- Conversión entre grados y radianes.
- Conversion between degrees and radians.

- Dogleg Angle.
- Ratio Factor.
- Dogleg Severity.
- Minimum Curvature.
- Vertical Section.
- Build Rate.
- Turn Rate.
- Tool Face.

- Corrección angular al cruzar `0° / 360°`.
- Angular correction when crossing `0° / 360°`.

- Trayectorias verticales y direccionales.
- Vertical and directional trajectories.

- Interpolación por Measured Depth.
- Interpolation by Measured Depth.

#### Validación de surveys / Survey validation

- Validación de estaciones individuales.
- Individual station validation.

- Validación de listas de estaciones.
- Survey station list validation.

- Rechazo de MD negativo.
- Rejection of negative MD.

- Rechazo de MD no creciente.
- Rejection of non-increasing MD.

- Rechazo de inclinación fuera de rango.
- Rejection of out-of-range inclination.

- Rechazo de azimuth fuera de rango.
- Rejection of out-of-range azimuth.

- Validación de propiedades generales.
- General properties validation.

- Validación de herramientas.
- Survey tool validation.

- Validación de Tie-on.
- Tie-on validation.

- Validación de auditoría.
- Audit information validation.

- Validación de configuración completa.
- Complete configuration validation.

- Validación de Survey Datasets.
- Survey Dataset validation.

#### Modelos del proyecto / Project models

- Jerarquía Company, Project, Site, Well y Wellbore.
- Company, Project, Site, Well, and Wellbore hierarchy.

- Referencias geográficas.
- Geographic references.

- Coordenadas y elevaciones del pozo.
- Well coordinates and elevations.

- Configuración y propiedades del survey.
- Survey configuration and properties.

- Catálogo de herramientas.
- Survey tool catalog.

- Información de auditoría.
- Audit information.

#### Procesamiento de datasets / Dataset processing

- Procesamiento de Survey Datasets.
- Survey Dataset processing.

- Normalización de unidades de entrada a metros.
- Input unit normalization to meters.

- Normalización del Tie-on.
- Tie-on normalization.

- Conservación de las estaciones originales.
- Preservation of original stations.

- Generación de Tie-on sintético cuando corresponde.
- Synthetic Tie-on generation when required.

- Comparación entre datasets Planned y Actual.
- Comparison between Planned and Actual datasets.

#### Sistemas de unidades / Unit systems

- Perfiles SI.
- SI profiles.

- Perfiles API.
- API profiles.

- Perfiles API-US Survey Feet.
- API-US Survey Feet profiles.

- Perfiles Mixed API.
- Mixed API profiles.

- Conversión entre metros y pies internacionales.
- Conversion between meters and international feet.

- Conversión entre metros y US Survey Feet.
- Conversion between meters and US Survey Feet.

- Conversión exacta usando:

- Exact conversion using:

```txt
1 US Survey Foot = 1200 / 3937 meters
```

- Conversión de DLS, Build Rate y Turn Rate.
- Conversion of DLS, Build Rate, and Turn Rate.

- Conservación de precisión en conversiones de ida y vuelta.
- Precision preservation in round-trip conversions.

#### Georreferenciación / Georeferencing

- Conversión de North y East locales a coordenadas globales.
- Conversion of local North and East into global coordinates.

- Cálculo de `mapNorthing`.
- Calculation of `mapNorthing`.

- Cálculo de `mapEasting`.
- Calculation of `mapEasting`.

- Cálculo de `elevationMsl`.
- Calculation of `elevationMsl`.

- Conversión independiente de unidades horizontales y verticales.
- Independent horizontal and vertical unit conversion.

- Procesamiento de varios pozos dentro de un mismo Site.
- Processing of multiple wells within the same Site.

#### Presentación para el Viewer / Viewer presentation

- Conversión de trayectoria interna SI a API.
- Internal SI trajectory conversion to API.

- Conversión a API-US Survey Feet.
- Conversion to API-US Survey Feet.

- Conversión a Mixed API.
- Conversion to Mixed API.

- Conversión de coordenadas globales y elevaciones.
- Conversion of global coordinates and elevations.

- Comprobación de que la trayectoria original no es modificada.
- Verification that the original trajectory is not mutated.

- Flujo completo:

- Complete flow:

```txt
Input units
    ↓
Internal meters
    ↓
Trajectory calculation
    ↓
Presentation units
```

### Ejecutar todas las pruebas / Run all tests

```bash
npm test
```

En modo de una sola ejecución:

Single-run mode:

```bash
npx vitest run
```

Ejecutar un archivo específico:

Run a specific test file:

```bash
npx vitest run tests/surveyDatasetPresentation.test.js
```

### Estado actual / Current status

```txt
Test Files  42 passed (42)
Tests       201 passed (201)
```


---

## Ejemplos / Examples

### Ejemplo básico / Basic example

Archivo / File:

```txt
examples/basicSurvey.js
```

**Español:**

Ejemplo directo para calcular una trayectoria a partir de estaciones que contienen `MD`, `INC` y `AZI`.

**English:**

Direct example for calculating a trajectory from stations containing `MD`, `INC`, and `AZI`.

Ejecutar / Run:

```bash
npm run example:basic
```

---

### Flujo moderno con Survey Dataset / Modern Survey Dataset flow

Este flujo representa la arquitectura recomendada:

This flow represents the recommended architecture:

```txt
Original stations
       ↓
Survey Dataset
       ↓
Validation
       ↓
Internal normalization to meters
       ↓
Minimum Curvature
       ↓
Presentation unit conversion
```

Ejemplo / Example:

```js
import {
  createSurveyConfiguration,
  createSurveyDataset,
  createSurveyDatasetPresentation,
  createSurveyProperties,
  createSurveyUnitSettings,
  processSurveyDataset,
  UNIT_SYSTEM,
} from "erland-well-core";

/*
 * Configuración general del survey.
 * General survey configuration.
 */
const configuration =
  createSurveyConfiguration({
    general: createSurveyProperties({
      name: "Actual Survey 01",
      company: "Erland Well",

      surveyTool: {
        id: "gyro-tool-01",
      },
    }),
  });

/*
 * Las estaciones originales están en pies API.
 * Original stations are expressed in API feet.
 */
const dataset = createSurveyDataset({
  id: "survey-actual-01",
  wellboreId: "wellbore-01",
  type: "actual",
  configuration,

  unitSettings: createSurveyUnitSettings({
    inputUnitSystem: UNIT_SYSTEM.API,
  }),

  stations: [
    {
      md: 0,
      inc: 0,
      azi: 0,
    },
    {
      md: 100,
      inc: 5,
      azi: 90,
    },
    {
      md: 200,
      inc: 10,
      azi: 90,
    },
  ],
});

/*
 * El procesamiento conserva las estaciones originales
 * y calcula una trayectoria interna en metros.
 *
 * Processing preserves the original stations
 * and calculates an internal trajectory in meters.
 */
const processedDataset =
  processSurveyDataset(dataset);

/*
 * Se crea una copia preparada para mostrar en API.
 * A display-ready copy is created in API units.
 */
const presentation =
  createSurveyDatasetPresentation(
    processedDataset,
    UNIT_SYSTEM.API,
  );

console.log(
  presentation.trajectory,
);
```

### Cambio del sistema de presentación / Changing presentation units

La misma trayectoria procesada puede mostrarse en diferentes sistemas sin volver a calcular Minimum Curvature:

The same processed trajectory can be displayed in different systems without recalculating Minimum Curvature:

```js
const siPresentation =
  createSurveyDatasetPresentation(
    processedDataset,
    UNIT_SYSTEM.SI,
  );

const apiPresentation =
  createSurveyDatasetPresentation(
    processedDataset,
    UNIT_SYSTEM.API,
  );

const apiUsPresentation =
  createSurveyDatasetPresentation(
    processedDataset,
    UNIT_SYSTEM.API_US_SURVEY_FEET,
  );

const mixedApiPresentation =
  createSurveyDatasetPresentation(
    processedDataset,
    UNIT_SYSTEM.MIXED_API,
  );
```

### Sistemas disponibles / Available systems

```txt
SI
├── Distances: meters
└── Rates: °/30 m

API
├── Distances: international feet
└── Rates: °/100 ft

API-US Survey Feet
├── Distances: US survey feet
└── Rates: °/100 US survey ft

Mixed API
├── Distances: meters
└── Rates: °/100 ft
```

### Datos originales / Original data

**Español:**

El procesamiento y la presentación no modifican `dataset.stations`.

**English:**

Processing and presentation do not mutate `dataset.stations`.

```js
console.log(dataset.stations[1].md);
// 100

console.log(
  processedDataset.trajectory[1].md,
);
// 30.48 metros internos / internal meters

console.log(
  apiPresentation.trajectory[1].md,
);
// 100 pies / feet
```



----

## Precisión numérica / Numeric Precision

**Español:**

Los cálculos internos utilizan valores JavaScript `Number`, que trabajan con precisión de punto flotante de doble precisión.

El Core conserva los valores calculados sin aplicar redondeos después de cada operación.

**English:**

Internal calculations use JavaScript `Number` values, which operate with double-precision floating-point arithmetic.

The Core preserves calculated values without applying rounding after each operation.

### Reglas internas / Internal rules

- No se utiliza `toFixed()` dentro de los cálculos matemáticos.
- `toFixed()` is not used inside mathematical calculations.

- No se redondean MD, TVD, North, East ni tasas direccionales durante el procesamiento.
- MD, TVD, North, East, and directional rates are not rounded during processing.

- Las conversiones de unidades conservan el valor numérico completo disponible.
- Unit conversions preserve the complete available numeric value.

- Las conversiones de ida y vuelta se validan mediante tolerancias numéricas.
- Round-trip conversions are validated using numeric tolerances.

- El formato visual se mantiene separado de la lógica matemática.
- Visual formatting remains separate from mathematical logic.

### Unidad interna canónica / Canonical internal unit

**Español:**

Las longitudes de las trayectorias procesadas se normalizan a metros antes de ejecutar los cálculos principales.

**English:**

Processed trajectory lengths are normalized to meters before executing the main calculations.

```txt
Input:
m
ft
us_survey_ft

        ↓ conversion

Internal:
m
```

Esto permite que los cálculos matemáticos utilicen una sola unidad lineal interna.

This allows mathematical calculations to use one internal linear unit.

### Precisión de las conversiones / Conversion precision

Pies internacionales:

International feet:

```txt
1 ft = 0.3048 m
```

US Survey Feet:

```txt
1 US Survey Foot = 1200 / 3937 m
```

La relación de US Survey Feet se utiliza directamente, sin reemplazarla por un valor decimal redondeado.

The US Survey Feet relationship is used directly, without replacing it with a rounded decimal value.

### Tasas direccionales / Directional rates

Las tasas se convierten utilizando la relación entre sus longitudes de curso:

Directional rates are converted using the relationship between their course lengths:

```txt
°/30 m
°/100 ft
°/100 US Survey ft
```

Fórmula general / General formula:

```txt
targetRate =
  sourceRate
  × targetCourseLength
  ÷ sourceCourseLength
```

Ejemplo / Example:

```txt
5°/30 m
× 30.48 m
÷ 30 m
=
5.08°/100 ft
```

### Comparaciones numéricas en pruebas / Numeric comparisons in tests

**Español:**

Las pruebas utilizan tolerancias como `toBeCloseTo()` cuando una operación puede producir pequeñas diferencias de punto flotante.

**English:**

Tests use tolerances such as `toBeCloseTo()` when an operation may produce small floating-point differences.

Ejemplo / Example:

```js
expect(result).toBeCloseTo(
  expectedValue,
  12,
);
```

Esto no significa que el Core redondee a 12 decimales. La tolerancia se utiliza únicamente para comparar resultados en las pruebas.

This does not mean that the Core rounds values to 12 decimal places. The tolerance is used only for comparing results in tests.

### Presentación y exportación / Presentation and export

El redondeo debe aplicarse únicamente en:

Rounding should only be applied in:

```txt
Viewer
Reports
Tables
CSV exports
Printed values
User interface
```

Para presentación puede utilizarse:

For presentation, the following may be used:

```js
formatFixed(value, decimals);
```

**Importante / Important:**

```txt
Internal calculation value
        ≠
Formatted display string
```

La trayectoria procesada debe conservar el número original. La representación visual puede mostrar una versión formateada.

The processed trajectory must preserve the original number. The visual representation may display a formatted version.


---

## Scripts

### Instalar dependencias / Install dependencies

```bash
npm install
```

---

### Ejecutar las pruebas en modo observación / Run tests in watch mode

```bash
npm test
```

Vitest permanecerá esperando cambios:

Vitest will remain waiting for file changes:

```txt
PASS  Waiting for file changes...
press h to show help, press q to quit
```

Para salir, presiona:

To exit, press:

```txt
q
```

---

### Ejecutar todas las pruebas una sola vez / Run all tests once

```bash
npx vitest run
```

Este comando es útil para validaciones finales, integración continua y compilaciones automatizadas.

This command is useful for final validation, continuous integration, and automated builds.

---

### Ejecutar un archivo de prueba específico / Run a specific test file

```bash
npx vitest run tests/surveyDatasetProcessor.test.js
```

Otro ejemplo / Another example:

```bash
npx vitest run tests/surveyDatasetPresentation.test.js
```

---

### Ejecutar pruebas relacionadas con unidades / Run unit-related tests

```bash
npx vitest run tests/lengthConversion.test.js
```

```bash
npx vitest run tests/directionalRateConversion.test.js
```

```bash
npx vitest run tests/unitSystems.test.js
```

---

### Ejecutar pruebas de georreferenciación / Run georeferencing tests

```bash
npx vitest run tests/globalTrajectoryCoordinates.test.js
```

```bash
npx vitest run tests/georeferencedSurveyDatasetProcessor.test.js
```

---

### Ejecutar el ejemplo básico / Run the basic example

```bash
npm run example:basic
```

---

### Estado actual de la suite / Current suite status

```txt
Test Files  42 passed (42)
Tests       201 passed (201)
```



---

## Steering Calculations / Cálculos direccionales

**Español:**

`erland-well-core` calcula valores direccionales derivados entre estaciones consecutivas:

- Build Rate.
- Turn Rate.
- Tool Face.

**English:**

`erland-well-core` calculates derived directional values between consecutive stations:

- Build Rate.
- Turn Rate.
- Tool Face.

Estos valores se calculan junto con Minimum Curvature mediante:

These values are calculated together with Minimum Curvature through:

```js
calculateSteeringRates();
```

También pueden calcularse individualmente:

They may also be calculated individually:

```js
calculateBuildRate();
calculateTurnRate();
calculateToolface();
```

---

### Build Rate / Tasa de construcción

**Español:**

Mide el cambio de inclinación entre dos estaciones por una longitud de curso determinada.

Un valor positivo representa Build y un valor negativo representa Drop.

**English:**

Measures the inclination change between two stations over a defined course length.

A positive value represents Build, while a negative value represents Drop.

Fórmula / Formula:

```txt
Build Rate =
  (INC₂ - INC₁)
  ÷ Delta MD
  × Course Length
```

Ejemplo / Example:

```txt
INC₁ = 10°
INC₂ = 15°
Delta MD = 100 ft
Course Length = 100 ft

Build Rate = 5°/100 ft
```

---

### Turn Rate / Tasa de giro

**Español:**

Mide el cambio de azimuth entre dos estaciones por una longitud de curso determinada.

La diferencia de azimuth utiliza la ruta angular más corta para evitar errores al cruzar `0°` y `360°`.

**English:**

Measures the azimuth change between two stations over a defined course length.

The azimuth difference uses the shortest angular path to avoid errors when crossing `0°` and `360°`.

Fórmula / Formula:

```txt
Turn Rate =
  Shortest Azimuth Difference
  ÷ Delta MD
  × Course Length
```

Ejemplo / Example:

```txt
AZI₁ = 359°
AZI₂ = 1°

Shortest difference = +2°
```

Esto evita interpretar el cambio como:

This prevents interpreting the change as:

```txt
1° - 359° = -358°
```

Convención / Convention:

```txt
Positive Turn Rate → Right turn
Negative Turn Rate → Left turn
```

---

### Tool Face / Cara de herramienta

**Español:**

Representa la orientación combinada de Build Rate y Turn Rate.

El valor se normaliza dentro del rango:

**English:**

Represents the combined orientation of Build Rate and Turn Rate.

The value is normalized within the range:

```txt
0° ≤ Tool Face < 360°
```

Convención de referencia / Reference convention:

```txt
0°   = Build puro / Pure build
90°  = Giro derecho puro / Pure right turn
180° = Drop puro / Pure drop
270° = Giro izquierdo puro / Pure left turn
```

El Tool Face derivado se calcula mediante la relación angular entre Build Rate y Turn Rate.

The derived Tool Face is calculated from the angular relationship between Build Rate and Turn Rate.

---

### Unidades / Units

Build Rate, Turn Rate y DLS utilizan la longitud de curso correspondiente al sistema de unidades.

Build Rate, Turn Rate, and DLS use the course length corresponding to the unit system.

```txt
SI
└── °/30 m

API
└── °/100 ft

API-US Survey Feet
└── °/100 US Survey ft

Mixed API
└── °/100 ft
```

### Conversión de tasas / Rate conversion

Las tasas pueden convertirse sin recalcular la trayectoria mediante:

Rates may be converted without recalculating the trajectory through:

```js
convertDirectionalRate(
  value,
  fromRateUnit,
  toRateUnit,
);
```

Ejemplo / Example:

```txt
5°/30 m
=
5.08°/100 ft
```

La conversión usa las longitudes físicas de curso y no aplica redondeos internos.

The conversion uses the physical course lengths and does not apply internal rounding.

---

### Primera estación / First station

**Español:**

Cuando una tasa no puede calcularse por falta de una estación anterior, el resultado puede ser `null`.

**English:**

When a rate cannot be calculated because there is no previous station, the result may be `null`.

Ejemplo / Example:

```js
{
  buildRate: null,
  turnRate: null,
  toolface: null,
}
```




---

## Planned vs Actual Comparison / Comparación Plan vs Real

**Español:**

`erland-well-core` permite comparar una trayectoria real contra una trayectoria propuesta.

Como las estaciones reales normalmente no coinciden exactamente con los MD del plan, el Core interpola la trayectoria Planned en el MD de cada estación Actual antes de calcular las diferencias.

**English:**

`erland-well-core` supports comparing an Actual trajectory against a Planned trajectory.

Because actual stations usually do not exactly match the Planned MD values, the Core interpolates the Planned trajectory at each Actual station MD before calculating differences.

---

### Por qué se necesita interpolación / Why interpolation is needed

Ejemplo / Example:

```txt
Planned trajectory:
MD 1000
MD 1100
MD 1200

Actual trajectory:
MD 947.35
MD 1068.20
MD 1189.70
```

No sería correcto comparar directamente:

It would not be correct to compare directly:

```txt
Actual MD 1068.20
against
Planned MD 1100
```

El Core calcula primero:

The Core first calculates:

```txt
Planned trajectory interpolated at MD 1068.20
```

Luego compara ambas estaciones en el mismo MD:

It then compares both stations at the same MD:

```txt
Actual at MD 1068.20
vs
Planned interpolated at MD 1068.20
```

---

### Comparación de trayectorias / Trajectory comparison

Función principal / Main function:

```js
comparePlannedActualByInterpolatedMd(
  plannedTrajectory,
  actualTrajectory,
);
```

Flujo / Flow:

```txt
Planned trajectory
        ↓
Interpolation at each Actual MD
        ↓
Actual trajectory
        ↓
Calculated deltas
```

Ejemplo / Example:

```js
import {
  calculateTrajectoryWithVerticalSection,
  comparePlannedActualByInterpolatedMd,
} from "erland-well-core";

const plannedSurveys = [
  {
    md: 0,
    inc: 0,
    azi: 0,
  },
  {
    md: 1000,
    inc: 10,
    azi: 90,
  },
  {
    md: 2000,
    inc: 20,
    azi: 90,
  },
  {
    md: 3000,
    inc: 30,
    azi: 90,
  },
];

const actualSurveys = [
  {
    md: 0,
    inc: 0,
    azi: 0,
  },
  {
    md: 947.35,
    inc: 11.2,
    azi: 91.5,
  },
  {
    md: 1888.7,
    inc: 19.4,
    azi: 88.8,
  },
  {
    md: 2765.45,
    inc: 31.1,
    azi: 92.2,
  },
];

const options = {
  dlsCourseLength: 100,
  verticalSectionDirection: 90,
};

const plannedTrajectory =
  calculateTrajectoryWithVerticalSection(
    plannedSurveys,
    options,
  );

const actualTrajectory =
  calculateTrajectoryWithVerticalSection(
    actualSurveys,
    options,
  );

const comparison =
  comparePlannedActualByInterpolatedMd(
    plannedTrajectory,
    actualTrajectory,
  );

console.log(comparison);
```

---

### Comparación de Survey Datasets / Survey Dataset comparison

El flujo moderno utiliza datasets procesados:

The modern flow uses processed datasets:

```js
compareSurveyDatasets(
  plannedDataset,
  actualDataset,
);
```

Flujo recomendado / Recommended flow:

```txt
Planned Survey Dataset
        ↓
Validation and processing
        ↓
Planned trajectory
        │
        ├───────────────┐
        │               │
Actual Survey Dataset   │
        ↓               │
Validation and processing
        ↓               │
Actual trajectory       │
        │               │
        └──── Comparison by interpolated MD
```

**Español:**

La comparación de datasets conserva el contexto del Survey Dataset, incluyendo sus identificadores, tipo y trayectoria procesada.

**English:**

Dataset comparison preserves the Survey Dataset context, including its identifiers, type, and processed trajectory.

---

### Valores comparados / Compared values

La comparación puede calcular diferencias para:

The comparison may calculate differences for:

```txt
deltaInc
deltaAzi
deltaTvd
deltaNorth
deltaEast
deltaVerticalSection
deltaDls
deltaClosureDistance
```

Cada resultado también puede conservar:

Each result may also preserve:

```txt
md
planned
actual
plannedWasInterpolated
deltas
```

---

### Diferencia de azimuth / Azimuth difference

**Español:**

La diferencia de azimuth utiliza la ruta angular más corta.

**English:**

Azimuth difference uses the shortest angular path.

Ejemplo / Example:

```txt
Actual AZI = 1°
Planned AZI = 359°
```

Resultado correcto / Correct result:

```txt
Delta AZI = +2°
```

No se utiliza:

The following is not used:

```txt
1° - 359° = -358°
```

Esto evita saltos artificiales cuando una trayectoria cruza `0° / 360°`.

This avoids artificial jumps when a trajectory crosses `0° / 360°`.

---

### Estaciones interpoladas / Interpolated stations

El campo:

The field:

```txt
plannedWasInterpolated
```

indica si la estación Planned fue calculada mediante interpolación.

indicates whether the Planned station was calculated through interpolation.

Ejemplo / Example:

```js
{
  md: 1068.2,

  plannedWasInterpolated: true,

  planned: {
    inc: 10.682,
    azi: 90,
  },

  actual: {
    inc: 11.2,
    azi: 91.5,
  },

  deltas: {
    deltaInc: 0.518,
    deltaAzi: 1.5,
  },
}
```

---

### Requisitos de unidades / Unit requirements

**Español:**

Las trayectorias comparadas deben utilizar una base de unidades compatible.

El flujo recomendado consiste en comparar las trayectorias procesadas internamente en metros y convertir únicamente la presentación final.

**English:**

Compared trajectories must use a compatible unit basis.

The recommended flow is to compare internally processed trajectories in meters and convert only the final presentation.

```txt
Input systems
    ↓
Internal meters
    ↓
Planned vs Actual comparison
    ↓
Presentation conversion
```

Esto evita comparar valores físicamente equivalentes expresados en unidades diferentes.

This prevents comparing physically equivalent values expressed in different units.

---

### Alcance actual / Current scope

La comparación actual se enfoca en diferencias geométricas y direccionales entre Planned y Actual.

The current comparison focuses on geometric and directional differences between Planned and Actual.

Los cálculos futuros de anticollision utilizarán módulos independientes para:

Future anticollision calculations will use separate modules for:

```txt
Closest Approach 3D
Center-to-center distance
Ellipsoid separation
Separation Factor
Reference and offset wells
```

Estas funciones todavía no forman parte de esta versión.

These functions are not yet part of this version.






---

## Versión / Version

```txt
Package version: 0.5.0
Development status: Active
Release status: Unreleased changes documented in CHANGELOG.md
```

**Español:**

El número de versión del paquete es `0.5.0`. Los módulos de proyecto, Survey Dataset, georreferenciación y sistemas de unidades se encuentran documentados actualmente bajo la sección `[0.5.0]` del `CHANGELOG.md`.

**English:**

The package version is `0.5.0`. Project, Survey Dataset, georeferencing, and unit-system modules are currently documented under the `[0.5.0]` section of `CHANGELOG.md`.

---

### Capacidades actuales / Current capabilities

#### Trayectorias / Trajectories

- Cálculo de trayectoria mediante Minimum Curvature.
- Trajectory calculation using Minimum Curvature.

- Dogleg Angle y Ratio Factor.
- Dogleg Angle and Ratio Factor.

- Dogleg Severity.
- Vertical Section.

- Build Rate.
- Turn Rate.
- Tool Face.

- Interpolación de trayectorias por MD.
- Trajectory interpolation by MD.

#### Planned vs Actual

- Comparación de trayectoria Planned contra Actual.
- Planned versus Actual trajectory comparison.

- Interpolación Planned al MD de cada estación Actual.
- Planned interpolation at each Actual station MD.

- Diferencia angular corta de azimuth.
- Shortest angular azimuth difference.

- Comparación de Survey Datasets procesados.
- Processed Survey Dataset comparison.

#### Proyecto y Survey / Project and Survey

- Jerarquía Company, Project, Site, Well y Wellbore.
- Company, Project, Site, Well, and Wellbore hierarchy.

- Modelos de configuración de survey.
- Survey configuration models.

- Propiedades generales.
- General properties.

- Catálogo de herramientas.
- Survey tool catalog.

- Tie-on.
- Validation settings.

- Información de auditoría.
- Audit information.

- Survey Datasets Planned y Actual.
- Planned and Actual Survey Datasets.

#### Procesamiento / Processing

- Validación integral antes de calcular.
- Complete validation before calculation.

- Normalización de longitudes a metros internos.
- Length normalization to internal meters.

- Normalización del Tie-on.
- Tie-on normalization.

- Conservación de las estaciones originales.
- Preservation of original stations.

- Procesamiento de datasets completos.
- Complete dataset processing.

#### Sistemas de unidades / Unit systems

```txt
SI
API
API-US Survey Feet
Mixed API
```

Unidades lineales / Linear units:

```txt
m
ft
us_survey_ft
```

Tasas direccionales / Directional rates:

```txt
°/30 m
°/100 ft
°/100 US Survey ft
```

- Conversión entre metros, pies internacionales y US Survey Feet.
- Conversion between meters, international feet, and US Survey Feet.

- Conversión de DLS, Build Rate y Turn Rate.
- Conversion of DLS, Build Rate, and Turn Rate.

- Uso de la relación exacta `1200 / 3937` para US Survey Feet.
- Use of the exact `1200 / 3937` relationship for US Survey Feet.

#### Georreferenciación / Georeferencing

- Referencia geográfica compartida por Site.
- Geographic reference shared by a Site.

- Coordenadas de wellhead propias de cada Well.
- Wellhead coordinates belonging to each Well.

- Conversión de North y East locales a coordenadas globales.
- Conversion of local North and East into global coordinates.

- Cálculo de `mapNorthing`.
- Calculation of `mapNorthing`.

- Cálculo de `mapEasting`.
- Calculation of `mapEasting`.

- Cálculo de `elevationMsl`.
- Calculation of `elevationMsl`.

- Conversión independiente de unidades horizontales y verticales.
- Independent conversion of horizontal and vertical units.

#### Presentación para aplicaciones / Application presentation

- Preparación de trayectorias para SI, API, API-US Survey Feet y Mixed API.
- Preparation of trajectories for SI, API, API-US Survey Feet, and Mixed API.

- Conversión de unidades sin volver a ejecutar Minimum Curvature.
- Unit conversion without executing Minimum Curvature again.

- Conservación de la trayectoria procesada original.
- Preservation of the original processed trajectory.

- Separación entre cálculo interno y formato visual.
- Separation between internal calculation and visual formatting.

---

### Arquitectura de unidades / Unit architecture

```txt
Original input values
        ↓
Input unit metadata
        ↓
Normalization to internal meters
        ↓
Trajectory calculation
        ↓
Optional georeferencing
        ↓
Presentation conversion
```

**Español:**

Las estaciones originales permanecen en sus unidades de entrada. La trayectoria procesada utiliza metros internamente y la representación final puede convertirse al sistema requerido por el Viewer.

**English:**

Original stations remain in their input units. The processed trajectory uses meters internally, and the final representation may be converted to the system requested by the Viewer.

---

### Estado de pruebas / Test status

```txt
Test Files  42 passed (42)
Tests       201 passed (201)
```

---

### Fuera del alcance actual / Not currently included

Las siguientes funciones están planificadas para etapas posteriores y todavía no forman parte de esta versión:

The following functions are planned for later stages and are not yet part of this version:

```txt
ISCWSA error models
Survey uncertainty propagation
Closest Approach 3D
Error ellipsoids
Ellipsoid separation
Separation Factor
Ladder Plot
Separation Factor Plot
Anticollision alerts
Stop Drilling Now rules
```

**Español:**

Estas funciones deberán implementarse y validarse en módulos independientes antes de documentarse como capacidades disponibles.

**English:**

These functions must be implemented and validated in independent modules before being documented as available capabilities.



---

## Autor / Author

Erland Ruiz Rivera
