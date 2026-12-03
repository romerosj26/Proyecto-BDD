# Parte 2. Álgebra relacional

## Ejercicio 2.1. Exportación a RelaX

La base de datos normalizada de la concesionaria se exporta al formato de grupo de RelaX con un script versionado y regenerable:

- `relax/exportar-grupo.sql` genera el texto del grupo a partir de la base de datos.
- `relax/exportar-grupo.sh` lo ejecuta y escribe `relax/grupo.txt`.
- `relax/grupo.txt` es el grupo ya generado, listo para pegarse en RelaX.

Regeneración, con las variables de conexión de PostgreSQL definidas (`PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`):

```bash
bash relax/exportar-grupo.sh
```

Reglas de muestreo, cada una con su motivo:

| Regla | Motivo |
|---|---|
| Si una tabla tiene 30 filas o menos, se exportan todas. | Con la base de datos de prueba del contenedor, el grupo es la base completa y los resultados de RelaX coinciden con los de PostgreSQL. |
| Si `venta` o `renta` tienen más de 30 filas, se toman las primeras 8 ventas y las primeras 12 rentas por identificador. | Mantener cada relación entre 10 y 30 filas. |
| `detalleVenta` e `inspeccionRenta` se limitan a las filas de las ventas y rentas elegidas (máximo 30 inspecciones). | Una fila hija sólo se exporta si su padre se exporta. |
| `cliente`, `empleado`, `vehiculo`, `vehiculoVenta` y `vehiculoRenta` incluyen todo lo que las filas elegidas referencian, completado hasta 10 filas por identificador. | Integridad referencial: ninguna llave foránea queda sin su fila padre. |
| `telefonoCliente` incluye los teléfonos de los clientes exportados (máximo 30). | Integridad referencial. |

Las fechas y horas se exportan como cadenas ISO (`YYYY-MM-DD` y `YYYY-MM-DD HH:MM`), que se comparan correctamente en orden. Las columnas `tipo`, `version` y `placas` de `vehiculo` no se exportan porque ninguna consulta las usa.

Relaciones del grupo `Concesionaria` con la base de datos de prueba: `cliente` (22 filas), `empleado` (10), `vehiculo` (28), `telefonoCliente` (24), `vehiculoVenta` (16), `vehiculoRenta` (12), `venta` (12), `detalleVenta` (14), `renta` (22) e `inspeccionRenta` (27).

## Ejercicio 2.2. Consultas de la concesionaria en álgebra relacional

Las consultas usan semántica de conjuntos, como RelaX: las proyecciones eliminan duplicados, por eso el SQL equivalente usa `DISTINCT` donde corresponde. Cada archivo de `consultas/` contiene el SQL, y después compara su resultado con una traducción literal del álgebra (cada asignación como una subconsulta); la verificación imprime `equivalencia | 0` cuando no hay diferencias.

### Selección y proyección (σ, π)

#### Consulta 01: vehiculos recientes disponibles

**Pregunta del dominio:** ¿Qué vehículos disponibles en inventario son modelo 2027 o posterior?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = σ estadoInventario = 'Disponible' ∧ anio >= 2027 (vehiculo)
R2 = π VIN, marca, modelo, anio (R1)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 01](evidencias/relax/01-arbol.png)

![Resultado de la consulta 01](evidencias/relax/01-resultado.png)

**SQL equivalente** (`consultas/01-vehiculos-recientes-disponibles.sql`):

```sql
SELECT DISTINCT VIN, marca, modelo, anio FROM vehiculo WHERE estadoInventario = 'Disponible' AND anio >= 2027
ORDER BY marca, modelo, VIN;
```

**Resultado en PostgreSQL** (4 filas):

| vin | marca | modelo | anio |
|---|---|---|---|
| SYN00000000000081 | BMW | Serie 4 Convertible | 2027 |
| SYN00000000000257 | Fiat | Pulse Abarth | 2027 |
| SYN00000000000448 | Hyundai | Grand i10 | 2027 |
| SYN00000000000988 | Suzuki | Dzire | 2027 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

#### Consulta 02: rentas finalizadas altas

**Pregunta del dominio:** ¿Qué rentas finalizadas tuvieron un importe total mayor a 10,000 pesos?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = σ estado = 'Finalizada' ∧ importeTotal > 10000 (renta)
R2 = π idRenta, idCliente, importeTotal (R1)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 02](evidencias/relax/02-arbol.png)

![Resultado de la consulta 02](evidencias/relax/02-resultado.png)

**SQL equivalente** (`consultas/02-rentas-finalizadas-altas.sql`):

```sql
SELECT DISTINCT idRenta, idCliente, importeTotal FROM renta WHERE estado = 'Finalizada' AND importeTotal > 10000
ORDER BY idRenta;
```

**Resultado en PostgreSQL** (6 filas):

| idrenta | idcliente | importetotal |
|---|---|---|
| 4 | 12 | 10500.00 |
| 6 | 6 | 14500.00 |
| 8 | 17 | 19600.00 |
| 10 | 13 | 28350.00 |
| 11 | 1 | 14300.00 |
| 12 | 2 | 49200.00 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

