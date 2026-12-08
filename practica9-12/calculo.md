# Cálculo relacional de la concesionaria (Práctica 9 y 10)

Las expresiones usan las relaciones del grupo de RelaX que genera `relax/exportar-grupo.sh` (`relax/grupo.txt`, con los nombres de las columnas en camelCase). Se escribieron en cálculo de tuplas antes de escribirlas en SQL, y cada una se probó en la pestaña TRC de RelaX. La versión de RelaX usada no acepta `forall`, así que `∀` se escribe como `¬∃…¬`.

Todas las variables quedan atadas a su relación: cada una aparece con un átomo `relacion(variable)` en la misma conjunción en que se usa, de modo que ninguna expresión es «insegura» como `{ t | t.estado = 'Activa' }`.

La comprobación de que cada expresión devuelve las mismas filas en el gestor está en `pruebas/06-calculo.sql`, que el contenedor ejecuta. Traduce cada expresión de forma literal a SQL (`∃` a `EXISTS`, `¬∃` a `NOT EXISTS`) y la compara con una consulta escrita de otra manera (con reunión o con agrupación), en las dos direcciones. La salida es:

```text
 consulta |                expresion                 | filas_distintas
----------+------------------------------------------+-----------------
 C1       | existe (EXISTS)                          |               0
 C2       | para todo (NOT EXISTS ... NOT)           |               0
 C3       | no existe (NOT EXISTS)                   |               0
 C4       | existe anidado (dos EXISTS)              |               0
 C5       | division: calculo contra SQL             |               0
 C5       | division: calculo contra algebra         |               0
 I1       | individual: no existe una mas reciente   |               0
 I2       | individual: algebra contra SQL           |               0
 I3       | individual: calculo de tuplas contra SQL |               0
```

Las filas I1, I2 e I3 son las de las consultas del trabajo individual.

## Ejercicio 1.1. Cinco consultas en cálculo de tuplas

### C1. Existe (∃ → EXISTS)

**Pregunta del dominio:** ¿Qué clientes tienen una renta activa?

```text
{ c.idCliente, c.nombre, c.apellidoPaterno | cliente(c) and exists r (renta(r) and r.idCliente = c.idCliente and r.estado = 'Activa') }
```

Captura de RelaX: ![C1 en RelaX](evidencias/calculo-C1.png)

```sql
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente AND r.estado = 'Activa');
```

Resultado (3 filas): clientes 15 (Mariana Sánchez), 16 (Raúl Jiménez) y 17 (Regina Ortiz). La traducción es directa: `∃ r (renta(r) ∧ …)` es `EXISTS (SELECT 1 FROM renta r WHERE …)`.

### C2. Para todo (∀ escrito como ¬∃¬ → NOT EXISTS)

**Pregunta del dominio (con «todos»):** ¿Qué clientes han terminado todas sus rentas, es decir, todas las que tienen están finalizadas?

```text
{ c.idCliente | cliente(c) and exists r0 (renta(r0) and r0.idCliente = c.idCliente) and not exists r (renta(r) and r.idCliente = c.idCliente and r.estado != 'Finalizada') }
```

Captura de RelaX: ![C2 en RelaX](evidencias/calculo-C2.png)

```sql
SELECT c.idcliente
FROM cliente c
WHERE EXISTS (SELECT 1 FROM renta r0 WHERE r0.idcliente = c.idcliente)
  AND NOT EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente AND r.estado <> 'Finalizada');
```

Resultado (7 filas): clientes 1, 6, 7, 8, 9, 10 y 11. «Todas sus rentas están finalizadas» es `∀ r (renta(r) ∧ r.idCliente = c.idCliente → r.estado = 'Finalizada')`, que equivale a «no existe una renta suya que no esté finalizada». El primer `exists` evita que entren los clientes sin rentas, para quienes el `∀` se cumpliría por vacío.

### C3. No existe (¬∃ → NOT EXISTS)

**Pregunta del dominio:** ¿Qué clientes nunca han rentado un vehículo?

```text
{ c.idCliente, c.correo | cliente(c) and not exists r (renta(r) and r.idCliente = c.idCliente) }
```

Captura de RelaX: ![C3 en RelaX](evidencias/calculo-C3.png)

```sql
SELECT c.idcliente, c.correo
FROM cliente c
WHERE NOT EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente);
```

Resultado (5 filas): clientes 2, 12, 13, 14 y 18.

### C4. Existe anidado (dos ∃ → dos EXISTS)

**Pregunta del dominio:** ¿Qué vehículos ya vendidos tenían una oferta de venta mayor a 1 000 000 de pesos?

```text
{ v.VIN, v.marca, v.modelo | vehiculo(v) and exists p (vehiculoVenta(p) and p.idVehiculo = v.idVehiculo and p.precioVenta > 1000000 and exists d (detalleVenta(d) and d.idVehiculo = v.idVehiculo)) }
```

Captura de RelaX: ![C4 en RelaX](evidencias/calculo-C4.png)

```sql
SELECT v.vin, v.marca, v.modelo
FROM vehiculo v
WHERE EXISTS (SELECT 1 FROM vehiculoventa p
              WHERE p.idvehiculo = v.idvehiculo AND p.precioventa > 1000000
                AND EXISTS (SELECT 1 FROM detalleventa d WHERE d.idvehiculo = v.idvehiculo));
```

Resultado (6 filas): BMW Serie 4 Coupé, Ford F-150, Jeep JT, Mercedes-Benz Clase G, Porsche Cayenne y Ram 5500.

