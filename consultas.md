# Consultas de la concesionaria (Prácticas 10 y 11)

Cada consulta está también como archivo en `consultas/`. El contenedor las ejecuta en orden, muestra la pregunta y el resultado, y comprueba que el número de filas coincide con el de este documento. Los resultados son los que devolvió la base `ProyectoBDD`, y la línea «Por qué es correcto» describe con qué se comprobó cada uno: una segunda formulación distinta de la consulta, o un cálculo hecho aparte, que da el mismo resultado.

| # | Tema | Archivo | Filas |
|---|------|---------|-------|
| 1 | Proyección, duplicados y orden | `consultas/01-proyeccion-marcas-modelos.sql` | 404 |
| 2 | Proyección, duplicados y orden | `consultas/01-proyeccion-anio-color.sql` | 31 |
| 3 | Condiciones (LIKE) | `consultas/02-condiciones-like.sql` | 2 |
| 4 | Condiciones (BETWEEN, IN) | `consultas/02-condiciones-between-in.sql` | 2 |
| 5 | Condiciones (NULL) | `consultas/02-condiciones-null.sql` | 3 |
| 6 | Funciones agregadas | `consultas/03-agregadas-clientes.sql` | 1 |
| 7 | Funciones agregadas | `consultas/03-agregadas-rentas.sql` | 1 |
| 8 | Agrupación (WHERE y HAVING) | `consultas/04-agrupacion-marcas.sql` | 9 |
| 9 | Agrupación (WHERE y HAVING) | `consultas/04-agrupacion-clientes.sql` | 1 |
| 10 | Agrupación (WHERE y HAVING) | `consultas/04-agrupacion-categorias.sql` | 3 |
| 11 | Reunión (interna, de cuatro tablas) | `consultas/05-reunion-interna-rentas.sql` | 22 |
| 12 | Reunión (externa) | `consultas/05-reunion-externa-clientes.sql` | 22 |
| 13 | Reunión (de una tabla consigo misma) | `consultas/05-reunion-autoreunion-colonias.sql` | 10 |
| 14 | Reunión (externa) | `consultas/05-reunion-externa-unidades-venta.sql` | 16 |
| 15 | Operaciones de conjuntos (UNION) | `consultas/06-conjuntos-union.sql` | 23 |
| 16 | Operaciones de conjuntos (EXCEPT) | `consultas/06-conjuntos-except.sql` | 8 |
| 17 | Operaciones de conjuntos (INTERSECT) | `consultas/06-conjuntos-intersect.sql` | 9 |
| 18 | Subconsulta en WHERE (una sola fila) | `consultas/07-subconsulta-where-escalar.sql` | 5 |
| 19 | Subconsulta en WHERE (IN, varias filas) | `consultas/07-subconsulta-where-in.sql` | 6 |
| 20 | Subconsulta en WHERE (ALL, varias filas) | `consultas/07-subconsulta-where-all.sql` | 4 |
| 21 | Subconsulta en FROM | `consultas/08-subconsulta-from-gasto.sql` | 3 |
| 22 | Subconsulta en FROM | `consultas/08-subconsulta-from-marca.sql` | 1 |
| 23 | Subconsulta correlacionada (EXISTS) | `consultas/09-correlacionada-exists.sql` | 3 |
| 24 | Subconsulta correlacionada (NOT EXISTS) | `consultas/09-correlacionada-not-exists.sql` | 5 |
| 25 | Subconsulta correlacionada (pregunta con «todos») | `consultas/09-correlacionada-todos.sql` | 7 |
| 26 | Consulta analítica (WITH y SUM OVER) | `consultas/10-analitica-acumulado.sql` | 8 |
| 27 | Consulta analítica (WITH, RANK y DENSE_RANK) | `consultas/10-analitica-ranking-marcas.sql` | 41 |
| 28 | Consulta analítica (WITH, LAG y ROW_NUMBER) | `consultas/10-analitica-dias-entre-rentas.sql` | 2 |

Las consultas `05-reunion-externa-clientes` y `05-reunion-externa-unidades-venta` son los casos en que una reunión interna perdería filas que la externa conserva; se señalan en su explicación.

## 1. Proyeccion marcas modelos

**Tema:** Proyección, duplicados y orden

**Pregunta:** ¿Qué combinaciones de marca y modelo existen en el inventario, sin repetir y en orden alfabético?

```sql
SELECT DISTINCT marca, modelo
FROM vehiculo
ORDER BY marca, modelo;
```

**Resultado (404 filas):**