#### Consulta 03: colonias de clientes

**Pregunta del dominio:** ¿En qué colonias y códigos postales viven los clientes?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π colonia, codigoPostal (cliente)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 03](evidencias/relax/03-arbol.png)

![Resultado de la consulta 03](evidencias/relax/03-resultado.png)

**SQL equivalente** (`consultas/03-colonias-de-clientes.sql`):

```sql
SELECT DISTINCT colonia, codigoPostal FROM cliente
ORDER BY colonia;
```

**Resultado en PostgreSQL** (12 filas):

| colonia | codigopostal |
|---|---|
| Anzures | 11590 |
| Condesa | 06140 |
| Coyoacán | 04000 |
| Del Valle Centro | 03100 |
| Escandón | 11800 |
| Juárez | 06600 |
| Lindavista | 07300 |
| Narvarte Poniente | 03020 |
| Nápoles | 03810 |
| Polanco | 11560 |
| Roma Norte | 06700 |
| Santa María la Ribera | 06400 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

### Unión, diferencia e intersección (∪, −, ∩)

#### Consulta 04: clientes con operaciones

**Pregunta del dominio:** ¿Qué clientes han realizado al menos una compra o una renta?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π idCliente (venta)
R2 = π idCliente (renta)
R3 = R1 ∪ R2
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 04](evidencias/relax/04-arbol.png)

![Resultado de la consulta 04](evidencias/relax/04-resultado.png)

**SQL equivalente** (`consultas/04-clientes-con-operaciones.sql`):

```sql
SELECT c.idCliente FROM cliente c
WHERE EXISTS (SELECT 1 FROM venta v WHERE v.idCliente = c.idCliente)
   OR EXISTS (SELECT 1 FROM renta r WHERE r.idCliente = c.idCliente)
ORDER BY idCliente;
```

**Resultado en PostgreSQL** (20 filas):

| idcliente |
|---|
| 1 |
| 2 |
| 3 |
| 4 |
| 5 |
| 6 |
| 8 |
| 9 |
| 10 |
| 11 |
| 12 |
| 13 |
| 14 |
| 15 |
| 17 |
| 18 |
| 19 |
| 20 |
| 21 |
| 22 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

#### Consulta 05: clientes solo rentan

**Pregunta del dominio:** ¿Qué clientes han rentado un vehículo pero nunca han comprado uno?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π idCliente (renta)
R2 = π idCliente (venta)
R3 = R1 - R2
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 05](evidencias/relax/05-arbol.png)

![Resultado de la consulta 05](evidencias/relax/05-resultado.png)

**SQL equivalente** (`consultas/05-clientes-solo-rentan.sql`):

```sql
SELECT DISTINCT r.idCliente FROM renta r
WHERE NOT EXISTS (SELECT 1 FROM venta v WHERE v.idCliente = r.idCliente)
ORDER BY idCliente;
```

**Resultado en PostgreSQL** (8 filas):

| idcliente |
|---|
| 2 |
| 4 |
| 6 |
| 15 |
| 19 |
| 20 |
| 21 |
| 22 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

#### Consulta 06: clientes rentan y compran

**Pregunta del dominio:** ¿Qué clientes han rentado y también han comprado vehículos?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π idCliente (renta)
R2 = π idCliente (venta)
R3 = R1 ∩ R2
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 06](evidencias/relax/06-arbol.png)

![Resultado de la consulta 06](evidencias/relax/06-resultado.png)

**SQL equivalente** (`consultas/06-clientes-rentan-y-compran.sql`):

```sql
SELECT DISTINCT r.idCliente FROM renta r
WHERE r.idCliente IN (SELECT idCliente FROM venta)
ORDER BY idCliente;
```

**Resultado en PostgreSQL** (9 filas):

| idcliente |
|---|
| 1 |
| 3 |
| 5 |
| 8 |
| 10 |
| 12 |
| 13 |
| 14 |
| 17 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

### Producto cartesiano (×)

#### Consulta 07: ofertas por colonia

**Pregunta del dominio:** Para los clientes de la colonia Roma Norte, ¿qué combinaciones cliente–categoría de renta se les podrían ofrecer?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π idCliente, nombre, apellidoPaterno (σ colonia = 'Roma Norte' (cliente))
R2 = π categoria (vehiculoRenta)
R3 = R1 × R2
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 07](evidencias/relax/07-arbol.png)

![Resultado de la consulta 07](evidencias/relax/07-resultado.png)

**SQL equivalente** (`consultas/07-ofertas-por-colonia.sql`):

```sql
SELECT c.idCliente, c.nombre, c.apellidoPaterno, k.categoria
FROM (SELECT DISTINCT idCliente, nombre, apellidoPaterno FROM cliente WHERE colonia = 'Roma Norte') c
CROSS JOIN (SELECT DISTINCT categoria FROM vehiculoRenta) k
ORDER BY idCliente, categoria;
```

**Resultado en PostgreSQL** (6 filas):

