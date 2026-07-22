# Changelog
## [0.5.0] - Project, Survey, Georeferencing and Unit Systems

**Español:**

Se incorporaron las bases profesionales para representar proyectos, pozos, wellbores, configuraciones de survey, referencias geográficas y trayectorias georreferenciadas.

También se implementó una arquitectura de unidades que conserva los datos originales de entrada, normaliza los cálculos internos a metros y genera representaciones de salida para diferentes sistemas de unidades sin modificar ni recalcular la trayectoria interna.

**English:**

Added professional foundations for representing projects, wells, wellbores, survey configurations, geographic references, and georeferenced trajectories.

A unit architecture was also implemented that preserves the original input data, normalizes internal calculations to meters, and generates output representations for different unit systems without modifying or recalculating the internal trajectory.

### Agregado / Added

#### Jerarquía del proyecto / Project hierarchy

* Jerarquía de entidades:

* Entity hierarchy:

```txt
Company
└── Project
    └── Site
        └── Well
            └── Wellbore
                └── Design / Survey
```

* Nuevos modelos para representar la estructura del proyecto.
* New models for representing the project structure.
* Nuevo módulo src/project/projectHierarchy.js.
* New module src/project/projectHierarchy.js.

### Referencia geográfica / Geographic reference
* Modelo de referencia geográfica para definir CRS, sistema geodésico, hemisferio, ubicación central del Site y referencia vertical.
* Geographic reference model for defining the CRS, geodetic system, hemisphere, Site center location, and vertical reference.
* Validación de referencias geográficas.
* Geographic reference validation.
* Nuevos módulos:
* New modules:
    * src/project/geographicReference.js
    * src/validation/geographicReferenceValidator.js

### Ubicación del pozo / Well location
* Modelo independiente para almacenar las coordenadas del wellhead y las elevaciones de cada pozo.
* Independent model for storing each well's wellhead coordinates and elevations.
* El origen horizontal de una trayectoria global corresponde al wellhead del pozo y no al centro del Site.
* The horizontal origin of a global trajectory corresponds to the well's wellhead and not to the Site center.
* Nuevo módulo src/well/wellLocation.js.
* New module src/well/wellLocation.js.


### Configuración de Survey / Survey configuration
* Nuevos modelos y validadores para:
* New models and validators for:
  * Propiedades generales del survey / General survey properties.
  * Catálogo y selección de herramientas / Survey tool catalog and selection.
  * Tie-on del survey / Survey tie-on.
  * Opciones de validación / Validation settings.
  * Información de auditoría / Audit information.
  * Configuración completa del survey / Complete survey configuration.
  * Dataset de survey / Survey dataset.
* Nuevos módulos principales:
* New primary modules:
  * src/survey/surveyProperties.js
  * src/survey/surveyToolCatalog.js
  * src/survey/surveyTieOn.js
  * src/survey/surveyValidationSettings.js
  * src/survey/surveyAuditInformation.js
  * src/survey/surveyConfiguration.js
  * src/survey/surveyDataset.js

### Procesamiento de Survey / Survey processing
* Nuevo procesador de datasets de survey.
* New survey dataset processor.
* Validación integral antes de calcular la trayectoria.
* Complete validation before trajectory calculation.
* Normalización de MD, TVD, North, East y Tie-on a metros internos.
* Normalization of MD, TVD, North, East, and Tie-on values to internal meters.
* Conservación de las estaciones originales en sus unidades de entrada.
* Preservation of original stations in their input units.
* Soporte para Tie-on sintético cuando sea necesario.
* Support for a synthetic Tie-on station when required.
* Nuevo módulo src/survey/surveyDatasetProcessor.js.
* New module src/survey/surveyDatasetProcessor.js.

### Sistemas de unidades / Unit systems
* Nuevos perfiles de unidades:
* New unit profiles:

```txt
SI
API
API-US Survey Feet
Mixed API
```

* Unidades lineales soportadas:
* Supported linear units:

```txt
Meters
International Feet
US Survey Feet
```

* Unidades de tasas direccionales soportadas:
* Supported directional rate units:

```txt
°/30 m
°/100 ft
°/100 US Survey ft
```

* Conversión exacta de US Survey Feet usando:
* Exact US Survey Feet conversion using:
```txt
1 US Survey Foot = 1200 / 3937 meters
```

* Nuevos módulos:
* New modules:
  * src/constants/unitSystems.js
  * src/units/lengthConversion.js
  * src/units/directionalRateCourseLength.js
  * src/units/directionalRateConversion.js
  * src/survey/surveyUnitSettings.js
  * src/validation/surveyUnitSettingsValidator.js

