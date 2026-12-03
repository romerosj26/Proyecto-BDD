# Trabajo Individual — Prácticas 6, 7 y 8

* **Integrante:** Emmanuel Morales González (`EMMAUELG15`)
* **Unidad de aprendizaje:** Bases de Datos (ISC — ESCOM, IPN)
* **Dominio del proyecto propio:** Sistema de Gestión de Concesionaria de Automóviles (`ProyectoBDD`)

---

## Parte I. Tres consultas propias en Álgebra Relacional y SQL

### Consulta 1 (Reunión Externa Izquierda): Clientes registrados sin historial de rentas

* **Pregunta del dominio:** ¿Qué clientes registrados en el sistema de la concesionaria nunca han realizado una renta de vehículo?

* **Expresión en álgebra relacional:**

$$
R_1 \leftarrow \text{cliente} \ \text{⟕}_{\text{cliente.idcliente} = \text{renta.idcliente}} \ \text{renta}
$$

$$
\text{Resultado}_1 \leftarrow \pi_{\text{idcliente, nombre, apellidopaterno}} \left( \sigma_{\text{idrenta IS NULL}} (R_1) \right)
$$

* **Consulta SQL equivalente:**

```sql
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
LEFT JOIN renta r ON c.idcliente = r.idcliente
WHERE r.idrenta IS NULL
ORDER BY c.idcliente;
```

* **Evidencia en RelaX:**
  *(Colocar captura `evidencias/individual_consulta1_relax.png` con el árbol de operadores y la tabla de resultados obtenidos sobre `grupo.txt`)*

---

### Consulta 2 (División): Clientes que han rentado vehículos en todas las categorías disponibles

* **Pregunta del dominio:** ¿Qué clientes han rentado al menos un vehículo de **cada una** de las categorías (tipos de vehículo) que ofrece la concesionaria?

* **Expresión en álgebra relacional (por pasos):**

$$
\text{ClienteCategoria} \leftarrow \pi_{\text{idcliente, categoria}} \left( \text{renta} \bowtie_{\text{idvehiculo}} \text{vehiculo} \right)
$$

$$
\text{TodasCategorias} \leftarrow \pi_{\text{categoria}} (\text{vehiculo})
$$

$$
\text{IdsClientesTodos} \leftarrow \text{ClienteCategoria} \div \text{TodasCategorias}
$$

$$
\text{Resultado}_2 \leftarrow \pi_{\text{idcliente, nombre, apellidopaterno}} \left( \text{IdsClientesTodos} \bowtie_{\text{idcliente}} \text{cliente} \right)
$$

* **Consulta SQL equivalente (doble negación / diferencia de conjuntos):**

```sql
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE NOT EXISTS (
    SELECT DISTINCT v.categoria
    FROM vehiculo v
    EXCEPT
    SELECT DISTINCT v2.categoria
    FROM renta r
    JOIN vehiculo v2 ON r.idvehiculo = v2.idvehiculo
    WHERE r.idcliente = c.idcliente
);
```

* **Evidencia en RelaX:**
  *(Colocar captura `evidencias/individual_consulta2_relax.png` con el árbol de operadores y el resultado de la división en RelaX)*

---

### Consulta 3 (Reunión Natural y Agrupación): Desempeño de ventas por empleado

* **Pregunta del dominio:** ¿Cuántas ventas ha cerrado cada empleado activo de la concesionaria y cuál es el monto total acumulado por cada uno?

* **Expresión en álgebra relacional (por pasos):**

$$
\text{EmpleadosActivos} \leftarrow \sigma_{\text{activo} = \text{TRUE}} (\text{empleado})
$$

$$
\text{VentasEmpleado} \leftarrow \text{EmpleadosActivos} \bowtie_{\text{idempleado}} \text{venta}
$$

$$
\text{Resultado}_3 \leftarrow {}_{\text{idempleado, nombre, apellidopaterno}} \gamma_{\text{COUNT(idventa)} \rightarrow \text{total\_ventas}, \ \text{SUM(montototal)} \rightarrow \text{ingresos\_totales}} (\text{VentasEmpleado})
$$

* **Consulta SQL equivalente:**

```sql
SELECT e.idempleado, e.nombre, e.apellidopaterno,
       COUNT(v.idventa) AS total_ventas,
       SUM(v.montototal) AS ingresos_totales
FROM empleado e
JOIN venta v ON e.idempleado = v.idempleado
WHERE e.activo = TRUE
GROUP BY e.idempleado, e.nombre, e.apellidopaterno
ORDER BY ingresos_totales DESC;
```

* **Evidencia en RelaX:**
  *(Colocar captura `evidencias/individual_consulta3_relax.png` con el árbol de operadores y el resultado)*

---

## Parte II. Explicación de una descomposición de la Parte 1

### Descomposición analizada: Separación de teléfonos de contacto (`cliente` → `cliente` + `telefonocliente`)

En el diseño inicial de los datos de clientes de la concesionaria, almacenar uno o varios números telefónicos directamente dentro de la tabla `cliente` rompe la **Primera Forma Normal (1FN)** (si se guardan múltiples teléfonos separados por comas en una sola celda o mediante columnas repetidas como `telefono1`, `telefono2`) o provoca redundancia de datos personales (nombre, apellidos, correo, dirección) cada vez que un mismo cliente registra más de un número de contacto.

Para resolverlo sin perder información, aplicamos una **descomposición sin pérdida** proyectando dos relaciones:

1. `cliente(idcliente, nombre, apellidopaterno, apellidomaterno, ...)` donde `idcliente` es la clave primaria que determina funcionalmente todos los datos personales únicos del cliente.
2. `telefonocliente(idcliente, telefono)` donde la clave primaria compuesta `(idcliente, telefono)` permite asociar múltiples teléfonos a un mismo cliente mediante una clave foránea referenciada a `cliente(idcliente)`.

**¿Por qué esta descomposición es correcta?**

* **Reunión sin pérdida:** El atributo común entre ambas tablas es `idcliente`, el cual es clave primaria (superclave) en `cliente`. Al realizar la reunión natural ($\text{cliente} \bowtie \text{telefonocliente}$), se reconstruyen exactamente las tuplas originales sin generar tuplas espurias.
* **Preservación de dependencias y eliminación de anomalías:** La dependencia funcional $\text{idcliente} \rightarrow \{\text{nombre}, \text{apellidopaterno}, \dots\}$ se conserva intacta en `cliente` (ahora en **BCNF**), eliminando anomalías de actualización (si un cliente cambia su correo electrónico o dirección, solo se modifica una fila en `cliente` sin importar cuántos teléfonos tenga registrados) y anomalías de borrado.