| idcliente | nombre | apellidopaterno | categoria |
|---|---|---|---|
| 5 | Guadalupe | García | Económico |
| 5 | Guadalupe | García | Estándar |
| 5 | Guadalupe | García | Premium |
| 18 | Ximena | Torres | Económico |
| 18 | Ximena | Torres | Estándar |
| 18 | Ximena | Torres | Premium |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

### Reuniones natural, theta y externa (⋈, ⋈θ, ⟕)

#### Consulta 08: reunion natural rentas

**Pregunta del dominio:** ¿Qué cliente rentó qué vehículo y en qué estado quedó la renta?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = cliente ⋈ renta
R2 = R1 ⋈ vehiculo
R3 = π nombre, apellidoPaterno, marca, modelo, estado (R2)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 08](evidencias/relax/08-arbol.png)

![Resultado de la consulta 08](evidencias/relax/08-resultado.png)

**SQL equivalente** (`consultas/08-reunion-natural-rentas.sql`):

```sql
SELECT DISTINCT c.nombre, c.apellidoPaterno, v.marca, v.modelo, r.estado
FROM cliente c JOIN renta r ON r.idCliente = c.idCliente
JOIN vehiculo v ON v.idVehiculo = r.idVehiculo
ORDER BY apellidoPaterno, nombre, marca, modelo;
```

**Resultado en PostgreSQL** (22 filas):

| nombre | apellidopaterno | marca | modelo | estado |
|---|---|---|---|---|
| Jorge | Aguilar | MG | MG4 Electric | Reservada |
| Fernanda | Castillo | Volvo | XC40 | Finalizada |
| Óscar | Flores | Volvo | XC40 | Reservada |
| Guadalupe | García | Hyundai | Grand i10 | Finalizada |
| Guadalupe | García | Lexus | IS | Finalizada |
| Guadalupe | García | MG | MG4 Electric | Finalizada |
| Diego | González | Dodge | Attitude | Finalizada |
| Andrea | Gómez | Lexus | LX | Finalizada |
| Raúl | Jiménez | Chevrolet | Onix | Activa |
| Renata | López | Audi | Q2 | Reservada |
| Natalia | Martínez | Fiat | Pulse Abarth | Finalizada |
| Sergio | Mendoza | BYD | M9 | Finalizada |
| Valeria | Morales | Fiat | Pulse Abarth | Reservada |
| Regina | Ortiz | Dodge | Attitude | Activa |
| Paola | Reyes | BYD | M9 | Cancelada |
| Paola | Reyes | Porsche | Macan | Finalizada |
| Karla | Rodríguez | Chevrolet | Onix | Finalizada |
| Karla | Rodríguez | Porsche | Macan | Cancelada |
| Iván | Silva | Audi | Q2 | Finalizada |
| Iván | Silva | Lexus | IS | Cancelada |
| Mariana | Sánchez | Hyundai | Grand i10 | Activa |
| Alejandro | Vázquez | BMW | Serie 4 Convertible | Finalizada |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

#### Consulta 09: reunion theta rentas consecutivas

**Pregunta del dominio:** ¿Qué pares de rentas de un mismo vehículo son consecutivas, es decir, la segunda inicia después de la devolución prevista de la primera?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = ρ a (renta)
R2 = ρ b (renta)
R3 = R1 ⋈ a.idVehiculo = b.idVehiculo ∧ b.fechaHoraInicio > a.fechaHoraDevPrevista R2
R4 = π a.idRenta, b.idRenta, a.idVehiculo (R3)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 09](evidencias/relax/09-arbol.png)

![Resultado de la consulta 09](evidencias/relax/09-resultado.png)

**SQL equivalente** (`consultas/09-reunion-theta-rentas-consecutivas.sql`):

```sql
SELECT DISTINCT a.idRenta AS idRenta_a, b.idRenta AS idRenta_b, a.idVehiculo
FROM renta a JOIN renta b
  ON a.idVehiculo = b.idVehiculo AND b.fechaHoraInicio > a.fechaHoraDevPrevista
ORDER BY idVehiculo, idRenta_a;
```

**Resultado en PostgreSQL** (10 filas):

| idrenta_a | idrenta_b | idvehiculo |
|---|---|---|
| 6 | 21 | 17 |
| 8 | 13 | 19 |
| 2 | 17 | 20 |
| 3 | 18 | 21 |
| 4 | 19 | 22 |
| 1 | 16 | 23 |
| 9 | 14 | 24 |
| 5 | 20 | 26 |
| 10 | 15 | 27 |
| 7 | 22 | 28 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

#### Consulta 10: reunion externa clientes ventas

**Pregunta del dominio:** ¿Qué compras ha hecho cada cliente, incluyendo a los clientes que todavía no han comprado nada?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = cliente ⟕ venta
R2 = π idCliente, nombre, apellidoPaterno, idVenta, importeTotal (R1)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 10](evidencias/relax/10-arbol.png)

![Resultado de la consulta 10](evidencias/relax/10-resultado.png)

**SQL equivalente** (`consultas/10-reunion-externa-clientes-ventas.sql`):

```sql
SELECT DISTINCT c.idCliente, c.nombre, c.apellidoPaterno, v.idVenta, v.importeTotal
FROM cliente c LEFT JOIN venta v ON v.idCliente = c.idCliente
ORDER BY idCliente, idVenta;
```

