# Permisos actualizados (Práctica 12, ejercicio 4.4; actualiza la matriz de la Práctica 4)

Los roles son los de la Práctica 4: `rol_aplicacion` (usuario `app_carga`), `rol_consulta` (usuario `usr_consulta`) y `rol_administracion` (usuario `usr_admin`), con las contraseñas de prueba de `migraciones/005_roles_y_permisos_base.sql`. En la Práctica 4 el rol de aplicación escribía en `catalogoversion`; esa tabla no existe en la base normalizada de las Prácticas 6, 7 y 8, así que aquí la aplicación escribe en las rentas: `migraciones/005_roles_y_permisos_base.sql` le da `SELECT`, `INSERT` y `UPDATE` sobre `renta` e `inspeccionrenta`, que es el permiso directo que el ejercicio manda retirar.

## Qué cambió

`migraciones/011_permisos_procedimientos.sql`:

```sql
REVOKE INSERT, UPDATE ON renta, inspeccionrenta FROM rol_aplicacion;
REVOKE USAGE ON SEQUENCE renta_idrenta_seq, inspeccionrenta_idinspeccion_seq FROM rol_aplicacion;

REVOKE ALL ON PROCEDURE sp_registrar_devolucion(INT, INT, INT, TEXT, TIMESTAMP, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON PROCEDURE sp_registrar_devolucion(INT, INT, INT, TEXT, TIMESTAMP, NUMERIC) TO rol_aplicacion, rol_administracion;
```

Los procedimientos se declaran con `SECURITY DEFINER` (y `SET search_path = public, pg_temp`), por lo que se ejecutan con los permisos de su dueño aunque quien los llame no pueda escribir en las tablas. El `REVOKE ... FROM PUBLIC` es necesario porque PostgreSQL da `EXECUTE` a todos los roles por omisión.

## Demostración

`pruebas/04-permisos.sql` (la ejecuta el contenedor) comprueba, con `SET ROLE app_carga`:

- `app_carga` ya no tiene `INSERT`, `UPDATE` ni `DELETE` sobre `renta` e `inspeccionrenta`.
- `UPDATE renta ...` y `DELETE FROM inspeccionrenta` dan `permission denied`.
- `CALL sp_registrar_devolucion(...)` funciona: la renta queda `Finalizada` y se inserta la inspección, aunque `app_carga` no pueda escribir en esas tablas. La fila de `auditoria` muestra `usuario_actual = postgres` (el dueño del procedimiento), que es lo que hace `SECURITY DEFINER`.
- `app_carga` no puede ejecutar `sp_archivar_rentas` ni leer `usuario`; `usr_consulta` no puede ejecutar `sp_registrar_devolucion` ni leer `auditoria`; `usr_admin` sí puede archivar.

Y, para el ejercicio 2.2, `pruebas/01-vistas.sql`: `usr_consulta` lee `v_usuario_seguro` (sin `password_hash`) y recibe `permission denied` al leer `usuario`, porque `005` le retira `SELECT` sobre esa tabla.

## Matriz por objeto

`S` = SELECT, `I` = INSERT, `U` = UPDATE, `D` = DELETE; `—` = sin permiso. Generada consultando los privilegios con `has_table_privilege` y `has_function_privilege` sobre la base reconstruida.

| Objeto | Tipo | `rol_aplicacion` | `rol_consulta` | `rol_administracion` |
|---|---|:---:|:---:|:---:|
| `v_inventario_venta` | vista | S--- | S--- | SIUD |
| `v_renta_detalle` | vista | — | S--- | SIUD |
| `v_usuario_seguro` | vista | — | S--- | SIUD |
| `v_vehiculo_disponible` | vista | S--- | S--- | SIUD |
| `auditoria` | tabla | — | — | SIUD |
| `cliente` | tabla | — | S--- | SIUD |
| `configuracion` | tabla | — | S--- | SIUD |
| `detalleventa` | tabla | — | S--- | SIUD |
| `empleado` | tabla | — | S--- | SIUD |
| `inspeccionrenta` | tabla | S--- | S--- | SIUD |
| `inspeccionrenta_archivo` | tabla | — | S--- | SIUD |
| `renta` | tabla | S--- | S--- | SIUD |
| `renta_archivo` | tabla | — | S--- | SIUD |
| `telefonocliente` | tabla | — | S--- | SIUD |
| `usuario` | tabla | — | — | SIUD |
| `vehiculo` | tabla | — | S--- | SIUD |
| `vehiculorenta` | tabla | — | S--- | SIUD |
| `vehiculoventa` | tabla | — | S--- | SIUD |
| `venta` | tabla | — | S--- | SIUD |
| `sp_registrar_venta` | procedimiento | EXECUTE | — | EXECUTE |
| `sp_registrar_devolucion` | procedimiento | EXECUTE | — | EXECUTE |
| `sp_archivar_rentas` | procedimiento | — | — | EXECUTE |

## Matriz general (actualiza la sección 7 de la Práctica 4)

| Operación | Aplicación | Consulta | Administración |
|---|:---:|:---:|:---:|
| SELECT en `renta` e `inspeccionrenta` | Sí | Sí | Sí |
| INSERT / UPDATE directo en `renta` e `inspeccionrenta` | **No** (antes Sí) | No | Sí |
| Registrar una devolución o una venta | Sí, con `EXECUTE` en el procedimiento | No | Sí |
| Archivar rentas (`sp_archivar_rentas`) | No | No | Sí |
| SELECT en otras tablas de negocio | No | Sí | Sí |
| SELECT en vistas de reporte y de seguridad | Solo `v_vehiculo_disponible` y `v_inventario_venta` | Sí | Sí |
| SELECT en `usuario` y `auditoria` | No | No | Sí |
| INSERT / UPDATE / DELETE en otras tablas | No | No | Sí |
| CREATE en el esquema `public` | No | No | Sí |