```text
     marca     |           modelo
---------------+-----------------------------
 Audi          | A1 Sportback
 Audi          | A3 Sedán
 Audi          | A3 Sportback
 Audi          | A5
 Audi          | A6 Sedán
 Audi          | Q2
 Audi          | Q3
 Audi          | Q3 Sportback
 Audi          | Q5
 Audi          | Q5 Sportback
 Audi          | Q6 Sportback e-tron
 Audi          | Q7
 Audi          | Q8
 BAIC          | ARCFOX T1
... (se muestran 14 de 404 filas)
```

**Por qué es correcto:** Se contaron los grupos de GROUP BY marca, modelo con otra consulta y coinciden; sin DISTINCT la misma proyección devolvería los 1127 vehículos, así que DISTINCT sí eliminó repetidos.

## 2. Proyeccion anio color

**Tema:** Proyección, duplicados y orden

**Pregunta:** ¿Qué pares año-color de vehículos existen, del año más reciente al más antiguo y, dentro de cada año, por color?

```sql
SELECT DISTINCT anio, color
FROM vehiculo
ORDER BY anio DESC, color ASC;
```

**Resultado (31 filas):**

```text
 anio |    color
------+--------------
 2027 | Azul
 2027 | Beige
 2027 | Blanco
 2027 | Blanco Perla
 2027 | Gris
 2027 | Gris Grafito
 2027 | Negro
 2027 | Plata
 2027 | Rojo
 2027 | Verde
 2026 | Azul
 2026 | Beige
 2026 | Blanco
 2026 | Blanco Perla
... (se muestran 14 de 31 filas)
```

**Por qué es correcto:** El número de filas coincide con los grupos de GROUP BY anio, color, y la primera fila trae el año máximo del inventario (2027), que confirma el orden descendente.

## 3. Condiciones like

**Tema:** Condiciones (LIKE)

**Pregunta:** ¿Qué vehículos de marcas que empiezan con «M» tienen «SUV» en el nombre del modelo?

```sql
SELECT idvehiculo, marca, modelo, anio
FROM vehiculo
WHERE marca LIKE 'M%' AND modelo LIKE '%SUV%'
ORDER BY marca, modelo, idvehiculo;
```

**Resultado (2 filas):**

```text
 idvehiculo |     marca     |          modelo          | anio
------------+---------------+--------------------------+------
        658 | Mercedes-Benz | EQS SUV                  | 2027
        681 | Mercedes-Benz | Mercedes-Maybach EQS SUV | 2027
```

**Por qué es correcto:** Se repitió el conteo con LEFT(marca, 1) = 'M' y STRPOS(modelo, 'SUV') > 0, que no usan LIKE, y dan la misma cantidad.

## 4. Condiciones between in

**Tema:** Condiciones (BETWEEN, IN)

**Pregunta:** ¿Qué vehículos en venta cuestan entre 400 000 y 1 000 000 pesos y son de Ford, Toyota, Nissan o Kia?

```sql
SELECT v.vin, v.marca, v.modelo, vv.precioventa
FROM vehiculo v
JOIN vehiculoventa vv ON vv.idvehiculo = v.idvehiculo
WHERE vv.precioventa BETWEEN 400000 AND 1000000
  AND v.marca IN ('Ford', 'Toyota', 'Nissan', 'Kia')
ORDER BY vv.precioventa DESC, v.vin;
```

**Resultado (2 filas):**

```text
        vin        | marca  |      modelo      | precioventa
-------------------+--------+------------------+-------------
 5FNRL5H29EB018166 | Kia    | Sportage Híbrida |   894200.00
 JTDKB20U553110064 | Nissan | Sentra           |   518100.00
```

**Por qué es correcto:** BETWEEN incluye los dos extremos y IN equivale a una cadena de OR: se reescribió con >=, <= y OR, y el conteo coincide.

## 5. Condiciones null

**Tema:** Condiciones (NULL)

**Pregunta:** ¿Qué clientes no tienen apellido materno registrado?

```sql
SELECT idcliente, nombre, apellidopaterno
FROM cliente
WHERE apellidomaterno IS NULL
ORDER BY idcliente;
```

**Resultado (3 filas):**

```text
 idcliente |  nombre   | apellidopaterno
-----------+-----------+-----------------
         6 | Alejandro | Vázquez
        12 | José      | Cruz
        18 | Luis      | Pérez
```

**Por qué es correcto:** El conteo coincide con COUNT(*) - COUNT(apellidomaterno) (los NULL son lo que COUNT(columna) no cuenta). La misma condición escrita con = NULL devuelve 0 filas, porque comparar con NULL da desconocido, y esa es la forma incorrecta.

## 6. Agregadas clientes

**Tema:** Funciones agregadas

