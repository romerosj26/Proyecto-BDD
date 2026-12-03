# Parte 1. Normalización de la base de datos de la concesionaria

Base de datos del proyecto propio: concesionaria dedicada a la venta y renta de automóviles (PostgreSQL 16). Equipo: Romero Sayún Jonathan (2025630298) y Morales González Emmanuel (2025630602), grupo 3CV4.

Notación: `X → Y` significa que el valor de `X` determina el de `Y`; `X⁺` es el cierre de `X` bajo el conjunto de dependencias en curso.

## 1.1. Semántica de cada tabla frente a las cuatro pautas de diseño

Las cuatro pautas son: **(P1)** semántica clara, **(P2)** sin anomalías de inserción, borrado ni actualización por información repetida, **(P3)** pocos valores nulos y **(P4)** sin tuplas espurias al reunir tablas.

| Tabla | Cada fila es… | P1 | P2 | P3 | P4 |
|---|---|---|---|---|---|
| `cliente` | una persona que ha tratado con la concesionaria, con su correo y su domicilio | Sólo describe a la persona; teléfonos, compras y rentas viven en otras tablas. | Un cambio de domicilio se hace en una sola fila. Un cliente se puede registrar sin haber comprado ni rentado. | Sólo `apellidoMaterno` admite NULL, porque no todas las personas lo tienen. | Se reúne con `venta`, `renta` y `telefonoCliente` por `idCliente`, que es llave de `cliente`. |
| `empleado` | una persona que trabaja en la concesionaria y atiende ventas y rentas | Sólo describe al trabajador. | Un cambio de teléfono se hace en una fila; borrar una venta no borra al empleado. | Sólo `apellidoMaterno` admite NULL. | Se reúne por `idEmpleado`, llave de `empleado`. |
| `vehiculo` | una unidad física identificada por su VIN, sin importar si se vende o se renta | Reúne lo que es verdad de cualquier unidad (VIN, marca, modelo, año, color, kilometraje, estado). | Los datos de la unidad no se repiten en `vehiculoVenta`, `vehiculoRenta` ni en las operaciones. | `tipo`, `version` y `placas` admiten NULL: se capturan sólo cuando se conocen. | Se reúne con los subtipos por `idVehiculo`, que es llave de ambos lados. |
| `telefonoCliente` | un número telefónico de un cliente | Resuelve el atributo multivaluado del teléfono. | Un cliente puede tener cero, uno o varios teléfonos sin repetir sus demás datos. | Ninguno. | Se reúne con `cliente` por `idCliente`, llave de `cliente`. |
| `vehiculoVenta` | el precio de lista y la condición (Nuevo/Usado) de una unidad ofrecida en venta | Sólo guarda lo propio de la oferta de venta. | El precio se cambia en una fila. | Ninguno: los atributos son obligatorios porque la fila existe sólo si la unidad se ofrece en venta. | Se reúne con `vehiculo` por `idVehiculo`, llave en ambas tablas. |
| `vehiculoRenta` | la tarifa diaria y la categoría de una unidad ofrecida en renta | Sólo guarda lo propio de la oferta de renta. | La tarifa se cambia en una fila. | Ninguno. | Se reúne con `vehiculo` y `renta` por `idVehiculo`. |
| `venta` | una operación de compra de un cliente atendida por un empleado en una fecha | Cabecera de la venta: quién, con quién, cuándo y por cuánto. | Los datos de cliente y empleado no se copian. | Ninguno. | Se reúne por `idCliente`, `idEmpleado` e `idVenta`, todas llaves de su tabla de origen. |
| `detalleVenta` | una línea de una venta: un vehículo con el precio al que se vendió | Distingue el precio aplicado del precio de lista. | Cada vehículo aparece en una sola línea (`UNIQUE idVehiculo`); no se duplica información de la venta. | Ninguno. | Se reúne con `venta` por `idVenta` y con `vehiculoVenta` por `idVehiculo`, llaves de esas tablas. |
| `renta` | una operación de alquiler de un vehículo por un cliente, gestionada por un empleado | Guarda periodo, tarifa aplicada, importe y estado de la renta. | Los datos de cliente, empleado y vehículo no se copian; `tarifaAplicada` es un dato histórico de la renta, no una copia redundante de `tarifaDiaria`. | Sólo `fechaHoraDevReal` admite NULL, mientras la renta no concluye. | Se reúne por `idCliente`, `idEmpleado` e `idVehiculo`, llaves de su tabla de origen. |
| `inspeccionRenta` | la revisión del vehículo en la entrega o en la devolución de una renta | Una renta tiene a lo sumo una inspección de cada tipo (`UNIQUE (idRenta, tipo)`). | Se borra junto con su renta (`ON DELETE CASCADE`); no repite datos de la renta. | Sólo `observaciones` admite NULL. | Se reúne con `renta` por `idRenta`, llave de `renta`. |

