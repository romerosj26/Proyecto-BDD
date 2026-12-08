# Disparadores de la concesionaria (Práctica 12, ejercicio 4.2)

Los disparadores están en `migraciones/008_auditoria_y_disparadores.sql` y sus pruebas en `pruebas/02-disparadores.sql`, que el contenedor ejecuta. Una regla en un disparador se cumple sin importar qué programa escriba en la base, pero queda oculta: quien lea la página web no la verá. Por eso cada uno dice por qué una restricción declarativa no bastaba.

| Disparador | Tabla | Momento | Tipo | Regla |
|---|---|---|---|---|
| `trg_renta_validar` | `renta` | BEFORE INSERT o UPDATE de `estado` e `idvehiculo` | rechaza | No se reserva ni activa una renta de un vehículo que no está Disponible |
| `trg_detalleventa_validar` | `detalleventa` | BEFORE INSERT | rechaza | No se vende un vehículo que no está Disponible |
| `trg_auditar_renta`, `trg_auditar_precio_venta`, `trg_auditar_tarifa_renta` | `renta`, `vehiculoventa`, `vehiculorenta` | AFTER | auditoría | Quién cambió qué y cuándo |
| `trg_venta_total` | `detalleventa` | AFTER INSERT, UPDATE o DELETE | dato derivado | `venta.importetotal` es la suma de sus líneas |
| `trg_vehiculo_vendido` | `detalleventa` | AFTER INSERT, UPDATE de `idvehiculo` o DELETE | dato derivado | Un vehículo con línea de venta está `Vendido`; si se anula la línea, vuelve a `Disponible` |

Todos son **por fila** (`FOR EACH ROW`), porque necesitan los valores `OLD` y `NEW` de cada renglón. Al final se explica qué costaría eso en una carga masiva.

## 1. `trg_renta_validar` (BEFORE, rechaza)

**Regla del dominio:** una renta reservada o activa solo puede hacerse con un vehículo cuyo `estadoinventario` sea `Disponible`.

**Por qué no bastaba una restricción declarativa:** la regla compara la renta con una columna de **otra tabla** (`vehiculo.estadoinventario`). Un `CHECK` solo ve la fila que se inserta; una clave foránea solo garantiza que el vehículo exista, no en qué estado está; y `UNIQUE` o la restricción de exclusión `ex_renta_sin_traslape` evitan traslapes de fechas, no vehículos fuera de servicio.

**Prueba en que actúa:**

```sql
UPDATE vehiculo SET estadoinventario = 'Fuera de servicio' WHERE idvehiculo = 448;
INSERT INTO renta (idcliente, idempleado, idvehiculo, fechahorainicio, fechahoradevprevista, tarifaaplicada, importetotal, estado)
VALUES (1, 1, 448, '2027-06-01 10:00', '2027-06-03 10:00', 1160, 2320, 'Reservada');
```

```text
ERROR:  No se puede registrar la renta: el vehiculo 448 esta en estado "Fuera de servicio" y no esta disponible.
```

**Prueba en que no debe actuar:** la misma renta con el vehículo 448 en estado `Disponible` se inserta normalmente (`INSERT 0 1`), y también se acepta insertar una renta `Cancelada` de un vehículo fuera de servicio, porque la regla solo vigila las rentas `Reservada` y `Activa`.

## 2. `trg_detalleventa_validar` (BEFORE, rechaza)

**Regla del dominio:** no se agrega a una venta un vehículo que esté vendido o fuera de servicio.

**Por qué no bastaba:** `UNIQUE (idvehiculo)` en `detalleventa` ya impide vender dos veces el mismo vehículo, pero no impide vender uno que está `Fuera de servicio`: otra vez es una comparación con una columna de otra tabla.

**Prueba en que actúa:** con un vehículo de venta puesto en `Fuera de servicio`, el `INSERT INTO detalleventa` falla con `No se puede vender el vehiculo N: su estado es "Fuera de servicio".`

**Prueba en que no debe actuar:** con el vehículo en `Disponible` el mismo `INSERT` se acepta.

## 3. `fn_auditar` (AFTER, auditoría)

**Regla del dominio:** todo cambio a las rentas (alta, modificación o baja) y a los precios de venta y las tarifas de renta debe quedar registrado con quién lo hizo, qué valía antes y después, y cuándo.

**Por qué no bastaba:** ninguna restricción puede guardar un historial. Una columna `modificado_por` solo guarda el último cambio y depende de que cada programa la llene. Con un disparador el registro ocurre aunque el cambio venga de la página web, de un script o de `psql`.