**Pregunta:** ¿Cuántos clientes hay, cuántos tienen apellido materno y en cuántas colonias distintas viven?

```sql
SELECT COUNT(*) AS clientes,
       COUNT(apellidomaterno) AS con_apellido_materno,
       COUNT(DISTINCT colonia) AS colonias
FROM cliente;
```

**Resultado (1 fila):**

```text
 clientes | con_apellido_materno | colonias
----------+----------------------+----------
       22 |                   19 |       12
```

**Por qué es correcto:** COUNT(*) cuenta filas y COUNT(apellidomaterno) omite los NULL: 22 menos los 3 NULL de la consulta anterior da 19. Las colonias se verificaron con GROUP BY colonia.

## 7. Agregadas rentas

**Tema:** Funciones agregadas

**Pregunta:** De todas las rentas, ¿cuántas hay, cuántas ya tienen devolución real, cuánto suman, cuánto vale la renta más barata y la más cara, y cuánto dura en promedio una renta devuelta?

```sql
SELECT COUNT(*) AS rentas,
       COUNT(fechahoradevreal) AS con_devolucion,
       SUM(importetotal) AS suma,
       ROUND(AVG(importetotal), 2) AS promedio,
       MIN(importetotal) AS minimo,
       MAX(importetotal) AS maximo,
       AVG(fechahoradevreal - fechahorainicio) AS duracion_promedio
FROM renta;
```

**Resultado (1 fila):**

```text
 rentas | con_devolucion |   suma    | promedio | minimo |  maximo  | duracion_promedio
--------+----------------+-----------+----------+--------+----------+-------------------
     22 |             12 | 221570.00 | 10071.36 |   0.00 | 49200.00 | 3 days 11:45:00
```

**Por qué es correcto:** AVG ignora los NULL: la duración se promedia sobre las 12 rentas finalizadas y no sobre 22, y coincide con SUM/12. El promedio del importe sí cuenta las 22 filas (las canceladas valen 0) y coincide con SUM/22.

## 8. Agrupacion marcas

**Tema:** Agrupación (WHERE y HAVING)

**Pregunta:** Entre los vehículos del año 2026 en adelante, ¿qué marcas tienen al menos 40 unidades y cuál es su kilometraje promedio?

```sql
SELECT marca, COUNT(*) AS vehiculos, ROUND(AVG(kilometraje), 1) AS km_promedio
FROM vehiculo
WHERE anio >= 2026
GROUP BY marca
HAVING COUNT(*) >= 40
ORDER BY vehiculos DESC, marca;
```

**Resultado (9 filas):**

```text
     marca     | vehiculos | km_promedio
---------------+-----------+-------------
 Ford          |        86 |        39.8
 Porsche       |        70 |        40.9
 BMW           |        62 |        37.9
 Toyota        |        61 |        35.8
 Chevrolet     |        60 |        35.0
 Nissan        |        54 |        40.5
 Audi          |        47 |        40.9
 Kia           |        43 |        44.6
 Mercedes-Benz |        41 |        41.5
```

**Por qué es correcto:** WHERE filtra vehículos antes de agrupar (solo 2026 en adelante) y HAVING filtra marcas después de contar (40 o más). Con una subconsulta correlacionada se contó cada marca por separado y el número de marcas coincide.

## 9. Agrupacion clientes

**Tema:** Agrupación (WHERE y HAVING)

**Pregunta:** ¿Qué clientes tienen dos o más rentas que no fueron canceladas y cuánto han pagado en total?

```sql
SELECT idcliente, COUNT(*) AS rentas, SUM(importetotal) AS total
FROM renta
WHERE estado <> 'Cancelada'
GROUP BY idcliente
HAVING COUNT(*) >= 2
ORDER BY idcliente;
```

**Resultado (1 fila):**

```text
 idcliente | rentas |  total
-----------+--------+----------
         1 |      3 | 16600.00
```

**Por qué es correcto:** Se contaron las rentas de cada cliente con una subconsulta correlacionada y el total pagado por esos clientes coincide con la suma directa sobre la tabla.

## 10. Agrupacion categorias

**Tema:** Agrupación (WHERE y HAVING)

**Pregunta:** De las rentas finalizadas, ¿qué categorías de vehículo han generado más de 10 000 pesos y cuántas rentas aportaron?

```sql
SELECT vr.categoria, COUNT(*) AS rentas, SUM(r.importetotal) AS ingreso
FROM renta r
JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo
WHERE r.estado = 'Finalizada'
GROUP BY vr.categoria
HAVING SUM(r.importetotal) > 10000
ORDER BY ingreso DESC;
```

**Resultado (3 filas):**