Las tablas `usuario` y `configuracion` pertenecen a la aplicación web y no a la lógica de negocio de la concesionaria; no se normalizan aquí.

La tabla `rentaPlana`, creada en la migración 003 como punto de partida deliberadamente desnormalizado, incumple P2 y P4 por diseño. Se analiza en la sección 1.3.

## 1.2. Dependencias funcionales

### 1.2.1. Reglas de negocio de las que se obtiene el conjunto F

Las dependencias salen de las reglas del negocio, no de los datos de ejemplo.

| Regla | Enunciado |
|---|---|
| R1 | Cada cliente tiene un identificador interno y un correo único; dos clientes no comparten correo. |
| R2 | El nombre, los apellidos, el correo y el domicilio (calle, número, colonia, código postal) son propios de cada cliente. |
| R3 | Cada empleado tiene un identificador interno, un número de empleado único y un correo único; sus datos personales son propios de cada empleado. |
| R4 | Cada unidad física tiene un VIN único y un identificador interno; marca, modelo, año, color, kilometraje, estado, tipo de transmisión, versión y placas son propios de la unidad. |
| R5 | Una unidad en venta tiene un único precio de lista y una condición. Una unidad en renta tiene su propia tarifa diaria y su categoría; la tarifa se fija por unidad, no por categoría. |
| R6 | Cada venta la hace un cliente, la atiende un empleado y tiene una fecha y un importe total. |
| R7 | Una venta se compone de líneas numeradas; cada línea corresponde a un vehículo y a un precio aplicado. Un vehículo se vende una sola vez, así que aparece en una sola línea de una sola venta. |
| R8 | Cada renta la solicita un cliente, la gestiona un empleado y recae en un vehículo; tiene inicio, devolución prevista, devolución real, tarifa aplicada (la vigente al rentar), importe y estado. |
| R9 | Cada inspección pertenece a una renta, es de entrega o de devolución, y una renta tiene a lo sumo una inspección de cada tipo. |

Atributos que **no** determinan a otros, aunque lo parezca, y por qué:

- `modelo → marca`: un mismo nombre de modelo puede existir en marcas distintas, así que no se declara.
- `categoria → tarifaDiaria`: por R5 la tarifa es de cada unidad.
- `placas → idVehiculo`: las placas pueden reasignarse a otra unidad con el tiempo y pueden estar vacías; la base de datos no las declara únicas.
- `(marca, modelo, anio, version) → tipo`: `tipo` se captura por unidad y no por versión, porque dos unidades de una misma versión pueden registrarse con transmisión distinta.
- `codigoPostal → colonia`: un código postal cubre varias colonias.
- `importeTotal` en `venta` y en `renta`: puede incluir descuentos, cargos o penalizaciones, por lo que no es una función de otros atributos de la misma fila.
- `tarifaAplicada → tarifaDiaria` (o al revés): la tarifa aplicada es una copia histórica que puede diferir de la tarifa vigente de la unidad.

### 1.2.2. Conjunto F por tabla, cierres y llaves candidatas

Se escribe `A → B, C` como abreviatura de `A → B` y `A → C`.

#### cliente(idCliente, nombre, apellidoPaterno, apellidoMaterno, correo, calle, numero, colonia, codigoPostal)

```
F_cliente = {
  idCliente → nombre, apellidoPaterno, apellidoMaterno, correo, calle, numero, colonia, codigoPostal   (R2)
  correo → idCliente                                                                                       (R1)
}
```

| Cierre | Cálculo | Resultado |
|---|---|---|
| {idCliente}⁺ | La primera dependencia agrega los otros ocho atributos. | Todos los atributos: es superllave. |
| {correo}⁺ | `correo → idCliente` agrega `idCliente`; luego `idCliente →` agrega los demás. | Todos los atributos: es superllave. |
| {nombre}⁺, {apellidoPaterno}⁺, {calle}⁺, {colonia}⁺, {codigoPostal}⁺ … | Ningún atributo aparece como lado izquierdo de una dependencia salvo `idCliente` y `correo`. | Cada uno sólo se determina a sí mismo; ninguno es llave. |

Llaves candidatas: **{idCliente}** y **{correo}**; ninguna tiene subconjuntos propios, así que ambas son mínimas.

#### empleado(idEmpleado, numeroEmpleado, nombre, apellidoPaterno, apellidoMaterno, telefono, correo)

