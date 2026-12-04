# Aportación individual. Romero Sayún Jonathan (2025630298)

Grupo 3CV4. Ingeniería en Sistemas Computacionales. Equipo: Romero Sayún Jonathan y Morales González Emmanuel.

## Consultas propias

Las tres consultas no repiten las del equipo. I1 es correlacionada (`NOT EXISTS`), I2 es una reunión de cinco tablas con una condición entre columnas de dos tablas, e I3 reúne una tabla consigo misma. Están como archivos en `consultas/` (`I1-…`, `I2-…`, `I3-…`) y el contenedor las ejecuta.

### Consulta I1: la renta más reciente de cada cliente

**Pregunta del dominio:** ¿Cuál fue la renta más reciente de cada cliente que ha rentado, y en qué estado quedó?

**Cálculo de tuplas (RelaX, pestaña TRC):**

```text
{ r.idCliente, r.idRenta, r.fechaHoraInicio, r.estado | renta(r) and not exists r2 (renta(r2) and r2.idCliente = r.idCliente and r2.fechaHoraInicio > r.fechaHoraInicio) }
```

![Captura de I1 en RelaX](../../evidencias/I1-trc.png)

**SQL** (`consultas/I1-renta-mas-reciente-por-cliente.sql`):

```sql
SELECT r.idcliente, r.idrenta, r.fechahorainicio, r.estado
FROM renta r
WHERE NOT EXISTS (SELECT 1
                  FROM renta r2
                  WHERE r2.idcliente = r.idcliente AND r2.fechahorainicio > r.fechahorainicio)
ORDER BY r.idcliente;
```

**Resultado en PostgreSQL** (17 filas, las primeras y las últimas):

| idcliente | idrenta | fechahorainicio | estado |
|---|---|---|---|
| 1 | 9 | 2026-10-16 09:00:00 | Finalizada |
| 3 | 13 | 2026-11-23 11:00:00 | Cancelada |
| 4 | 14 | 2026-11-24 11:00:00 | Cancelada |
| … | … | … | … |
| 21 | 19 | 2026-12-16 12:00:00 | Reservada |
| 22 | 22 | 2026-12-22 09:00:00 | Reservada |

**Cómo se comprobó:** hay una fila por cada cliente que aparece en `renta` (17), y la fecha de cada fila es el máximo de `fechahorainicio` de ese cliente. Además `pruebas/06-calculo.sql` la compara con otra forma de escribirla (`DISTINCT ON`) y no hay diferencias en ningún sentido. Se usa `NOT EXISTS` y no `LIMIT 1` para que, si dos rentas del mismo cliente empezaran a la misma hora, salieran las dos.

---

### Consulta I2: ventas por debajo del precio de oferta

**Pregunta del dominio:** ¿Qué unidades se vendieron por menos de su precio de oferta y a qué cliente?

**Álgebra relacional (RelaX):**

```text
R1 = π idCliente, idVehiculo, precioAplicado (venta ⋈ detalleVenta)
R2 = (σ precioAplicado < precioVenta (R1 ⋈ vehiculoVenta))
R3 = π idCliente, VIN, precioVenta, precioAplicado (R2 ⋈ vehiculo)
R3
```

![Árbol de la consulta I2](../../evidencias/I2-arbol.png)

![Resultado de la consulta I2](../../evidencias/I2-resultado.png)

**SQL** (`consultas/I2-ventas-con-descuento.sql`):

```sql
SELECT c.idcliente, v.vin, vv.precioventa AS oferta, d.precioaplicado AS vendido
FROM detalleventa d
JOIN venta ve ON ve.idventa = d.idventa
JOIN cliente c ON c.idcliente = ve.idcliente
JOIN vehiculoventa vv ON vv.idvehiculo = d.idvehiculo
JOIN vehiculo v ON v.idvehiculo = d.idvehiculo
WHERE d.precioaplicado < vv.precioventa
ORDER BY v.vin;
```