```text
 categoria | rentas |  ingreso
-----------+--------+-----------
 Premium   |      4 | 101250.00
 Estándar  |      4 |  45840.00
 Económico |      4 |  24120.00
```

**Por qué es correcto:** La suma de ingresos y de rentas de las categorías que aparecen coincide con calcularlas sin GROUP BY, filtrando con IN sobre los vehículos de esas categorías.

## 11. Reunion interna rentas

**Tema:** Reunión (interna, de cuatro tablas)

**Pregunta:** ¿Quién rentó qué? Para cada renta, el cliente, el empleado que la atendió, el vehículo y su categoría.

```sql
SELECT r.idrenta,
       c.nombre || ' ' || c.apellidopaterno AS cliente,
       e.numeroempleado,
       v.marca || ' ' || v.modelo AS vehiculo,
       vr.categoria,
       r.estado
FROM renta r
JOIN cliente c ON c.idcliente = r.idcliente
JOIN empleado e ON e.idempleado = r.idempleado
JOIN vehiculo v ON v.idvehiculo = r.idvehiculo
JOIN vehiculorenta vr ON vr.idvehiculo = v.idvehiculo
ORDER BY r.idrenta;
```

**Resultado (22 filas):**

```text
 idrenta |      cliente      | numeroempleado |        vehiculo         | categoria |   estado
---------+-------------------+----------------+-------------------------+-----------+------------
       1 | Guadalupe García  | EMP-001        | Hyundai Grand i10       | Económico | Finalizada
       2 | Karla Rodríguez   | EMP-002        | Chevrolet Onix          | Económico | Finalizada
       3 | Diego González    | EMP-003        | Dodge Attitude          | Económico | Finalizada
       4 | Natalia Martínez  | EMP-004        | Fiat Pulse Abarth       | Económico | Finalizada
       5 | Guadalupe García  | EMP-005        | MG MG4 Electric         | Estándar  | Finalizada
       6 | Iván Silva        | EMP-006        | Audi Q2                 | Estándar  | Finalizada
       7 | Fernanda Castillo | EMP-007        | Volvo XC40              | Estándar  | Finalizada
       8 | Sergio Mendoza    | EMP-008        | BYD M9                  | Estándar  | Finalizada
       9 | Guadalupe García  | EMP-009        | Lexus IS                | Premium   | Finalizada
      10 | Paola Reyes       | EMP-010        | Porsche Macan           | Premium   | Finalizada
      11 | Alejandro Vázquez | EMP-001        | BMW Serie 4 Convertible | Premium   | Finalizada
      12 | Andrea Gómez      | EMP-002        | Lexus LX                | Premium   | Finalizada
      13 | Paola Reyes       | EMP-009        | BYD M9                  | Estándar  | Cancelada
      14 | Iván Silva        | EMP-010        | Lexus IS                | Premium   | Cancelada
... (se muestran 14 de 22 filas)
```

**Por qué es correcto:** Hay una fila por renta (22) y ninguna se perdió: las claves foráneas garantizan que cada renta tiene cliente, empleado y vehículo, así que aquí la reunión interna no pierde filas.

## 12. Reunion externa clientes

**Tema:** Reunión (externa)

**Pregunta:** ¿Cuántas rentas tiene cada cliente, incluidos los que nunca han rentado?

```sql
SELECT c.idcliente, c.correo, COUNT(r.idrenta) AS rentas
FROM cliente c
LEFT JOIN renta r ON r.idcliente = c.idcliente
GROUP BY c.idcliente, c.correo
ORDER BY rentas DESC, c.idcliente;
```

**Resultado (22 filas):**

```text
 idcliente |             correo              | rentas
-----------+---------------------------------+--------
         1 | guadalupe.garcia1@example.com   |      3
         3 | paola.reyes3@example.com        |      2
         4 | ivan.silva4@example.com         |      2
         5 | karla.rodriguez5@example.com    |      2
         6 | alejandro.vazquez6@example.com  |      1
         7 | fernanda.castillo7@example.com  |      1
         8 | diego.gonzalez8@example.com     |      1
         9 | andrea.gomez9@example.com       |      1
        10 | sergio.mendoza10@example.com    |      1
        11 | natalia.martinez11@example.com  |      1
        15 | mariana.sanchez15@example.com   |      1
        16 | raul.jimenez16@example.com      |      1
        17 | regina.ortiz17@example.com      |      1
        19 | jorge.aguilar20@example.com     |      1
... (se muestran 14 de 22 filas)
```

**Por qué es correcto:** Aparecen los 22 clientes y la suma de rentas es 22. Con JOIN interno saldrían solo los 17 clientes que han rentado: la reunión externa conserva a los 5 que tienen 0.