```
F_empleado = {
  idEmpleado → numeroEmpleado, nombre, apellidoPaterno, apellidoMaterno, telefono, correo   (R3)
  numeroEmpleado → idEmpleado                                                                (R3)
  correo → idEmpleado                                                                        (R3)
}
```

| Cierre | Cálculo | Resultado |
|---|---|---|
| {idEmpleado}⁺ | La primera dependencia. | Todos los atributos. |
| {numeroEmpleado}⁺ | Agrega `idEmpleado` y de ahí el resto. | Todos los atributos. |
| {correo}⁺ | Agrega `idEmpleado` y de ahí el resto. | Todos los atributos. |
| {telefono}⁺ | `telefono` no es lado izquierdo de ninguna dependencia. | {telefono}: varios empleados pueden compartir una línea. |

Llaves candidatas: **{idEmpleado}**, **{numeroEmpleado}** y **{correo}**.

#### vehiculo(idVehiculo, VIN, marca, modelo, anio, color, kilometraje, estadoInventario, tipo, version, placas)

```
F_vehiculo = {
  idVehiculo → VIN, marca, modelo, anio, color, kilometraje, estadoInventario, tipo, version, placas   (R4)
  VIN → idVehiculo                                                                                      (R4)
}
```

{idVehiculo}⁺ = todos los atributos por la primera dependencia. {VIN}⁺ = {VIN, idVehiculo} y de ahí todos. Llaves candidatas: **{idVehiculo}** y **{VIN}**.

#### telefonoCliente(idCliente, telefono)

`F_telefonoCliente = ∅` (no hay dependencias no triviales: un cliente tiene varios teléfonos y un teléfono puede repetirse entre clientes). {idCliente, telefono}⁺ = {idCliente, telefono}, que ya son todos los atributos; ningún subconjunto propio determina al otro. Llave candidata: **{idCliente, telefono}**.

#### vehiculoVenta(idVehiculo, precioVenta, condicion)

`F = { idVehiculo → precioVenta, condicion }` (R5). {idVehiculo}⁺ = todos los atributos. Llave candidata: **{idVehiculo}**.

#### vehiculoRenta(idVehiculo, tarifaDiaria, categoria)

`F = { idVehiculo → tarifaDiaria, categoria }` (R5). {idVehiculo}⁺ = todos los atributos. Llave candidata: **{idVehiculo}**. No se declara `categoria → tarifaDiaria` (sección 1.2.1).

#### venta(idVenta, idCliente, idEmpleado, fecha, importeTotal)

`F = { idVenta → idCliente, idEmpleado, fecha, importeTotal }` (R6). {idVenta}⁺ = todos los atributos. Llave candidata: **{idVenta}**.

#### detalleVenta(idVenta, numLinea, idVehiculo, precioAplicado)

```
F_detalleVenta = {
  idVenta, numLinea → idVehiculo        (R7)
  idVenta, numLinea → precioAplicado    (R7)
  idVehiculo → idVenta                  (R7: el vehículo se vende una sola vez)
  idVehiculo → numLinea                 (R7)
  idVehiculo → precioAplicado           (R7)
}
```

| Cierre | Cálculo | Resultado |
|---|---|---|
| {idVenta, numLinea}⁺ | Agrega `idVehiculo` y `precioAplicado`. | Todos los atributos: superllave. |
| {idVenta}⁺ | Ninguna dependencia tiene a `idVenta` solo como lado izquierdo. | {idVenta}: no es llave. |
| {numLinea}⁺ | Ídem. | {numLinea}: no es llave. |
| {idVehiculo}⁺ | Agrega `idVenta`, `numLinea` y `precioAplicado`. | Todos los atributos: superllave. |
| {precioAplicado}⁺ | No es lado izquierdo de ninguna dependencia. | {precioAplicado}: no es llave. |

Llaves candidatas: **{idVenta, numLinea}** y **{idVehiculo}**.

#### renta(idRenta, idCliente, idEmpleado, idVehiculo, fechaHoraInicio, fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado)

`F = { idRenta → idCliente, idEmpleado, idVehiculo, fechaHoraInicio, fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado }` (R8). {idRenta}⁺ = todos los atributos. Ningún otro atributo es lado izquierdo de una dependencia: `idVehiculo → tarifaDiaria` vive en `vehiculoRenta` y no aplica a `tarifaAplicada` (sección 1.2.1). Llave candidata: **{idRenta}**.

#### inspeccionRenta(idInspeccion, idRenta, tipo, fechaHora, kilometraje, nivelCombustible, observaciones)