### Georreferenciación / Georeferencing
* Conversión de coordenadas locales North y East a coordenadas globales del CRS.
* Conversion of local North and East coordinates into global CRS coordinates.
* Cálculo de elevación sobre el nivel medio del mar usando TVD y el datum del pozo.
* Calculation of elevation above mean sea level using TVD and the well datum.
* Conversión independiente entre la unidad interna de la trayectoria, la unidad horizontal del CRS y la unidad vertical del pozo.
* Independent conversion between the internal trajectory unit, horizontal CRS unit, and well vertical unit.
* Procesamiento georreferenciado completo de Survey Datasets.
* Complete georeferenced Survey Dataset processing.
* Nuevos módulos:
* New modules:
  * src/coordinates/globalTrajectoryCoordinates.js
  * src/coordinates/georeferencedSurveyDatasetProcessor.js

### Comparación de datasets / Dataset comparison
* Soporte para comparar datasets de survey procesados.
* Support for comparing processed survey datasets.
* Nuevo módulo src/comparison/surveyDatasetComparison.js.
* New module src/comparison/surveyDatasetComparison.js.

### Presentación para el Viewer / Viewer presentation
* Nueva función createSurveyDatasetPresentation().
* New createSurveyDatasetPresentation() function.
* Generación de una copia de presentación en SI, API, API-US Survey Feet o Mixed API.
* Generation of a presentation copy in SI, API, API-US Survey Feet, or Mixed API.
* Conversión de MD, TVD, desplazamientos, coordenadas globales y elevaciones.
* Conversion of MD, TVD, displacements, global coordinates, and elevations.
* Conversión de DLS, Build Rate y Turn Rate.
* Conversion of DLS, Build Rate, and Turn Rate.
* La representación de salida no modifica la trayectoria procesada original.
* The output representation does not mutate the original processed trajectory.
* No se aplica redondeo interno ni toFixed() durante las conversiones.
* No internal rounding or toFixed() is applied during conversions.
* Nuevo módulo src/units/surveyDatasetPresentation.js.
* New module src/units/surveyDatasetPresentation.js.

### Mejorado / Improved
* calculateMinimumCurvature() ahora puede trabajar con una longitud de curso direccional suministrada por el sistema de unidades.
* calculateMinimumCurvature() can now use a directional course length supplied by the unit system.
* El procesamiento de datasets utiliza metros como unidad lineal interna canónica.
* Dataset processing uses meters as the canonical internal linear unit.
* La georreferenciación recibe explícitamente la unidad interna de la trayectoria.
* Georeferencing explicitly receives the trajectory's internal unit.
* Los cálculos y las conversiones conservan la precisión de JavaScript sin redondeos anticipados.
* Calculations and conversions preserve JavaScript precision without premature rounding.

### Pruebas / Tests

Se agregaron pruebas para:

Added tests for:

* Jerarquía del proyecto / Project hierarchy.
* Referencias geográficas / Geographic references.
* Ubicación y elevaciones del pozo / Well location and elevations.
* Configuración y validación de surveys / Survey configuration and validation.
* Procesamiento y comparación de datasets / Dataset processing and comparison.
* Sistemas y perfiles de unidades / Unit systems and profiles.
* Conversión de metros, pies internacionales y US Survey Feet / Conversion of meters, international feet, and US Survey Feet.
* Conversión de tasas direccionales / Directional rate conversion.
* Coordenadas globales y georreferenciación / Global coordinates and georeferencing.
* Presentaciones SI, API, API-US Survey Feet y Mixed API / SI, API, API-US Survey Feet, and Mixed API presentations.
* Flujos completos de entrada, normalización interna y presentación / Complete input, internal normalization, and presentation flows.

### Estado actual de pruebas / Current test status
```txt
Test Files  42 passed (42)
Tests       201 passed (201)
```

## [0.4.0] - Build Rate, Turn Rate and Tool Face

**Español:**
Se agregó soporte para calcular valores direccionales derivados entre estaciones de survey: Build Rate, Turn Rate y Tool Face.

**English:**
Added support for calculating derived directional values between survey stations: Build Rate, Turn Rate, and Tool Face.

### Agregado / Added

* Nueva función `calculateBuildRate()`.

* New function `calculateBuildRate()`.

* Nueva función `calculateTurnRate()`.

* New function `calculateTurnRate()`.

* Nueva función `calculateToolface()`.

* New function `calculateToolface()`.

* Nueva función `calculateSteeringRates()`.

* New function `calculateSteeringRates()`.

* Nuevo archivo `src/trajectory/steering.js`.

* New file `src/trajectory/steering.js`.

* Nuevas salidas dentro de `calculateMinimumCurvature()`:

* New outputs inside `calculateMinimumCurvature()`:

  * `buildRate`
  * `turnRate`
  * `toolface`

### Unidades / Units

**Español:**
Build Rate y Turn Rate usan la misma longitud de curso configurada para DLS.

**English:**
Build Rate and Turn Rate use the same course length configured for DLS.

```txt
Feet   → °/100ft
Meters → °/30m
```
---

Convención de referencia / Reference convention:

0°   = Build puro / Pure build
90°  = Giro derecho puro / Pure right turn
180° = Drop puro / Pure drop
270° = Giro izquierdo puro / Pure left turn