## 13. Reunion autoreunion colonias

**Tema:** Reunión (de una tabla consigo misma)

**Pregunta:** ¿Qué pares de clientes viven en la misma colonia?

```sql
SELECT a.colonia, a.idcliente AS cliente_a, b.idcliente AS cliente_b
FROM cliente a
JOIN cliente b ON a.colonia = b.colonia AND a.idcliente < b.idcliente
ORDER BY a.colonia, a.idcliente, b.idcliente;
```

**Resultado (10 filas):**

```text
        colonia        | cliente_a | cliente_b
-----------------------+-----------+-----------
 Condesa               |         2 |        14
 Coyoacán              |         6 |        18
 Del Valle Centro      |         3 |        15
 Juárez                |        10 |        22
 Lindavista            |         8 |        19
 Narvarte Poniente     |         4 |        16
 Nápoles               |         9 |        20
 Polanco               |         5 |        17
 Roma Norte            |         1 |        13
 Santa María la Ribera |         7 |        21
```

**Por qué es correcto:** Una colonia con n clientes produce n(n-1)/2 pares; la condición a.idcliente < b.idcliente evita pares repetidos y un cliente emparejado consigo mismo. La suma de n(n-1)/2 por colonia coincide con el número de filas.

## 14. Reunion externa unidades venta

**Tema:** Reunión (externa)

**Pregunta:** ¿Qué vehículos de venta se han vendido y cuáles siguen sin vender?

```sql
SELECT v.vin, v.marca, v.modelo, vv.precioventa, d.idventa
FROM vehiculoventa vv
JOIN vehiculo v ON v.idvehiculo = vv.idvehiculo
LEFT JOIN detalleventa d ON d.idvehiculo = vv.idvehiculo
ORDER BY d.idventa NULLS LAST, v.vin;
```

**Resultado (16 filas):**

```text
        vin        |     marca     |      modelo      | precioventa | idventa
-------------------+---------------+------------------+-------------+---------
 JM1BJ225220625089 | Audi          | A3 Sportback     |   729900.00 |       1
 3FA6P0K91ER235764 | BMW           | Serie 4 Coupé    |  1624900.00 |       2
 1FTYR82E6SVA62847 | Changan       | Eado Plus iDD    |   499900.00 |       3
 3GYEK63N42G240946 | Chirey        | Tiggo 2 Pro      |   364900.00 |       4
 1HSHBATR2TH228446 | Ford          | F-150            |  1208500.00 |       4
 1D7HA16N94J263148 | Geely         | GX3 Pro          |   329990.00 |       5
 1C3CCBBB8DN734428 | Hyundai       | Creta Grand      |   566200.00 |       6
 2G1WG5E34D1242251 | Jeep          | JT               |  1149900.00 |       7
 5FNRL5H29EB018166 | Kia           | Sportage Híbrida |   894200.00 |       8
 1FADP3K22DL138968 | Mercedes-Benz | Clase G          |  4999000.00 |       9
 1G6AD4788D9243233 | MINI          | Cooper 5 Puertas |   723000.00 |       9
 JTDKB20U553110064 | Nissan        | Sentra           |   518100.00 |      10
 3D7KS29A28G195624 | Porsche       | Cayenne          |  2568000.00 |      11
 4T4BF3EK6BR203684 | Ram           | 5500             |  1523700.00 |      12
... (se muestran 14 de 16 filas)
```

**Por qué es correcto:** Salen las 16 unidades de venta; las 2 con idventa NULL son las que no tienen línea de venta. Con JOIN interno saldrían solo 14 y esas 2 desaparecerían.

## 15. Conjuntos union

**Tema:** Operaciones de conjuntos (UNION)

**Pregunta:** ¿Qué apellidos paternos aparecen entre los clientes y los empleados, sin repetir?

```sql
SELECT apellidopaterno FROM cliente
UNION
SELECT apellidopaterno FROM empleado
ORDER BY apellidopaterno;
```

**Resultado (23 filas):**

```text
 apellidopaterno
-----------------
 Aguilar
 Castillo
 Cruz
 Flores
 García
 González
 Gómez
 Hernández
 Jiménez
 López
 Martínez
 Mendoza
 Morales
 Ortiz
... (se muestran 14 de 23 filas)
```

**Por qué es correcto:** UNION elimina duplicados: coincide con contar los valores distintos de UNION ALL y es menor que 22 + 10 filas.

## 16. Conjuntos except

**Tema:** Operaciones de conjuntos (EXCEPT)

**Pregunta:** ¿Qué clientes han rentado pero nunca han comprado un vehículo?