```
F_inspeccionRenta = {
  idInspeccion → idRenta, tipo, fechaHora, kilometraje, nivelCombustible, observaciones   (R9)
  idRenta, tipo → idInspeccion                                                              (R9)
}
```

{idInspeccion}⁺ = todos los atributos. {idRenta, tipo}⁺ agrega `idInspeccion` y de ahí todos. {idRenta}⁺ = {idRenta} y {tipo}⁺ = {tipo}. Llaves candidatas: **{idInspeccion}** y **{idRenta, tipo}**.

### 1.2.3. Cobertura mínima

Se aplica el procedimiento estándar a cada conjunto: (1) lados derechos simples, (2) quitar atributos extraños de los lados izquierdos, (3) quitar dependencias redundantes. Una dependencia `X → A` es redundante si `A ∈ X⁺` calculado sin ella.

**Regla de apoyo para el paso 3.** Si el atributo `A` aparece como lado derecho en una sola dependencia de F, esa dependencia no puede ser redundante: sin ella, ninguna otra dependencia produce `A`, de modo que `A` no está en el cierre de `X` (salvo que `A ∈ X`, que no ocurre en dependencias no triviales).

| Tabla | Paso 1 (lados derechos simples) | Paso 2 (atributos extraños) | Paso 3 (dependencias redundantes) | Cobertura mínima |
|---|---|---|---|---|
| `cliente` | 9 dependencias: 8 desde `idCliente` y `correo → idCliente`. | Todos los lados izquierdos son de un atributo: no hay nada que quitar. | Cada atributo se produce por una sola dependencia (`idCliente` sólo por `correo → idCliente`). Por la regla de apoyo, ninguna es redundante. | Las 9 dependencias. |
| `empleado` | 8 dependencias: 6 desde `idEmpleado`, `numeroEmpleado → idEmpleado`, `correo → idEmpleado`. | Lados izquierdos de un atributo. | `idEmpleado` se produce por dos dependencias. Sin `numeroEmpleado → idEmpleado`: {numeroEmpleado}⁺ = {numeroEmpleado} (sólo `idEmpleado → numeroEmpleado` lo tiene a la derecha, no a la izquierda), no contiene a `idEmpleado`, luego no es redundante. Sin `correo → idEmpleado`: {correo}⁺ = {correo}, tampoco. Las demás cumplen la regla de apoyo. | Las 8 dependencias. |
| `vehiculo` | 11 dependencias: 10 desde `idVehiculo` y `VIN → idVehiculo`. | Sin atributos extraños. | Cada atributo se produce una sola vez; sin `VIN → idVehiculo`, {VIN}⁺ = {VIN}. | Las 11 dependencias. |
| `telefonoCliente` | Conjunto vacío. | — | — | Vacío. |
| `vehiculoVenta`, `vehiculoRenta`, `venta`, `renta` | Una dependencia por atributo no llave (2, 2, 4 y 9 respectivamente). | Lados izquierdos de un atributo. | Cada atributo se produce una sola vez (regla de apoyo). | Las mismas. |
| `inspeccionRenta` | 7 dependencias: 6 desde `idInspeccion` y `idRenta, tipo → idInspeccion`. | En `idRenta, tipo → idInspeccion`: ¿`idRenta` es extraño? {tipo}⁺ = {tipo}, no contiene a `idInspeccion`, así que no lo es. ¿`tipo` es extraño? {idRenta}⁺ = {idRenta}, tampoco. | `idInspeccion` se produce sólo por la dependencia compuesta: no es redundante; las demás cumplen la regla de apoyo. | Las 7 dependencias. |

**`detalleVenta`: el único conjunto con una dependencia redundante.**

Paso 1 (ya simples): F₀ = { d₁: idVenta, numLinea → idVehiculo; d₂: idVenta, numLinea → precioAplicado; d₃: idVehiculo → idVenta; d₄: idVehiculo → numLinea; d₅: idVehiculo → precioAplicado }.

Paso 2, atributos extraños en d₁ y d₂ (lado izquierdo {idVenta, numLinea}):

- ¿`idVenta` es extraño en d₁? Se calcula {numLinea}⁺ bajo F₀ = {numLinea}; no contiene a `idVehiculo`: no es extraño.
- ¿`numLinea` es extraño en d₁? {idVenta}⁺ bajo F₀ = {idVenta}; no contiene a `idVehiculo`: no es extraño.
- Para d₂ se obtiene lo mismo: {numLinea}⁺ y {idVenta}⁺ no contienen a `precioAplicado`.

Paso 3, redundancias:

| Dependencia probada | Cierre sin ella | ¿Contiene el lado derecho? | Decisión |
|---|---|---|---|
| d₂: idVenta, numLinea → precioAplicado | {idVenta, numLinea}⁺ bajo F₀−{d₂}: `d₁` agrega `idVehiculo`, `d₅` agrega `precioAplicado` | Sí | **Redundante: se elimina** (precioAplicado se obtiene por transitividad de la línea al vehículo) |
| d₁: idVenta, numLinea → idVehiculo | {idVenta, numLinea}⁺ bajo {d₃, d₄, d₅} = {idVenta, numLinea} | No | Necesaria |
| d₃: idVehiculo → idVenta | {idVehiculo}⁺ bajo {d₁, d₄, d₅} = {idVehiculo, numLinea, precioAplicado} | No | Necesaria |
| d₄: idVehiculo → numLinea | {idVehiculo}⁺ bajo {d₁, d₃, d₅} = {idVehiculo, idVenta, precioAplicado} | No | Necesaria |
| d₅: idVehiculo → precioAplicado | {idVehiculo}⁺ bajo {d₁, d₃, d₄} = {idVehiculo, idVenta, numLinea} | No | Necesaria |

```
Fc_detalleVenta = {
  idVenta, numLinea → idVehiculo
  idVehiculo → idVenta
  idVehiculo → numLinea
  idVehiculo → precioAplicado
}
```

El conjunto mínimo conserva las dos llaves candidatas: {idVenta, numLinea}⁺ = {idVenta, numLinea, idVehiculo, precioAplicado} y {idVehiculo}⁺ = todos los atributos.

## 1.3. Forma normal de cada tabla

### 1.3.1. Diagnóstico

Una relación está en 1FN si todos sus atributos son atómicos. Está en 2FN si además ningún atributo no primo depende de una parte propia de una llave candidata. Está en 3FN si para toda dependencia `X → A` se cumple que `X` es superllave o `A` es primo. Está en BCNF si para toda dependencia no trivial `X → A`, `X` es superllave.

| Tabla | Llaves candidatas | Determinantes en la cobertura mínima | ¿Todos son superllave? | Forma normal |
|---|---|---|---|---|
| `cliente` | {idCliente}, {correo} | idCliente, correo | Sí | BCNF |
| `empleado` | {idEmpleado}, {numeroEmpleado}, {correo} | idEmpleado, numeroEmpleado, correo | Sí | BCNF |
| `vehiculo` | {idVehiculo}, {VIN} | idVehiculo, VIN | Sí | BCNF |
| `telefonoCliente` | {idCliente, telefono} | ninguno (F vacío) | Sí (trivialmente) | BCNF |
| `vehiculoVenta` | {idVehiculo} | idVehiculo | Sí | BCNF |
| `vehiculoRenta` | {idVehiculo} | idVehiculo | Sí | BCNF |
| `venta` | {idVenta} | idVenta | Sí | BCNF |
| `detalleVenta` | {idVenta, numLinea}, {idVehiculo} | {idVenta, numLinea}, idVehiculo | Sí | BCNF |
| `renta` | {idRenta} | idRenta | Sí | BCNF |
| `inspeccionRenta` | {idInspeccion}, {idRenta, tipo} | idInspeccion, {idRenta, tipo} | Sí | BCNF |

Todos los atributos son atómicos: el domicilio está descompuesto en calle, número, colonia y código postal, y el atributo multivaluado del teléfono se resolvió con `telefonoCliente`. En todas las tablas todo determinante de la cobertura mínima es una llave candidata, así que no hay dependencias parciales ni transitivas: las diez tablas están en **BCNF**, y por tanto en 3FN y 2FN. Como ninguna está por debajo de 3FN, la descomposición se demuestra sobre una tabla deliberadamente desnormalizada.

### 1.3.2. Tabla desnormalizada de partida: `rentaPlana`

`rentaPlana` representa el formato en que llegan los históricos de renta desde una hoja de cálculo: cada fila trae, junto con la renta, los datos completos del cliente, del empleado y del vehículo.

Cada fila es una renta con toda la información de su cliente, su empleado y su vehículo. Atributos:

```
rentaPlana(
  VIN, fechaHoraInicio, fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado,
  correoCliente, nombreCliente, apellidoPaternoCliente, apellidoMaternoCliente,
  calleCliente, numeroCliente, coloniaCliente, codigoPostalCliente,
  numeroEmpleado, nombreEmpleado, apellidoPaternoEmpleado, telefonoEmpleado, correoEmpleado,
  marca, modelo, anio, color, kilometraje, categoria, tarifaDiaria
)
```