### C5. División (∀ sobre las categorías → ¬∃¬)

**Pregunta del dominio (con «todos»):** ¿Qué clientes han rentado vehículos de todas las categorías de renta que existen?

```text
{ c.idCliente | cliente(c) and exists r0 (renta(r0) and r0.idCliente = c.idCliente) and not exists k (vehiculoRenta(k) and not exists r (renta(r) and r.idCliente = c.idCliente and exists vr (vehiculoRenta(vr) and vr.idVehiculo = r.idVehiculo and vr.categoria = k.categoria))) }
```

Captura de RelaX: ![C5 en RelaX](evidencias/calculo-C5.png)

```sql
SELECT c.idcliente
FROM cliente c
WHERE EXISTS (SELECT 1 FROM renta r0 WHERE r0.idcliente = c.idcliente)
  AND NOT EXISTS (SELECT 1 FROM vehiculorenta k
                  WHERE NOT EXISTS (SELECT 1 FROM renta r
                                    WHERE r.idcliente = c.idcliente
                                      AND EXISTS (SELECT 1 FROM vehiculorenta vr
                                                  WHERE vr.idvehiculo = r.idvehiculo AND vr.categoria = k.categoria)));
```

Resultado (1 fila): el cliente 1, que rentó una unidad Económica, una Estándar y una Premium.

## Ejercicio 1.2. Cálculo de dominios

Se escribe C1 (clientes con una renta activa) en cálculo de dominios. Las relaciones se escriben con todos sus atributos en el orden del esquema: `cliente(idCliente, nombre, apellidoPaterno, apellidoMaterno, correo, calle, numero, colonia, codigoPostal, alcaldiaMunicipio, estadoCliente)` y `renta(idRenta, idCliente, idEmpleado, idVehiculo, fechaHoraInicio, fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado)`.

```text
{ ⟨i, n, p⟩ | ∃ m, co, ca, nu, cl, cp, am, ec ( cliente(i, n, p, m, co, ca, nu, cl, cp, am, ec)
              ∧ ∃ ir, ie, iv, fi, fp, fr, ta, im ( renta(ir, i, ie, iv, fi, fp, fr, ta, im, 'Activa') ) ) }
```

**Comparación con la versión de tuplas:**

- En tuplas aparecen **2 variables** (`c` y `r`), cada una recorre una fila completa y se accede a sus atributos por nombre (`c.nombre`, `r.estado`). En dominios aparecen **3 variables libres** (`i`, `n`, `p`, las que se devuelven) y **14 ligadas** con `∃` (6 de cliente y 8 de renta), una por cada atributo que no interesa.
- En dominios la reunión entre cliente y renta se expresa repitiendo la misma variable `i` en las dos relaciones (`cliente(i, …)` y `renta(ir, i, …)`), mientras que en tuplas es una condición visible, `r.idCliente = c.idCliente`.
- En dominios la condición `estado = 'Activa'` se escribe como constante dentro del átomo de `renta`; en tuplas es una comparación aparte.
- En dominios hay que conocer la posición de cada atributo en la relación; en tuplas basta el nombre. Si se agrega una columna a `renta`, la expresión de dominios deja de ser válida y la de tuplas no cambia.

**Cuál resulta más clara:** la de tuplas. Es más corta, dice qué se compara con qué y no obliga a nombrar variables que no se usan. El cálculo de dominios solo gana cuando se trabaja con pocos atributos, porque no hace falta el acceso `variable.atributo`. RelaX no tiene pestaña para este cálculo, así que esta expresión se entrega escrita y razonada.

## Ejercicio 1.3. Una pregunta en tres lenguajes: la división

La consulta de división de las Prácticas 6, 7 y 8 es la de C5: ¿qué clientes han rentado todas las categorías de renta?

**Álgebra relacional**

```text
R1 = π idCliente, categoria (renta ⋈ vehiculoRenta)
R2 = π categoria (vehiculoRenta)
R3 = R1 ÷ R2
```

**Cálculo de tuplas**: la expresión de C5.

**SQL**

```sql
SELECT r.idcliente
FROM renta r
JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo
GROUP BY r.idcliente
HAVING COUNT(DISTINCT vr.categoria) = (SELECT COUNT(DISTINCT categoria) FROM vehiculorenta);
```

**Qué dice cada lenguaje.** El álgebra dice **cómo** obtener el resultado: una secuencia de operaciones (proyectar los pares cliente-categoría, proyectar las categorías, dividir) que se pueden seguir paso a paso, y cada resultado intermedio es una relación. El cálculo de tuplas dice **qué** se quiere, sin pasos: describe a los clientes de los que se puede afirmar que no hay una categoría que no hayan rentado, y no hace falta decir cómo buscarlas. SQL mezcla los dos: la forma con `NOT EXISTS` anidados es declarativa como el cálculo, mientras que la de `GROUP BY ... HAVING COUNT(DISTINCT ...)` describe un procedimiento (agrupar, contar y comparar con el total), y en ambos casos el gestor decide cómo ejecutarla.

**Comprobación.** `pruebas/06-calculo.sql` compara las tres versiones en la misma base y las diferencias son 0 en ambos sentidos (las dos últimas filas de la tabla de arriba): el cálculo de tuplas contra el SQL con agrupación, y el cálculo de tuplas contra la traducción literal del álgebra, `R1 ÷ R2`, escrita con `EXCEPT` como en `consultas/13-clientes-todas-las-categorias.sql`. Las tres devuelven el cliente 1.