**Resultado en PostgreSQL** (10 filas): por ejemplo, el cliente 15 compró el Porsche Cayenne `SYN00000000000854` en 2 516 640 pesos con oferta de 2 568 000, y el cliente 2 el Ram 5500 `SYN00000000000921` en 1 477 989 con oferta de 1 523 700. Las otras 4 líneas de venta (14 en total) se vendieron al precio de oferta y no aparecen.

**Cómo se comprobó:** el número de filas (10) y la suma de las diferencias oferta menos vendido coinciden con calcularlos con una subconsulta que busca la oferta de cada línea, y `pruebas/06-calculo.sql` compara la traducción literal del álgebra con esta consulta sin diferencias.

---

### Consulta I3: rentas devueltas con menos combustible

**Pregunta del dominio:** ¿Qué rentas se devolvieron con menos combustible del que tenía el vehículo al entregarse?

**Cálculo de tuplas (RelaX, pestaña TRC):**

```text
{ r.idRenta | renta(r) and exists e (inspeccionRenta(e) and e.idRenta = r.idRenta and e.tipo = 'Entrega' and exists d (inspeccionRenta(d) and d.idRenta = r.idRenta and d.tipo = 'Devolución' and d.nivelCombustible < e.nivelCombustible)) }
```

![Captura de I3 en RelaX](../../evidencias/I3-trc.png)

**SQL** (`consultas/I3-devuelto-con-menos-combustible.sql`):

```sql
SELECT r.idrenta, e.nivelcombustible AS al_entregar, d.nivelcombustible AS al_devolver
FROM renta r
JOIN inspeccionrenta e ON e.idrenta = r.idrenta AND e.tipo = 'Entrega'
JOIN inspeccionrenta d ON d.idrenta = r.idrenta AND d.tipo = 'Devolución'
WHERE d.nivelcombustible < e.nivelcombustible
ORDER BY r.idrenta;
```

**Resultado en PostgreSQL** (12 filas): las rentas 1 a 12, todas entregadas con el tanque al 100 % y devueltas entre el 32 % y el 86 %. La expresión de cálculo devuelve solo `idRenta`; las dos columnas de combustible las agrega el SQL.

**Cómo se comprobó:** el número de filas coincide con la versión con `EXISTS` anidados, que es la traducción literal de la expresión de cálculo, y `pruebas/06-calculo.sql` no encuentra diferencias. La reunión de `inspeccionrenta` consigo misma sirve porque cada renta tiene a lo más una inspección de cada tipo (`UNIQUE (idrenta, tipo)`): una renta sin devolución, como las activas, no aparece porque su inspección de devolución no existe.

## Un disparador del equipo, explicado con mis palabras

El disparador `trg_venta_total` mantiene el total de una venta. Una venta puede tener varias líneas, una por cada vehículo, y cada línea tiene su precio. El total de la venta también se guarda en la tabla `venta`, porque es lo que se suma en los reportes y lo que se le cobró al cliente. El problema es que ese número depende de otra tabla: si alguien cambia el precio de una línea, o agrega o borra una, el total tiene que cambiar o la base se contradice a sí misma.

Una restricción como `CHECK` no sirve para esto porque solo mira la fila que se escribe, no puede sumar las filas de `detalleventa`. Por eso el disparador corre después de cada alta, cambio o baja en `detalleventa`, y cada vez recalcula la suma de las líneas de esa venta y actualiza `venta.importetotal`. Si el cambio mueve una línea de una venta a otra, recalcula las dos. Lo probamos con la venta 1: al bajarle 1000 pesos a su única línea, el total pasó de 729 900 a 728 900, y no cambió el de ninguna otra venta.

Es un disparador por fila, así que si se cargaran cien mil líneas de golpe se ejecutaría cien mil veces; para eso habría que pasarlo a uno por sentencia o recalcular los totales una sola vez al final de la carga.