Para abreviar, sean:

- `Renta = {fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado}`
- `DatosCliente = {nombreCliente, apellidoPaternoCliente, apellidoMaternoCliente, calleCliente, numeroCliente, coloniaCliente, codigoPostalCliente}`
- `DatosEmpleado = {nombreEmpleado, apellidoPaternoEmpleado, telefonoEmpleado, correoEmpleado}`
- `DatosVehiculo = {marca, modelo, anio, color, kilometraje, categoria, tarifaDiaria}`

**Dependencias funcionales y su regla de origen**

| Dependencia | Regla |
|---|---|
| f₁: VIN, fechaHoraInicio → Renta | R8: una unidad no inicia dos rentas en el mismo instante; el periodo, la tarifa, el importe y el estado son de la renta. |
| f₂: VIN, fechaHoraInicio → correoCliente | R8: la renta la solicita un cliente. |
| f₃: VIN, fechaHoraInicio → numeroEmpleado | R8: la renta la gestiona un empleado. |
| f₄: VIN, fechaHoraInicio → DatosVehiculo | R8 y R4: la renta recae en una unidad. |
| f₅: VIN, fechaHoraInicio → DatosCliente | R8 y R2. |
| f₆: VIN, fechaHoraInicio → DatosEmpleado | R8 y R3. |
| f₇: correoCliente → DatosCliente | R1 y R2: el correo identifica al cliente. |
| f₈: numeroEmpleado → DatosEmpleado | R3: el número identifica al empleado. |
| f₉: VIN → DatosVehiculo | R4 y R5: la unidad determina sus datos, su categoría y su tarifa diaria. |

`telefonoCliente` no forma parte de `rentaPlana`: un cliente puede tener varios teléfonos, lo que sería una dependencia multivaluada (4FN) y se maneja en su propia tabla.

**Cierres y llave candidata**

| Cierre | Cálculo | Resultado |
|---|---|---|
| {VIN, fechaHoraInicio}⁺ | f₁ agrega Renta; f₂ y f₃ agregan `correoCliente` y `numeroEmpleado`; f₉ agrega DatosVehiculo; f₇ y f₈ agregan DatosCliente y DatosEmpleado. | Los 27 atributos: es superllave. |
| {VIN}⁺ | f₉ agrega DatosVehiculo; ninguna otra dependencia tiene a `VIN` solo a la izquierda. | {VIN} ∪ DatosVehiculo: **no** es llave. |
| {fechaHoraInicio}⁺ | No es lado izquierdo de ninguna dependencia. | {fechaHoraInicio}: **no** es llave. |
| {correoCliente}⁺ | f₇. | {correoCliente} ∪ DatosCliente: no es llave. |
| {numeroEmpleado}⁺ | f₈. | {numeroEmpleado} ∪ DatosEmpleado: no es llave. |

Como {VIN} y {fechaHoraInicio} por separado no son superllave, **{VIN, fechaHoraInicio} es la única llave candidata** y sus atributos son los únicos primos.

**Cobertura mínima**

*Paso 1.* Se separan los lados derechos de f₁ a f₉ en dependencias de un atributo.

*Paso 2: atributos extraños en los lados izquierdos de f₄, f₅ y f₆.*

- f₄ (`VIN, fechaHoraInicio → DatosVehiculo`): se prueba `fechaHoraInicio`. {VIN}⁺ contiene a DatosVehiculo por f₉, luego `fechaHoraInicio` es extraño y f₄ se reduce a `VIN → DatosVehiculo`, que ya es f₉.
- f₅ (`VIN, fechaHoraInicio → DatosCliente`): {VIN, fechaHoraInicio}⁺ calculado con f₁, f₂, f₇ contiene a DatosCliente; sin embargo, ni {VIN}⁺ ni {fechaHoraInicio}⁺ contienen a DatosCliente (el cliente depende de la renta completa), así que ninguno de los dos atributos es extraño. Esta dependencia se evalúa en el paso 3.
- f₆ se analiza igual que f₅.

*Paso 3: dependencias redundantes.*

