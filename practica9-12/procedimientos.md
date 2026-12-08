# Procedimientos almacenados de la concesionaria (Práctica 12, ejercicio 4.3)

Los procedimientos están en `migraciones/010_procedimientos.sql`, los permisos en `migraciones/011_permisos_procedimientos.sql` y las pruebas en `pruebas/03-procedimientos.sql`, `pruebas/04-permisos.sql` y `pruebas/05-archivo.sql`, que el contenedor ejecuta. Los tres son `SECURITY DEFINER` con `SET search_path = public, pg_temp`. Cada llamada es una sola transacción: si algo falla, PostgreSQL deshace todo lo que el procedimiento hizo y devuelve el mensaje de `RAISE EXCEPTION`.

## `sp_registrar_venta(correo_cliente, numeroempleado, vins[], descuento_pct, INOUT idventa)`

Registra una venta con una o más unidades. **Toca** `venta`, `detalleventa` y, por los disparadores, `vehiculo`. **Valida:** que haya al menos un VIN y no estén repetidos; descuento entre 0 y 15 %; que existan el cliente y el empleado; que cada VIN sea un vehículo en venta y esté `Disponible`. El precio de cada línea sale de `vehiculoventa` con el descuento aplicado.

**Llamada exitosa** (dos vehículos disponibles, 5 % de descuento):

```sql
CALL sp_registrar_venta('guadalupe.garcia1@concesionaria.com', 'EMP-001', ARRAY['5J8TB3H51EL003067', '1N4AL2AP8CC185278'], 5);
```

```text
antes:   venta=12 detalleventa=14 renta(Activa)=3 renta(Finalizada)=12 inspeccionrenta=27
despues: venta=13 detalleventa=16 renta(Activa)=3 renta(Finalizada)=12 inspeccionrenta=27
```

Una venta y dos líneas nuevas; el total de la venta quedó en la suma de los precios con descuento (lo calcula `trg_venta_total`), que la prueba compara contra `SUM(precioventa) * 0.95`.

**Llamada rechazada** (la segunda línea es un vehículo ya vendido; la venta y la primera línea ya estaban insertadas cuando falló):

```sql
CALL sp_registrar_venta('guadalupe.garcia1@concesionaria.com', 'EMP-001', ARRAY['5J8TB3H51EL003067', 'JM1BJ225220625089'], 0);
```

```text
ERROR:  El vehiculo con VIN JM1BJ225220625089 no esta disponible (estado: Vendido).
antes:   venta=12 detalleventa=14 renta(Activa)=3 renta(Finalizada)=12 inspeccionrenta=27
despues: venta=12 detalleventa=14 renta(Activa)=3 renta(Finalizada)=12 inspeccionrenta=27
```

La base quedó igual que antes. La prueba también comprueba los mensajes de descuento fuera de rango y de cliente inexistente.

## `sp_registrar_devolucion(idrenta, kilometraje, nivelcombustible, observaciones, fechahora, INOUT importe)`

Registra la devolución de un vehículo rentado. **Toca** `renta`, `inspeccionrenta` y `vehiculo`. **Valida:** que la renta exista y esté `Activa`; combustible entre 0 y 100; que la devolución no sea anterior al inicio; que exista la inspección de entrega y que el kilometraje de devolución no sea menor al de entrega. Inserta la inspección de devolución, pasa la renta a `Finalizada` con la fecha real y el importe (tarifa por los días transcurridos, redondeados hacia arriba y mínimo uno) y actualiza el kilometraje del vehículo.

**Llamada exitosa** (renta 16, devuelta 3 días y 2 horas después del inicio, cobra 4 días):

```text
antes:   venta=12 detalleventa=14 renta(Activa)=3 renta(Finalizada)=12 inspeccionrenta=27
despues: venta=12 detalleventa=14 renta(Activa)=2 renta(Finalizada)=13 inspeccionrenta=28
importe: 4640.00
```

**Llamadas rechazadas:** renta ya finalizada, kilometraje menor al de entrega y combustible fuera de rango.

```text
ERROR:  La renta 1 no se puede devolver: su estado es "Finalizada" y debe ser "Activa".
antes y despues: venta=12 detalleventa=14 renta(Activa)=3 renta(Finalizada)=12 inspeccionrenta=27
```

## `sp_archivar_rentas(corte, INOUT rentas)`

Es la edición en lote del ejercicio 2.4: pasa a las tablas históricas `renta_archivo` e `inspeccionrenta_archivo` las rentas finalizadas o canceladas iniciadas antes de la fecha de corte. En una sola transacción hace: `INSERT ... SELECT` de las rentas y de sus inspecciones al archivo; `UPDATE` del kilometraje de cada vehículo con la última lectura archivada, con una subconsulta (`UPDATE ... FROM (SELECT ... GROUP BY)`); y `DELETE ... WHERE idrenta IN (SELECT idrenta FROM renta_archivo)` en inspecciones y rentas.

Con corte al 1 de octubre de 2026, en una transacción que se deshace al final:

```text
antes:    renta=18 renta_archivo=0 inspeccionrenta=27 inspeccionrenta_archivo=0
despues:  renta=11 renta_archivo=7 inspeccionrenta=13 inspeccionrenta_archivo=14
tras ROLLBACK: renta=18 renta_archivo=0 inspeccionrenta=27 inspeccionrenta_archivo=0
```

La prueba comprueba que `renta + renta_archivo` sigue siendo 18 y `inspeccionrenta + inspeccionrenta_archivo` sigue siendo 27 (nada se perdió), que ninguna renta ni inspección está en las dos tablas (nada se duplicó), que ninguna inspección archivada quedó sin su renta, que ningún vehículo tiene menos kilómetros que su última lectura archivada, y que una segunda corrida archiva 0 renglones.

## Si se usara otro gestor

Ver `portabilidad.md`: los procedimientos están en PL/pgSQL y habría que reescribirlos en el lenguaje del otro gestor (`SIGNAL SQLSTATE` en MySQL y MariaDB; SQLite no tiene procedimientos almacenados).

## Permisos sobre los procedimientos (ejercicio 4.4)

Ver `permisos.md`: `app_carga` ya no puede escribir en `renta` ni en `inspeccionrenta`, solo ejecutar `sp_registrar_devolucion` y `sp_registrar_venta`.