**Resultado en PostgreSQL** (22 filas):

| idcliente | nombre | apellidopaterno | idventa | importetotal |
|---|---|---|---|---|
| 1 | Alejandro | Vázquez | 2 | 1608651.00 |
| 2 | Andrea | Gómez | NULL | NULL |
| 3 | Diego | González | 6 | 560538.00 |
| 4 | Fernanda | Castillo | NULL | NULL |
| 5 | Guadalupe | García | 1 | 729900.00 |
| 6 | Iván | Silva | NULL | NULL |
| 7 | José | Cruz | NULL | NULL |
| 8 | Karla | Rodríguez | 9 | 5722000.00 |
| 9 | Luis | Pérez | 8 | 867374.00 |
| 10 | Mariana | Sánchez | 11 | 2516640.00 |
| 11 | Miguel | Ramírez | 12 | 1477989.00 |
| 12 | Natalia | Martínez | 3 | 489902.00 |
| 13 | Paola | Reyes | 5 | 329990.00 |
| 14 | Raúl | Jiménez | 4 | 1526198.00 |
| 15 | Regina | Ortiz | NULL | NULL |
| 16 | Ricardo | Hernández | NULL | NULL |
| 17 | Sergio | Mendoza | 10 | 512919.00 |
| 18 | Ximena | Torres | 7 | 1126902.00 |
| 19 | Jorge | Aguilar | NULL | NULL |
| 20 | Renata | López | NULL | NULL |
| 21 | Valeria | Morales | NULL | NULL |
| 22 | Óscar | Flores | NULL | NULL |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

### Agrupación y agregación (γ)

#### Consulta 11: rentas por cliente

**Pregunta del dominio:** ¿Cuántas rentas ha hecho cada cliente y cuánto ha pagado en total por ellas?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = γ idCliente; count(idRenta) -> numRentas, sum(importeTotal) -> totalRentas (renta)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 11](evidencias/relax/11-arbol.png)

![Resultado de la consulta 11](evidencias/relax/11-resultado.png)

**SQL equivalente** (`consultas/11-rentas-por-cliente.sql`):

```sql
SELECT idCliente, count(idRenta) AS numRentas, sum(importeTotal) AS totalRentas
FROM renta GROUP BY idCliente
ORDER BY idCliente;
```

**Resultado en PostgreSQL** (17 filas):

| idcliente | numrentas | totalrentas |
|---|---|---|
| 1 | 1 | 14300.00 |
| 2 | 1 | 49200.00 |
| 3 | 1 | 3600.00 |
| 4 | 1 | 6860.00 |
| 5 | 3 | 16600.00 |
| 6 | 2 | 14500.00 |
| 8 | 2 | 7700.00 |
| 10 | 1 | 2320.00 |
| 12 | 1 | 10500.00 |
| 13 | 2 | 28350.00 |
| 14 | 1 | 7700.00 |
| 15 | 1 | 3600.00 |
| 17 | 1 | 19600.00 |
| 19 | 1 | 4880.00 |
| 20 | 1 | 14500.00 |
| 21 | 1 | 10500.00 |
| 22 | 1 | 6860.00 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

#### Consulta 12: precio promedio por marca

**Pregunta del dominio:** ¿Cuál es el precio de venta promedio y cuántas unidades hay por marca en el catálogo de venta?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = vehiculo ⋈ vehiculoVenta
R2 = γ marca; avg(precioVenta) -> precioPromedio, count(idVehiculo) -> unidades (R1)
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 12](evidencias/relax/12-arbol.png)

![Resultado de la consulta 12](evidencias/relax/12-resultado.png)

**SQL equivalente** (`consultas/12-precio-promedio-por-marca.sql`):

```sql
SELECT v.marca, round(avg(vv.precioVenta), 2) AS precioPromedio, count(v.idVehiculo) AS unidades
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
GROUP BY v.marca
ORDER BY marca;
```

**Resultado en PostgreSQL** (16 filas):

| marca | preciopromedio | unidades |
|---|---|---|
| Audi | 729900.00 | 1 |
| BMW | 1624900.00 | 1 |
| Changan | 499900.00 | 1 |
| Chirey | 364900.00 | 1 |
| Ford | 1208500.00 | 1 |
| Geely | 329990.00 | 1 |
| Hyundai | 566200.00 | 1 |
| Jeep | 1149900.00 | 1 |
| Kia | 894200.00 | 1 |
| MINI | 723000.00 | 1 |
| Mercedes-Benz | 4999000.00 | 1 |
| Nissan | 518100.00 | 1 |
| Porsche | 2568000.00 | 1 |
| Ram | 1523700.00 | 1 |
| Suzuki | 364990.00 | 1 |
| Toyota | 1660500.00 | 1 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

### División (÷)

#### Consulta 13: clientes todas las categorias

**Pregunta del dominio:** ¿Qué clientes han rentado vehículos de todas las categorías de renta que existen?

**Álgebra relacional (sintaxis de RelaX):**