| Dependencia probada | Cierre del lado izquierdo sin ella | ¿Contiene el lado derecho? | Decisión |
|---|---|---|---|
| f₄ reducida a `VIN → DatosVehiculo` | Es idéntica a f₉ | — | Duplicada: se elimina |
| f₅: VIN, fechaHoraInicio → DatosCliente | {VIN, fechaHoraInicio}⁺: f₂ agrega `correoCliente`, f₇ agrega DatosCliente | Sí | **Redundante: se elimina** (transitiva por `correoCliente`) |
| f₆: VIN, fechaHoraInicio → DatosEmpleado | {VIN, fechaHoraInicio}⁺: f₃ agrega `numeroEmpleado`, f₈ agrega DatosEmpleado | Sí | **Redundante: se elimina** (transitiva por `numeroEmpleado`) |
| f₂: VIN, fechaHoraInicio → correoCliente | Ninguna otra dependencia produce `correoCliente` | No | Necesaria |
| f₃: VIN, fechaHoraInicio → numeroEmpleado | Ninguna otra dependencia produce `numeroEmpleado` | No | Necesaria |
| f₁: VIN, fechaHoraInicio → Renta | Ninguna otra dependencia produce los atributos de Renta | No | Necesaria |
| f₇, f₈, f₉ | Cada una es la única que produce sus atributos | No | Necesarias |

```
Fc_rentaPlana = {
  VIN, fechaHoraInicio → fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado
  VIN, fechaHoraInicio → correoCliente
  VIN, fechaHoraInicio → numeroEmpleado
  correoCliente → nombreCliente, apellidoPaternoCliente, apellidoMaternoCliente, calleCliente, numeroCliente, coloniaCliente, codigoPostalCliente
  numeroEmpleado → nombreEmpleado, apellidoPaternoEmpleado, telefonoEmpleado, correoEmpleado
  VIN → marca, modelo, anio, color, kilometraje, categoria, tarifaDiaria
}
```

**Forma normal de `rentaPlana`**

- **1FN:** sí, todos los atributos son atómicos.
- **2FN: no.** `VIN → DatosVehiculo` es una dependencia parcial: el lado izquierdo `VIN` es parte propia de la llave y `marca`, `modelo`, `anio`, `color`, `kilometraje`, `categoria` y `tarifaDiaria` no son primos.
- **3FN: no.** `correoCliente → DatosCliente` y `numeroEmpleado → DatosEmpleado` son dependencias transitivas: el determinante no es superllave y los atributos de la derecha no son primos.
- **BCNF: no**, por las mismas dependencias.

La tabla está únicamente en 1FN, y eso produce las anomalías que se esperan:

- *Actualización:* en los datos de prueba el cliente `guadalupe.garcia1@example.com` aparece en 3 de las 22 filas y el empleado `EMP-001` en 4; un cambio de domicilio o de teléfono obliga a modificar todas esas filas o deja datos contradictorios.
- *Inserción:* no se puede registrar un cliente, un empleado o un vehículo sin inventar una renta.
- *Borrado:* al eliminar la única renta de un cliente se pierden también sus datos personales.
- *Redundancia:* los 22 renglones repiten 7 atributos de cliente, 4 de empleado y 7 de vehículo, cuando sólo hay 17 clientes, 10 empleados y 12 vehículos distintos.

### 1.3.3. Descomposición a 3FN y BCNF

Se sigue la dependencia que se elimina en cada paso. Cada paso es una descomposición binaria `R → R₁ ∪ R₂` donde `R₁ ∩ R₂` es llave de `R₁`.

**Paso 1 (a 2FN): se elimina `VIN → DatosVehiculo`.**

```
R_vehiculo(VIN, marca, modelo, anio, color, kilometraje, categoria, tarifaDiaria)
R'(VIN, fechaHoraInicio, Renta, correoCliente, DatosCliente, numeroEmpleado, DatosEmpleado)
```

Atributos comunes: {VIN}, que es llave de `R_vehiculo` porque {VIN}⁺ = todos sus atributos. Reunión sin pérdida.

**Paso 2 (a 3FN): se elimina `correoCliente → DatosCliente`.**

```
R_cliente(correoCliente, nombreCliente, apellidoPaternoCliente, apellidoMaternoCliente, calleCliente, numeroCliente, coloniaCliente, codigoPostalCliente)
R''(VIN, fechaHoraInicio, Renta, correoCliente, numeroEmpleado, DatosEmpleado)
```

Atributos comunes: {correoCliente}, llave de `R_cliente`. Reunión sin pérdida.

**Paso 3 (a 3FN): se elimina `numeroEmpleado → DatosEmpleado`.**

```
R_empleado(numeroEmpleado, nombreEmpleado, apellidoPaternoEmpleado, telefonoEmpleado, correoEmpleado)
R_renta(VIN, fechaHoraInicio, fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado, correoCliente, numeroEmpleado)
```

Atributos comunes: {numeroEmpleado}, llave de `R_empleado`. Reunión sin pérdida.

**Verificación de BCNF de las cuatro relaciones**