```sql
SELECT idcliente FROM renta
EXCEPT
SELECT idcliente FROM venta
ORDER BY idcliente;
```

**Resultado (8 filas):**

```text
 idcliente
-----------
         4
         7
         9
        17
        19
        20
        21
        22
```

**Por qué es correcto:** Se reescribió con EXISTS y NOT EXISTS y la cantidad de clientes coincide. Son 17 clientes que rentan menos los 9 que también compran.

## 17. Conjuntos intersect

**Tema:** Operaciones de conjuntos (INTERSECT)

**Pregunta:** ¿Qué clientes han rentado y también han comprado?

```sql
SELECT idcliente FROM renta
INTERSECT
SELECT idcliente FROM venta
ORDER BY idcliente;
```

**Resultado (9 filas):**

```text
 idcliente
-----------
         1
         3
         5
         6
         8
        10
        11
        15
        16
```

**Por qué es correcto:** Con INTERSECT (9 clientes) más los de EXCEPT (8) se obtienen los 17 clientes distintos que han rentado, así que no falta ni sobra ninguno.

## 18. Subconsulta where escalar

**Tema:** Subconsulta en WHERE (una sola fila)

**Pregunta:** ¿Qué vehículos en venta cuestan más que el precio promedio de todas las ofertas?

```sql
SELECT v.vin, v.marca, v.modelo, vv.precioventa
FROM vehiculoventa vv
JOIN vehiculo v ON v.idvehiculo = vv.idvehiculo
WHERE vv.precioventa > (SELECT AVG(precioventa) FROM vehiculoventa)
ORDER BY vv.precioventa DESC;
```

**Resultado (5 filas):**

```text
        vin        |     marca     |    modelo     | precioventa
-------------------+---------------+---------------+-------------
 1FADP3K22DL138968 | Mercedes-Benz | Clase G       |  4999000.00
 3D7KS29A28G195624 | Porsche       | Cayenne       |  2568000.00
 1N4AL2AP8CC185278 | Toyota        | Tundra        |  1660500.00
 3FA6P0K91ER235764 | BMW           | Serie 4 Coupé |  1624900.00
 4T4BF3EK6BR203684 | Ram           | 5500          |  1523700.00
```

**Por qué es correcto:** La subconsulta devuelve una sola fila (el promedio). Se comprobó con la condición equivalente precio × n > suma, sin usar AVG.

## 19. Subconsulta where in

**Tema:** Subconsulta en WHERE (IN, varias filas)

**Pregunta:** ¿Qué clientes han rentado alguna unidad de categoría Premium?

```sql
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE c.idcliente IN (SELECT r.idcliente
                      FROM renta r
                      JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo
                      WHERE vr.categoria = 'Premium')
ORDER BY c.idcliente;
```

**Resultado (6 filas):**

```text
 idcliente |  nombre   | apellidopaterno
-----------+-----------+-----------------
         1 | Guadalupe | García
         3 | Paola     | Reyes
         4 | Iván      | Silva
         5 | Karla     | Rodríguez
         6 | Alejandro | Vázquez
         9 | Andrea    | Gómez
```

**Por qué es correcto:** La subconsulta devuelve varias filas (un cliente puede aparecer varias veces) e IN las trata como conjunto. El conteo coincide con los clientes distintos de la reunión directa renta-vehiculorenta.

## 20. Subconsulta where all

**Tema:** Subconsulta en WHERE (ALL, varias filas)

**Pregunta:** ¿Qué vehículos de renta tienen una tarifa diaria mayor que la de todos los de categoría Estándar?

```sql
SELECT vr.idvehiculo, v.marca, v.modelo, vr.categoria, vr.tarifadiaria
FROM vehiculorenta vr
JOIN vehiculo v ON v.idvehiculo = vr.idvehiculo
WHERE vr.tarifadiaria > ALL (SELECT tarifadiaria FROM vehiculorenta WHERE categoria = 'Estándar')
ORDER BY vr.tarifadiaria DESC;
```

**Resultado (4 filas):**

```text
 idvehiculo |  marca  |       modelo        | categoria | tarifadiaria
------------+---------+---------------------+-----------+--------------
        595 | Lexus   | LX                  | Premium   |      9840.00
         81 | BMW     | Serie 4 Convertible | Premium   |      7150.00
        869 | Porsche | Macan               | Premium   |      5670.00
        593 | Lexus   | IS                  | Premium   |      4700.00
```

**Por qué es correcto:** > ALL equivale a mayor que el máximo: la tarifa Estándar más alta es 3920 y el conteo de unidades por encima de ese valor coincide.