```text
R1 = π idCliente, categoria (renta ⋈ vehiculoRenta)
R2 = π categoria (vehiculoRenta)
R3 = R1 ÷ R2
```

**Árbol y resultado en RelaX:**

![Árbol de la consulta 13](evidencias/relax/13-arbol.png)

![Resultado de la consulta 13](evidencias/relax/13-resultado.png)

**SQL equivalente** (`consultas/13-clientes-todas-las-categorias.sql`):

```sql
SELECT c.idCliente FROM cliente c
WHERE NOT EXISTS (
  SELECT 1 FROM (SELECT DISTINCT categoria FROM vehiculoRenta) k
  WHERE NOT EXISTS (
    SELECT 1 FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
    WHERE r.idCliente = c.idCliente AND vr.categoria = k.categoria))
  AND EXISTS (SELECT 1 FROM renta r WHERE r.idCliente = c.idCliente)
ORDER BY idCliente;
```

**Resultado en PostgreSQL** (1 filas):

| idcliente |
|---|
| 5 |

**Equivalencia comprobada:** la consulta SQL y la traducción literal de cada asignación del álgebra devuelven las mismas filas (0 filas distintas en `EXCEPT` en ambos sentidos).

---

## Ejercicio 2.3. El álgebra del proyecto asignado

A continuación se presentan tres consultas analíticas reales extraídas del código fuente del sistema asignado (*Data Warehouse for Water Management in Mexico City*, archivos `scripts/benchmark_consultas.py` y `warehouse/scripts/consulta.sql`).

---

### Consulta 1: Agregación total y no doméstica del consumo de agua por alcaldía

* **Origen en el sistema:** `scripts/benchmark_consultas.py` (*"Full aggregation by borough"*).
* **Pregunta del dominio:** ¿Cuál es el total de registros, el consumo total de agua, el consumo promedio y el consumo total no doméstico por cada alcaldía de la Ciudad de México?

**SQL real del sistema:**

```sql
SELECT u.alcaldia, COUNT(*), SUM(f.consumo_total),
       AVG(f.consumo_prom), SUM(f.consumo_total_no_dom)
FROM fact_consumo_agua f
JOIN dim_ubicacion u USING (id_ubicacion)
GROUP BY u.alcaldia;
```

**Expresión en álgebra relacional:**

$$R_1 \leftarrow \text{fact\_consumo\_agua} \bowtie_{\text{id\_ubicacion}} \text{dim\_ubicacion}$$

$$\text{Resultado}_1 \leftarrow {}_{\text{alcaldia}} \gamma_{\text{COUNT(id\_fact)} \rightarrow \text{total\_reg}, \ \text{SUM(consumo\_total)} \rightarrow \text{total\_consumo}, \ \text{AVG(consumo\_prom)} \rightarrow \text{prom\_consumo}, \ \text{SUM(consumo\_total\_no\_dom)} \rightarrow \text{total\_no\_dom}} (R_1)$$

**Árbol de operadores:**

```text
[γ] Agrupación por: alcaldia
    Funciones: COUNT(id_fact), SUM(consumo_total), AVG(consumo_prom), SUM(consumo_total_no_dom)
     |
    [⋈] Reunión natural (id_ubicacion)
     ├── fact_consumo_agua
     └── dim_ubicacion
```

* **Operador que hace el trabajo pesado:** La **reunión ($\bowtie$)** entre la tabla de hechos `fact_consumo_agua` y la dimensión `dim_ubicacion`, seguida de la **agrupación ($\gamma$)**, ya que `fact_consumo_agua` concentra la mayor cardinalidad del almacén y debe emparejarse fila por fila con `dim_ubicacion` antes de ejecutar el agrupamiento por alcaldía.

---

### Consulta 2: Consumo total y promedio por colonia y bimestre

* **Origen en el sistema:** `scripts/benchmark_consultas.py` (*"Aggregation by neighbourhood and bimestre"*).
* **Pregunta del dominio:** ¿Cuál es el consumo total y el consumo promedio de agua por alcaldía, colonia, año y bimestre?

**SQL real del sistema:**

```sql
SELECT u.alcaldia, u.colonia, t.anio, t.bimestre,
       SUM(f.consumo_total), AVG(f.consumo_prom)
FROM fact_consumo_agua f
JOIN dim_ubicacion u USING (id_ubicacion)
JOIN dim_tiempo    t USING (id_tiempo)
GROUP BY u.alcaldia, u.colonia, t.anio, t.bimestre;
```

**Expresión en álgebra relacional:**

$$R_2 \leftarrow (\text{fact\_consumo\_agua} \bowtie_{\text{id\_ubicacion}} \text{dim\_ubicacion}) \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo}$$

$$\text{Resultado}_2 \leftarrow {}_{\text{alcaldia, colonia, anio, bimestre}} \gamma_{\text{SUM(consumo\_total)} \rightarrow \text{total\_consumo}, \ \text{AVG(consumo\_prom)} \rightarrow \text{prom\_consumo}} (R_2)$$

**Árbol de operadores:**