Escribe en la tabla `auditoria` (`tabla`, `operacion`, `idregistro`, `antes` y `despues` como JSON, `usuario_sesion`, `usuario_actual` y `fecha`). Se guardan dos usuarios porque dentro de un procedimiento `SECURITY DEFINER` el usuario actual es el dueño del procedimiento y el de sesión es quien lo llamó.

**Prueba en que actúa:**

```sql
UPDATE renta SET estado = 'Cancelada'
WHERE idrenta = (SELECT MIN(idrenta) FROM renta WHERE estado = 'Reservada');
SELECT tabla, operacion, idregistro, usuario_sesion, antes ->> 'estado' AS antes, despues ->> 'estado' AS despues FROM auditoria;
```

```text
 tabla | operacion | idregistro | usuario_sesion |   antes   |  despues
-------+-----------+------------+----------------+-----------+-----------
 renta | UPDATE    | 19         | postgres       | Reservada | Cancelada
```

**Prueba en que no debe actuar:** `UPDATE vehiculorenta SET tarifadiaria = tarifadiaria` no cambia el valor y no agrega ninguna fila a `auditoria`, porque el disparador tiene `WHEN (OLD.tarifadiaria IS DISTINCT FROM NEW.tarifadiaria)`. Con una tarifa distinta sí agrega una.

## 4. `trg_venta_total` (AFTER, dato derivado)

**Regla del dominio:** el importe total de una venta es la suma de los precios aplicados de sus líneas.

**Por qué se guarda en lugar de calcularlo:** `venta.importetotal` se usa en los reportes (ventas por mes) y en el tablero, y calcularlo exigiría reunir `detalleventa` y sumar en cada lectura; además la venta es el comprobante de lo cobrado. **Por qué un disparador:** un `CHECK` no puede sumar filas de otra tabla ni una columna generada puede leer otra tabla. El disparador mantiene el dato sin depender de que el programa lo calcule bien.

**Prueba en que actúa** (venta 1, con una línea de 729900.00):

```sql
UPDATE detalleventa SET precioaplicado = precioaplicado - 1000 WHERE idventa = 1 AND numlinea = 1;
```

```text
 idventa | importetotal            idventa | importetotal
---------+--------------           ---------+--------------
       1 |    729900.00   -->            1 |    728900.00
```

**Prueba en que no debe actuar:** el cambio anterior no modifica el total de ninguna otra venta, y después de cada operación de la prueba (alta, cambio y baja de líneas) una consulta confirma que no hay ninguna venta cuyo total difiera de la suma de sus líneas.

## 5. `trg_vehiculo_vendido` (AFTER, dato derivado)

**Regla del dominio:** el estado de inventario de un vehículo es `Vendido` si y solo si tiene una línea de venta.

**Por qué se guarda en lugar de calcularlo:** el catálogo filtra por `estadoinventario` constantemente (hay un índice parcial sobre los que no están disponibles) y una consulta de inventario no debería reunir `detalleventa` para cada vehículo. **Por qué un disparador:** el estado depende de la existencia de filas en otra tabla; ninguna restricción declarativa lo expresa.

**Prueba en que actúa:** al insertar una línea de venta el vehículo queda `Vendido`; al borrar esa línea vuelve a `Disponible`; y una consulta confirma que no hay vehículos cuyo estado contradiga `detalleventa`.

**Prueba en que no debe actuar:** cambiar solo `precioaplicado` de una línea no toca el estado del vehículo (el disparador solo reacciona al cambio de `idvehiculo`, a una alta o a una baja).

## Por fila o por sentencia, y las cargas masivas

Los cinco disparadores son por fila. Con una carga de 100000 renglones el disparador se ejecuta 100000 veces. La medición de `rendimiento.md` (sección 6) muestra el efecto: insertar 100000 renglones tardó 113 ms sin disparador y 1139 ms con el de auditoría, unas 10 veces más, y `auditoria` creció en 100000 filas. Las opciones para una carga masiva son: un disparador **por sentencia** con tablas de transición (`REFERENCING NEW TABLE AS ...`), que se ejecuta una vez por `INSERT` y procesa todas las filas juntas (conviene en `trg_venta_total`); desactivar el disparador durante la carga (`ALTER TABLE ... DISABLE TRIGGER`) y recalcular o auditar el lote completo al final; o dejarlo por fila si la tabla solo recibe capturas una a una, como pasa con las rentas y ventas de la concesionaria.