## 21. Subconsulta from gasto

**Tema:** Subconsulta en FROM

**Pregunta:** ¿Qué clientes han gastado en rentas finalizadas más que el gasto promedio por cliente?

```sql
SELECT t.idcliente, t.gasto, ROUND(p.promedio, 2) AS promedio_por_cliente
FROM (SELECT idcliente, SUM(importetotal) AS gasto
      FROM renta
      WHERE estado = 'Finalizada'
      GROUP BY idcliente) t
CROSS JOIN (SELECT AVG(gasto) AS promedio
            FROM (SELECT SUM(importetotal) AS gasto
                  FROM renta
                  WHERE estado = 'Finalizada'
                  GROUP BY idcliente) x) p
WHERE t.gasto > p.promedio
ORDER BY t.gasto DESC;
```

**Resultado (3 filas):**

```text
 idcliente |  gasto   | promedio_por_cliente
-----------+----------+----------------------
         9 | 49200.00 |             17121.00
         3 | 28350.00 |             17121.00
        10 | 19600.00 |             17121.00
```

**Por qué es correcto:** Hace falta agregar dos veces (suma por cliente y luego promedio de esas sumas), algo que una consulta simple no puede. Se verificó con AVG como función de ventana sobre las sumas, que da el mismo conteo.

## 22. Subconsulta from marca

**Tema:** Subconsulta en FROM

**Pregunta:** ¿Qué marca tiene el mayor kilometraje promedio en el inventario? (si hay empate, todas las empatadas)

```sql
SELECT m.marca, ROUND(m.km_promedio, 1) AS km_promedio
FROM (SELECT marca, AVG(kilometraje) AS km_promedio
      FROM vehiculo
      GROUP BY marca) m
WHERE m.km_promedio = (SELECT MAX(km_promedio)
                       FROM (SELECT AVG(kilometraje) AS km_promedio
                             FROM vehiculo
                             GROUP BY marca) z)
ORDER BY m.marca;
```

**Resultado (1 fila):**

```text
 marca  | km_promedio
--------+-------------
 Subaru |        53.0
```

**Por qué es correcto:** Se usa igualdad con el máximo y no LIMIT 1 para que un empate devuelva todas las marcas. El número de marcas coincide con las que RANK() pone en el lugar 1.

## 23. Correlacionada exists

**Tema:** Subconsulta correlacionada (EXISTS)

**Pregunta:** ¿Qué clientes tienen una renta activa en este momento?

```sql
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente AND r.estado = 'Activa')
ORDER BY c.idcliente;
```

**Resultado (3 filas):**

```text
 idcliente | nombre  | apellidopaterno
-----------+---------+-----------------
        15 | Mariana | Sánchez
        16 | Raúl    | Jiménez
        17 | Regina  | Ortiz
```

**Por qué es correcto:** EXISTS devuelve cada cliente una sola vez aunque tenga varias rentas activas. El conteo coincide con los clientes distintos de renta con estado Activa (3 rentas activas, 3 clientes).

## 24. Correlacionada not exists

**Tema:** Subconsulta correlacionada (NOT EXISTS)

**Pregunta:** ¿Qué clientes nunca han rentado un vehículo?

```sql
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE NOT EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente)
ORDER BY c.idcliente;
```

**Resultado (5 filas):**

```text
 idcliente | nombre  | apellidopaterno
-----------+---------+-----------------
         2 | Miguel  | Ramírez
        12 | José    | Cruz
        13 | Ximena  | Torres
        14 | Ricardo | Hernández
        18 | Luis    | Pérez
```

**Por qué es correcto:** Son los 22 clientes menos los 17 que aparecen en renta: 5. Es el mismo conjunto que el JOIN externo con rentas = 0 de la consulta de reunión externa.

## 25. Correlacionada todos

**Tema:** Subconsulta correlacionada (pregunta con «todos»)

**Pregunta:** ¿Qué clientes han terminado todas sus rentas, es decir, todas las que tienen están finalizadas?

```sql
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente)
  AND NOT EXISTS (SELECT 1 FROM renta r
                  WHERE r.idcliente = c.idcliente AND r.estado <> 'Finalizada')
ORDER BY c.idcliente;
```

**Resultado (7 filas):**

```text
 idcliente |  nombre   | apellidopaterno
-----------+-----------+-----------------
         1 | Guadalupe | García
         6 | Alejandro | Vázquez
         7 | Fernanda  | Castillo
         8 | Diego     | González
         9 | Andrea    | Gómez
        10 | Sergio    | Mendoza
        11 | Natalia   | Martínez
```