```text
[γ] Agrupación por: alcaldia, colonia, anio, bimestre
    Funciones: SUM(consumo_total), AVG(consumo_prom)
     |
    [⋈] Reunión natural (id_tiempo)
     ├── [⋈] Reunión natural (id_ubicacion)
     │    ├── fact_consumo_agua
     │    └── dim_ubicacion
     └── dim_tiempo
```

* **Operador que hace el trabajo pesado:** La **agrupación con funciones agregadas ($\gamma$)** sobre los cuatro atributos compuestos (`alcaldia, colonia, anio, bimestre`), junto con la doble **reunión ($\bowtie$)** sobre `fact_consumo_agua`, debido a que la granularidad fina (colonia + bimestre) genera una gran cantidad de grupos distintos que requieren ordenamiento o tablas *hash* extensas en memoria.

---

### Consulta 3: Correlación bimestral entre consumo de agua y variables climáticas en CDMX

* **Origen en el sistema:** `warehouse/scripts/consulta.sql` y `scripts/exportar_estatico.py`.
* **Pregunta del dominio:** ¿Cómo se comportan conjuntamente el consumo total de agua, la temperatura promedio, los días con ola de calor ($\ge 28^\circ\text{C}$), los días fríos ($\le 10^\circ\text{C}$) y la lluvia total acumulada por año y bimestre?

**SQL real del sistema:**

```sql
WITH ClimaBimestral AS (
    SELECT t.anio, t.bimestre,
           ROUND(AVG(fc.temp_promedio), 2) AS temp_promedio,
           COUNT(CASE WHEN fc.temp_maxima >= 28 THEN 1 END) AS dias_ola_calor,
           COUNT(CASE WHEN fc.temp_minima <= 10 THEN 1 END) AS dias_frio,
           SUM(fc.lluvia_total) AS total_lluvia
    FROM fact_clima fc
    JOIN dim_tiempo t ON fc.id_tiempo = t.id_tiempo
    GROUP BY t.anio, t.bimestre
),
AguaBimestral AS (
    SELECT t.anio, t.bimestre,
           SUM(fca.consumo_total) AS total_agua
    FROM fact_consumo_agua fca
    JOIN dim_tiempo t ON fca.id_tiempo = t.id_tiempo
    GROUP BY t.anio, t.bimestre
)
SELECT a.anio, a.bimestre, a.total_agua,
       c.temp_promedio, c.dias_ola_calor, c.dias_frio, c.total_lluvia
FROM AguaBimestral a
JOIN ClimaBimestral c ON a.anio = c.anio AND a.bimestre = c.bimestre;
```

**Expresión en álgebra relacional:**

$$\text{OlaCalor} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{COUNT(id\_fact\_clima)} \rightarrow \text{dias\_ola\_calor}} \left( \sigma_{\text{temp\_maxima} \ge 28} (\text{fact\_clima} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo}) \right)$$

$$\text{DiasFrio} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{COUNT(id\_fact\_clima)} \rightarrow \text{dias\_frio}} \left( \sigma_{\text{temp\_minima} \le 10} (\text{fact\_clima} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo}) \right)$$

$$\text{ClimaBase} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{AVG(temp\_promedio)} \rightarrow \text{temp\_promedio}, \ \text{SUM(lluvia\_total)} \rightarrow \text{total\_lluvia}} (\text{fact\_clima} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo})$$

$$\text{ClimaBimestral} \leftarrow (\text{ClimaBase} \bowtie \text{OlaCalor}) \bowtie \text{DiasFrio}$$

$$\text{AguaBimestral} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{SUM(consumo\_total)} \rightarrow \text{total\_agua}} (\text{fact\_consumo\_agua} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo})$$

$$\text{Resultado}_3 \leftarrow \pi_{\text{anio, bimestre, total\_agua, temp\_promedio, dias\_ola\_calor, dias\_frio, total\_lluvia}} \left( \text{AguaBimestral} \bowtie_{\text{anio, bimestre}} \text{ClimaBimestral} \right)$$

**Árbol de operadores:**

```text
[π] Proyección: anio, bimestre, total_agua, temp_promedio, dias_ola_calor, dias_frio, total_lluvia
 |
[⋈] Reunión (anio = anio AND bimestre = bimestre)
 ├── [γ] AguaBimestral: GROUP BY anio, bimestre -> SUM(consumo_total)
 │    └── [⋈] Reunión (id_tiempo)
 │         ├── fact_consumo_agua
 │         └── dim_tiempo
 │
 └── [⋈] ClimaBimestral (anio, bimestre)
      ├── [⋈] Reunión (anio, bimestre)
      │    ├── [γ] ClimaBase: GROUP BY anio, bimestre -> AVG(temp_promedio), SUM(lluvia_total)
      │    │    └── [⋈] fact_clima ⋈ dim_tiempo
      │    └── [γ] OlaCalor: GROUP BY anio, bimestre -> COUNT(*)
      │         └── [σ] temp_maxima >= 28
      │              └── [⋈] fact_clima ⋈ dim_tiempo
      └── [γ] DiasFrio: GROUP BY anio, bimestre -> COUNT(*)
           └── [σ] temp_minima <= 10
                └── [⋈] fact_clima ⋈ dim_tiempo
```