El Tool Face puede tomar cualquier valor entre 0° y 360°.
Tool Face can take any value between 0° and 360°.

## [0.3.0] - Planned vs Actual Interpolated Comparison

**Español:**
Se agregó soporte inicial para comparar una trayectoria real contra una trayectoria propuesta usando interpolación por MD real.

**English:**
Added initial support for comparing an actual trajectory against a planned trajectory using interpolation by actual MD.

### Agregado / Added

* Nueva función `comparePlannedActualByInterpolatedMd()`.

* New function `comparePlannedActualByInterpolatedMd()`.

* Nueva función `interpolateTrajectoryAtMd()`.

* New function `interpolateTrajectoryAtMd()`.

* Nuevas utilidades angulares:

* New angle utilities:

  * `normalizeAngleDeg()`
  * `calculateAngleDifferenceDeg()`
  * `interpolateAngleDeg()`

* Interpolación del pozo propuesto al MD de cada estación real.

* Interpolation of the planned well at each actual survey station MD.

* Comparación de resultados calculados entre trayectoria real y trayectoria propuesta interpolada.

* Comparison of calculated results between actual trajectory and interpolated planned trajectory.

### Campos comparados / Compared Fields

La comparación permite calcular diferencias para:

The comparison can calculate differences for:

* `deltaInc`
* `deltaAzi`
* `deltaTvd`
* `deltaNorth`
* `deltaEast`
* `deltaVerticalSection`
* `deltaDls`
* `deltaClosureDistance`

También conserva los valores calculados de cada estación:

It also preserves the calculated values for each station:

* `deltaMd`
* `doglegDeg`
* `doglegRad`
* `ratioFactor`
* `deltaTvd`
* `tvd`
* `deltaNorth`
* `north`
* `deltaEast`
* `east`
* `verticalSection`
* `dls`

### Mejorado / Improved

* El cálculo de diferencia de azimuth ahora usa la diferencia angular más corta.
* Azimuth difference now uses the shortest angular difference.

Ejemplo / Example:

```txt
Actual AZI = 1°
Planned AZI = 359°
Delta AZI = +2°
```

Esto evita resultados incorrectos como:

This avoids incorrect results such as:

```txt
1° - 359° = -358°
```

### Notas / Notes

**Español:**
Esta versión está pensada para casos reales donde los surveys del pozo real no coinciden exactamente con los surveys del pozo propuesto.

**English:**
This version is designed for real cases where actual survey stations do not exactly match planned survey stations.

**Español:**
El flujo recomendado es calcular primero ambas trayectorias usando `calculateTrajectoryWithVerticalSection()` y luego comparar con `comparePlannedActualByInterpolatedMd()`.

**English:**
The recommended flow is to first calculate both trajectories using `calculateTrajectoryWithVerticalSection()` and then compare them with `comparePlannedActualByInterpolatedMd()`.

---

## [0.2.0] - Vertical Section Support

**Español:**  
Se agregó soporte para cálculo de Vertical Section dentro del core.

**English:**  
Added support for Vertical Section calculation inside the core.

### Agregado / Added

- Nueva función `calculateVerticalSection()`.
- New function `calculateVerticalSection()`.

- Nueva función `calculateTrajectoryWithVerticalSection()`.
- New function `calculateTrajectoryWithVerticalSection()`.

- Cálculo de Vertical Section usando North, East y Vertical Section Direction.
- Vertical Section calculation using North, East, and Vertical Section Direction.

- Pruebas unitarias para `calculateVerticalSection()`.
- Unit tests for `calculateVerticalSection()`.

- Pruebas unitarias para `calculateTrajectoryWithVerticalSection()`.
- Unit tests for `calculateTrajectoryWithVerticalSection()`.

### Fórmula / Formula

```txt
VS = North * cos(direction) + East * sin(direction)
```
---
## [0.1.0] - Initial Core Version

**Español:**
Primera versión del motor matemático base para cálculos de pozos direccionales.

**English:**
First version of the core mathematical engine for directional well calculations.

### Incluye / Includes

* Cálculo de trayectoria usando Minimum Curvature / Trajectory calculation using Minimum Curvature.
* Cálculo de Dogleg Angle / Dogleg Angle calculation.
* Cálculo de Ratio Factor / Ratio Factor calculation.
* Cálculo de Dogleg Severity / Dogleg Severity calculation.
* Soporte para DLS en grados por 100 ft / Support for DLS in degrees per 100 ft.
* Soporte para DLS en grados por 30 m / Support for DLS in degrees per 30 m.
* Validación de estaciones de survey / Survey station validation.
* Validación de listas de surveys / Survey list validation.
* Formato visual de números con 15 decimales / Visual number formatting with 15 decimal places.
* Ejemplo básico en consola / Basic console example.
* Pruebas unitarias con Vitest / Unit tests with Vitest.

### Estado de pruebas / Test Status

```txt
Test Files  7 passed (7)
Tests       29 passed (29)
```
