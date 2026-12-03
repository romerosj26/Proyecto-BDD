# Aportación individual. Romero Sayún Jonathan (2025630298)

Grupo 3CV4. Ingeniería en Sistemas Computacionales. Equipo: Romero Sayún Jonathan y Morales González Emmanuel.

## Consultas propias

Las tres consultas no repiten las del equipo. J1 usa reunión externa, J2 usa división y J3 usa agrupación sobre las inspecciones de devolución.

### Consulta J1: unidades sin vender

**Pregunta del dominio:** ¿Qué vehículos del catálogo de venta todavía no se han vendido?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π idVehiculo, VIN, marca, modelo, precioVenta (vehiculo ⋈ vehiculoVenta)
R2 = R1 ⟕ detalleVenta
R3 = π VIN, marca, modelo, precioVenta (σ idVenta = null (R2))
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta J1](./J1-arbol.png)

![Resultado de la consulta J1](./J1-resultado.png)

**SQL equivalente** (`consultas/J1-unidades-sin-vender.sql`):

```sql
SELECT DISTINCT v.VIN, v.marca, v.modelo, vv.precioVenta
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
LEFT JOIN detalleVenta d ON d.idVehiculo = v.idVehiculo
WHERE d.idVenta IS NULL
ORDER BY marca, modelo;
```

**Resultado en PostgreSQL** (2 filas):

| vin | marca | modelo | precioventa |
|---|---|---|---|
| SYN00000000000988 | Suzuki | Dzire | 364990.00 |
| SYN00000000001066 | Toyota | Tundra | 1660500.00 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

### Consulta J2: empleados todas las categorias

**Pregunta del dominio:** ¿Qué empleados han gestionado rentas de todas las categorías de vehículo de renta?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π idEmpleado, categoria (renta ⋈ vehiculoRenta)
R2 = π categoria (vehiculoRenta)
R3 = R1 ÷ R2
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta J2](./J2-arbol.png)

![Resultado de la consulta J2](./J2-resultado.png)

**SQL equivalente** (`consultas/J2-empleados-todas-las-categorias.sql`):

```sql
SELECT e.idEmpleado FROM empleado e
WHERE NOT EXISTS (
  SELECT 1 FROM (SELECT DISTINCT categoria FROM vehiculoRenta) k
  WHERE NOT EXISTS (
    SELECT 1 FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
    WHERE r.idEmpleado = e.idEmpleado AND vr.categoria = k.categoria))
  AND EXISTS (SELECT 1 FROM renta r WHERE r.idEmpleado = e.idEmpleado)
ORDER BY idEmpleado;
```

**Resultado en PostgreSQL** (3 filas):

| idempleado |
|---|
| 1 |
| 2 |
| 9 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

### Consulta J3: combustible devolucion por categoria

**Pregunta del dominio:** ¿Con qué nivel promedio de combustible se devuelven los vehículos de cada categoría de renta?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = σ tipo = 'Devolución' (inspeccionRenta)
R2 = R1 ⋈ renta ⋈ vehiculoRenta
R3 = γ categoria; avg(nivelCombustible) -> combustiblePromedio, count(idInspeccion) -> devoluciones (R2)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta J3](./J3-arbol.png)

![Resultado de la consulta J3](./J3-resultado.png)

**SQL equivalente** (`consultas/J3-combustible-devolucion-por-categoria.sql`):

```sql
SELECT vr.categoria, round(avg(i.nivelCombustible), 2) AS combustiblePromedio, count(i.idInspeccion) AS devoluciones
FROM inspeccionRenta i JOIN renta r ON r.idRenta = i.idRenta
JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
WHERE i.tipo = 'Devolución' GROUP BY vr.categoria
ORDER BY categoria;
```

**Resultado en PostgreSQL** (3 filas):

| categoria | combustiblepromedio | devoluciones |
|---|---|---|
| Económico | 47.50 | 4 |
| Estándar | 75.50 | 4 |
| Premium | 42.50 | 4 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

## Descomposición que explico: `rentaPlana`, paso 1 (de 1FN a 2FN)

La tabla `rentaPlana` guarda en cada fila una renta junto con todos los datos del cliente, del empleado y del vehículo. Su llave es (VIN, fechaHoraInicio), porque una unidad no puede empezar dos rentas en el mismo instante.

El problema del primer paso es que los datos del vehículo (marca, modelo, año, color, kilometraje, categoría y tarifa diaria) dependen sólo del VIN, que es una parte de la llave. Es una dependencia parcial, así que la tabla no está en 2FN. En la práctica significa que si un coche se renta cinco veces, sus datos se repiten cinco veces, y si cambio su tarifa tengo que corregirla en cinco filas.

Para quitar esa dependencia separo la tabla en dos: `R_vehiculo(VIN, marca, modelo, anio, color, kilometraje, categoria, tarifaDiaria)`, con VIN como llave, y el resto de la tabla, que conserva el VIN como llave foránea. Cada dato del vehículo queda guardado una sola vez.

Esta separación no pierde información ni inventa filas porque el único atributo que comparten las dos tablas es el VIN, y el VIN es llave de `R_vehiculo`: a cada fila de renta le corresponde exactamente una fila de vehículo, y al reunirlas por VIN recupero la tabla original. En la migración 004 lo comprobé con los datos: `rentaPlana` menos la reunión de las tablas resultantes no devuelve ninguna fila, y si devolviera alguna la migración se cancela.

En el esquema final este paso termina en las tablas `vehiculo` (datos de la unidad) y `vehiculoRenta` (categoría y tarifa, que sólo tienen sentido para las unidades que se rentan).

-ROMERO SAYUN JONATHAN
-2025630298