* **Operador que hace el trabajo pesado:** La **agrupación con funciones agregadas ($\gamma$)** sobre las dos tablas de hechos (`fact_consumo_agua` y `fact_clima`) previa a la **reunión ($\bowtie$)** final por `(anio, bimestre)`. Aunque el cruce final ocurre entre dos relaciones ya resumidas de baja cardinalidad, la mayor carga computacional recae en los escaneos y agrupamientos completos de ambas tablas de hechos contra `dim_tiempo`.



## Ejercicio 2.3. El álgebra del proyecto asignado

A continuación se presentan tres consultas analíticas reales extraídas del código fuente del sistema asignado (*Data Warehouse for Water Management in Mexico City*, archivos `scripts/benchmark_consultas.py` y `warehouse/scripts/consulta.sql`).

---

### Consulta 1: Agregación total y no doméstica del consumo de agua por alcaldía

* **Origen en el sistema:** `scripts/benchmark_consultas.py` (*"Full aggregation by borough"*).
* **Pregunta del dominio:** ¿Cuál es el total de registros, el consumo total de agua, el consumo promedio y el consumo total no doméstico por cada alcaldía de la Ciudad de México?

**SQL real del sistema:**

```sql
SELECT u.alcaldia, COUNT(*), SUM(f.consumo_total),
       AVG(f.consumo_prom), SUM(f.consumo_total_no_dom)
FROM fact_consumo_agua f
JOIN dim_ubicacion u USING (id_ubicacion)
GROUP BY u.alcaldia;
```

**Expresión en álgebra relacional:**

$$R_1 \leftarrow \text{fact\_consumo\_agua} \bowtie_{\text{id\_ubicacion}} \text{dim\_ubicacion}$$

$$\text{Resultado}_1 \leftarrow {}_{\text{alcaldia}} \gamma_{\text{COUNT(id\_fact)} \rightarrow \text{total\_reg}, \ \text{SUM(consumo\_total)} \rightarrow \text{total\_consumo}, \ \text{AVG(consumo\_prom)} \rightarrow \text{prom\_consumo}, \ \text{SUM(consumo\_total\_no\_dom)} \rightarrow \text{total\_no\_dom}} (R_1)$$

**Árbol de operadores:**

```text
[γ] Agrupación por: alcaldia
    Funciones: COUNT(id_fact), SUM(consumo_total), AVG(consumo_prom), SUM(consumo_total_no_dom)
     |
    [⋈] Reunión natural (id_ubicacion)
     ├── fact_consumo_agua
     └── dim_ubicacion
```

* **Operador que hace el trabajo pesado:** La **reunión ($\bowtie$)** entre la tabla de hechos `fact_consumo_agua` y la dimensión `dim_ubicacion`, seguida de la **agrupación ($\gamma$)**, ya que `fact_consumo_agua` concentra la mayor cardinalidad del almacén y debe emparejarse fila por fila con `dim_ubicacion` antes de ejecutar el agrupamiento por alcaldía.

---

### Consulta 2: Consumo total y promedio por colonia y bimestre

* **Origen en el sistema:** `scripts/benchmark_consultas.py` (*"Aggregation by neighbourhood and bimestre"*).
* **Pregunta del dominio:** ¿Cuál es el consumo total y el consumo promedio de agua por alcaldía, colonia, año y bimestre?

**SQL real del sistema:**

```sql
SELECT u.alcaldia, u.colonia, t.anio, t.bimestre,
       SUM(f.consumo_total), AVG(f.consumo_prom)
FROM fact_consumo_agua f
JOIN dim_ubicacion u USING (id_ubicacion)
JOIN dim_tiempo    t USING (id_tiempo)
GROUP BY u.alcaldia, u.colonia, t.anio, t.bimestre;
```

**Expresión en álgebra relacional:**

$$R_2 \leftarrow (\text{fact\_consumo\_agua} \bowtie_{\text{id\_ubicacion}} \text{dim\_ubicacion}) \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo}$$

$$\text{Resultado}_2 \leftarrow {}_{\text{alcaldia, colonia, anio, bimestre}} \gamma_{\text{SUM(consumo\_total)} \rightarrow \text{total\_consumo}, \ \text{AVG(consumo\_prom)} \rightarrow \text{prom\_consumo}} (R_2)$$

**Árbol de operadores:**

```text
[γ] Agrupación por: alcaldia, colonia, anio, bimestre
    Funciones: SUM(consumo_total), AVG(consumo_prom)
     |
    [⋈] Reunión natural (id_tiempo)
     ├── [⋈] Reunión natural (id_ubicacion)
     │    ├── fact_consumo_agua
     │    └── dim_ubicacion
     └── dim_tiempo
```

* **Operador que hace el trabajo pesado:** La **agrupación con funciones agregadas ($\gamma$)** sobre los cuatro atributos compuestos (`alcaldia, colonia, anio, bimestre`), junto con la doble **reunión ($\bowtie$)** sobre `fact_consumo_agua`, debido a que la granularidad fina (colonia + bimestre) genera una gran cantidad de grupos distintos que requieren ordenamiento o tablas *hash* extensas en memoria.