**Por qué es correcto:** «Todas finalizadas» se escribe como «no existe una renta suya que no esté finalizada», y el primer EXISTS excluye a quien no tiene rentas (que cumpliría la condición por vacío). Se verificó comparando COUNT(*) con COUNT de las finalizadas por cliente.

## 26. Analitica acumulado

**Tema:** Consulta analítica (WITH y SUM OVER)

**Pregunta:** ¿Cuánto se vendió cada mes y cuánto llevamos acumulado en el año?

```sql
WITH mensual AS (
    SELECT DATE_TRUNC('month', fecha)::DATE AS mes, SUM(importetotal) AS total
    FROM venta
    GROUP BY DATE_TRUNC('month', fecha)
)
SELECT mes, total, SUM(total) OVER (ORDER BY mes) AS acumulado
FROM mensual
ORDER BY mes;
```

**Resultado (8 filas):**

```text
    mes     |   total    |  acumulado
------------+------------+-------------
 2026-03-01 | 2338551.00 |  2338551.00
 2026-04-01 |  489902.00 |  2828453.00
 2026-05-01 | 1856188.00 |  4684641.00
 2026-06-01 |  560538.00 |  5245179.00
 2026-07-01 | 1994276.00 |  7239455.00
 2026-08-01 | 5722000.00 | 12961455.00
 2026-09-01 | 3029559.00 | 15991014.00
 2026-10-01 | 1477989.00 | 17469003.00
```

**Por qué es correcto:** La última fila acumulada es igual a la suma de todas las ventas, y cada acumulado coincide con la suma de los meses anteriores y el propio calculada con una subconsulta.

## 27. Analitica ranking marcas

**Tema:** Consulta analítica (WITH, RANK y DENSE_RANK)

**Pregunta:** ¿Cómo se ordenan las marcas por número de vehículos, y cómo se numeran los empates?

```sql
WITH conteo AS (
    SELECT marca, COUNT(*) AS vehiculos
    FROM vehiculo
    GROUP BY marca
)
SELECT marca, vehiculos,
       RANK() OVER (ORDER BY vehiculos DESC) AS lugar,
       DENSE_RANK() OVER (ORDER BY vehiculos DESC) AS lugar_denso
FROM conteo
ORDER BY vehiculos DESC, marca;
```

**Resultado (41 filas):**

```text
     marca     | vehiculos | lugar | lugar_denso
---------------+-----------+-------+-------------
 Ford          |        89 |     1 |           1
 Porsche       |        70 |     2 |           2
 Toyota        |        65 |     3 |           3
 BMW           |        62 |     4 |           4
 Chevrolet     |        62 |     4 |           4
 Nissan        |        54 |     6 |           5
 Audi          |        47 |     7 |           6
 Kia           |        44 |     8 |           7
 Mercedes-Benz |        42 |     9 |           8
 Mazda         |        37 |    10 |           9
 Hyundai       |        36 |    11 |          10
 Ram           |        34 |    12 |          11
 MG            |        31 |    13 |          12
 Changan       |        30 |    14 |          13
... (se muestran 14 de 41 filas)
```

**Por qué es correcto:** RANK deja huecos tras un empate y DENSE_RANK no. Ambos se recalcularon con subconsultas: lugar = 1 + marcas con más vehículos; lugar denso = valores distintos mayores o iguales.

## 28. Analitica dias entre rentas

**Tema:** Consulta analítica (WITH, LAG y ROW_NUMBER)

**Pregunta:** Para los clientes con más de una renta no cancelada, ¿cuántos días pasaron desde su renta anterior?

```sql
WITH ordenadas AS (
    SELECT idcliente, idrenta, fechahorainicio,
           LAG(fechahorainicio) OVER (PARTITION BY idcliente ORDER BY fechahorainicio) AS anterior,
           ROW_NUMBER() OVER (PARTITION BY idcliente ORDER BY fechahorainicio) AS numero
    FROM renta
    WHERE estado <> 'Cancelada'
)
SELECT idcliente, idrenta, numero,
       ROUND(EXTRACT(EPOCH FROM (fechahorainicio - anterior)) / 86400, 1) AS dias_desde_anterior
FROM ordenadas
WHERE numero > 1
ORDER BY idcliente, numero;
```

**Resultado (2 filas):**

```text
 idcliente | idrenta | numero | dias_desde_anterior
-----------+---------+--------+---------------------
         1 |       5 |      2 |                37.2
         1 |       9 |      3 |                36.8
```

**Por qué es correcto:** Cada cliente aporta una fila menos que sus rentas (la primera no tiene anterior), y cada intervalo coincide con el calculado con una subconsulta que busca la renta inmediatamente anterior.