| Relación | Llave candidata | Dependencias que se cumplen (proyección de Fc) | ¿Todo determinante es superllave? |
|---|---|---|---|
| R_vehiculo | {VIN} | VIN → resto | Sí |
| R_cliente | {correoCliente} | correoCliente → resto | Sí |
| R_empleado | {numeroEmpleado} | numeroEmpleado → resto | Sí |
| R_renta | {VIN, fechaHoraInicio} | VIN, fechaHoraInicio → resto | Sí |

Las cuatro están en BCNF.

**Reunión sin pérdida de toda la descomposición.** Las reuniones se aplican en orden inverso: `R_renta ⋈ R_empleado` por `numeroEmpleado` (llave de `R_empleado`) recupera `R''`; `⋈ R_cliente` por `correoCliente` recupera `R'`; `⋈ R_vehiculo` por `VIN` recupera `rentaPlana`. Como cada reunión se hace por una llave, ninguna produce tuplas espurias ni pierde filas. Esta propiedad se comprueba también con los datos (sección 1.3.4).

**Conservación de dependencias.** Cada dependencia de la cobertura mínima cae completa dentro de una sola relación:

| Dependencia de Fc | Relación que la contiene |
|---|---|
| VIN, fechaHoraInicio → Renta, correoCliente, numeroEmpleado | R_renta |
| correoCliente → DatosCliente | R_cliente |
| numeroEmpleado → DatosEmpleado | R_empleado |
| VIN → DatosVehiculo | R_vehiculo |

La unión de las proyecciones de Fc sobre las cuatro relaciones es Fc, de modo que se conservan todas las dependencias y no hace falta reunir tablas para verificarlas.

**Correspondencia con el esquema de la concesionaria**

| Relación obtenida | Tabla del esquema | Diferencias |
|---|---|---|
| R_cliente | `cliente` | Se agrega el identificador interno `idCliente`; `correo` conserva su unicidad (llave candidata). |
| R_empleado | `empleado` | Se agrega `idEmpleado`; `numeroEmpleado` conserva su unicidad. |
| R_vehiculo | `vehiculo` y `vehiculoRenta` | `categoria` y `tarifaDiaria` sólo aplican a unidades de renta, por lo que van en `vehiculoRenta`, con la misma llave `idVehiculo`. La unión por la llave común es sin pérdida y evita nulos en las unidades de venta. |
| R_renta | `renta` | Se agrega el identificador interno `idRenta`; la llave natural {VIN, fechaHoraInicio} se sustituye por `idVehiculo` y `fechaHoraInicio`, y `correoCliente` y `numeroEmpleado` pasan a las llaves foráneas `idCliente` e `idEmpleado`. |

Agregar una llave sustituta no cambia la forma normal, porque las dependencias originales se siguen cumpliendo sobre las llaves candidatas.

### 1.3.4. Migraciones numeradas

La normalización se implementa sobre la base de datos poblada, sin recargar datos a mano:

| Migración | Archivo | Qué hace |
|---|---|---|
| 002 | `migraciones/002_agregar_datos_vehiculo.sql` | Agrega `tipo`, `version` y `placas` a `vehiculo` (existente de la práctica 4). |
| 003 | `migraciones/003_crear_renta_plana.sql` | Crea `rentaPlana` con la llave (VIN, fechaHoraInicio). |
| 004 | `migraciones/004_normalizar_renta_plana.sql` | Descompone `rentaPlana` y la elimina. |

La migración 004 trabaja en una sola transacción:

1. Inserta en `empleado` los empleados de `rentaPlana` cuyo `numeroEmpleado` no existe aún.
2. Inserta en `cliente` los clientes cuyo `correo` no existe aún.
3. Inserta en `vehiculo` las unidades cuyo VIN no existe aún.
4. Inserta en `vehiculoRenta` la categoría y la tarifa diaria de cada unidad que todavía no tiene fila.
5. Inserta en `renta` cada fila, resolviendo `idCliente`, `idEmpleado` e `idVehiculo` por las llaves naturales (`correo`, `numeroEmpleado`, `VIN`).
6. Comprueba la reunión sin pérdida con los datos: calcula `rentaPlana EXCEPT (reunión de renta, cliente, empleado, vehiculo y vehiculoRenta)` y verifica que no haya filas perdidas ni sobrantes; si las hay, la transacción se cancela con un error.
7. Elimina `rentaPlana`.

Con los datos de prueba, `rentaPlana` tiene 22 filas y la migración produce 22 filas en `renta`, 4 clientes nuevos (los 13 restantes ya existían), 2 empleados nuevos y 12 vehículos con su fila en `vehiculoRenta`.