---

### Consulta 3: Correlación bimestral entre consumo de agua y variables climáticas en CDMX

* **Origen en el sistema:** `warehouse/scripts/consulta.sql` y `scripts/exportar_estatico.py`.
* **Pregunta del dominio:** ¿Cómo se comportan conjuntamente el consumo total de agua, la temperatura promedio, los días con ola de calor ($\ge 28^\circ\text{C}$), los días fríos ($\le 10^\circ\text{C}$) y la lluvia total acumulada por año y bimestre?

**SQL real del sistema:**

```sql
WITH ClimaBimestral AS (
    SELECT t.anio, t.bimestre,
           ROUND(AVG(fc.temp_promedio), 2) AS temp_promedio,
           COUNT(CASE WHEN fc.temp_maxima >= 28 THEN 1 END) AS dias_ola_calor,
           COUNT(CASE WHEN fc.temp_minima <= 10 THEN 1 END) AS dias_frio,
           SUM(fc.lluvia_total) AS total_lluvia
    FROM fact_clima fc
    JOIN dim_tiempo t ON fc.id_tiempo = t.id_tiempo
    GROUP BY t.anio, t.bimestre
),
AguaBimestral AS (
    SELECT t.anio, t.bimestre,
           SUM(fca.consumo_total) AS total_agua
    FROM fact_consumo_agua fca
    JOIN dim_tiempo t ON fca.id_tiempo = t.id_tiempo
    GROUP BY t.anio, t.bimestre
)
SELECT a.anio, a.bimestre, a.total_agua,
       c.temp_promedio, c.dias_ola_calor, c.dias_frio, c.total_lluvia
FROM AguaBimestral a
JOIN ClimaBimestral c ON a.anio = c.anio AND a.bimestre = c.bimestre;
```

**Expresión en álgebra relacional:**

$$\text{OlaCalor} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{COUNT(id\_fact\_clima)} \rightarrow \text{dias\_ola\_calor}} \left( \sigma_{\text{temp\_maxima} \ge 28} (\text{fact\_clima} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo}) \right)$$

$$\text{DiasFrio} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{COUNT(id\_fact\_clima)} \rightarrow \text{dias\_frio}} \left( \sigma_{\text{temp\_minima} \le 10} (\text{fact\_clima} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo}) \right)$$

$$\text{ClimaBase} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{AVG(temp\_promedio)} \rightarrow \text{temp\_promedio}, \ \text{SUM(lluvia\_total)} \rightarrow \text{total\_lluvia}} (\text{fact\_clima} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo})$$

$$\text{ClimaBimestral} \leftarrow (\text{ClimaBase} \bowtie \text{OlaCalor}) \bowtie \text{DiasFrio}$$

$$\text{AguaBimestral} \leftarrow {}_{\text{anio, bimestre}} \gamma_{\text{SUM(consumo\_total)} \rightarrow \text{total\_agua}} (\text{fact\_consumo\_agua} \bowtie_{\text{id\_tiempo}} \text{dim\_tiempo})$$

$$\text{Resultado}_3 \leftarrow \pi_{\text{anio, bimestre, total\_agua, temp\_promedio, dias\_ola\_calor, dias\_frio, total\_lluvia}} \left( \text{AguaBimestral} \bowtie_{\text{anio, bimestre}} \text{ClimaBimestral} \right)$$

**Árbol de operadores:**

```text
[π] Proyección: anio, bimestre, total_agua, temp_promedio, dias_ola_calor, dias_frio, total_lluvia
 |
[⋈] Reunión (anio = anio AND bimestre = bimestre)
 ├── [γ] AguaBimestral: GROUP BY anio, bimestre -> SUM(consumo_total)
 │    └── [⋈] Reunión (id_tiempo)
 │         ├── fact_consumo_agua
 │         └── dim_tiempo
 │
 └── [⋈] ClimaBimestral (anio, bimestre)
      ├── [⋈] Reunión (anio, bimestre)
      │    ├── [γ] ClimaBase: GROUP BY anio, bimestre -> AVG(temp_promedio), SUM(lluvia_total)
      │    │    └── [⋈] fact_clima ⋈ dim_tiempo
      │    └── [γ] OlaCalor: GROUP BY anio, bimestre -> COUNT(*)
      │         └── [σ] temp_maxima >= 28
      │              └── [⋈] fact_clima ⋈ dim_tiempo
      └── [γ] DiasFrio: GROUP BY anio, bimestre -> COUNT(*)
           └── [σ] temp_minima <= 10
                └── [⋈] fact_clima ⋈ dim_tiempo
```

* **Operador que hace el trabajo pesado:** La **agrupación con funciones agregadas ($\gamma$)** sobre las dos tablas de hechos (`fact_consumo_agua` y `fact_clima`) previa a la **reunión ($\bowtie$)** final por `(anio, bimestre)`. Aunque el cruce final ocurre entre dos relaciones ya resumidas de baja cardinalidad, la mayor carga computacional recae en los escaneos y agrupamientos completos de ambas tablas de hechos contra `dim_tiempo`.
