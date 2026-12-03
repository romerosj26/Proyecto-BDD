# El almacén asignado frente a las formas normales

**Proyecto asignado:** *Territorial Information Retrieval from Heterogeneous Open Data through the Construction of a Data Warehouse for Water Management in Mexico City* (`EMMAUELMG15/Data_Warehouse_static`).

## 1. Análisis de las dimensiones del almacén (`warehouse/ddl/0_schema.sql`)

* **`dim_tiempo(id_tiempo, fecha, anio, mes, dia, bimestre)`**
  * **Forma normal actual:** **2FN** (Segunda Forma Normal).
  * **Dependencia transitiva que conserva:**
    $$\text{id\_tiempo} \rightarrow \text{fecha} \rightarrow \{\text{anio}, \text{mes}, \text{dia}, \text{bimestre}\}$$
    $$\text{mes} \rightarrow \text{bimestre}$$
    La clave subrogada `id_tiempo` determina a la clave candidata `fecha`, y esta a su vez determina funcionalmente los atributos derivados del calendario (`anio`, `mes`, `dia`, `bimestre`), además de que `mes` determina al `bimestre`.
  * **Qué gana el almacén al conservarla:** Permite agrupar y filtrar directamente por `anio` y `bimestre` en las consultas analíticas (como en las series temporales de consumo hídrico y correlación climática) sin ejecutar funciones de extracción de fecha (`EXTRACT`) en tiempo de ejecución ni cruzar con tablas catálogo de calendarios.

* **`dim_ubicacion(id_ubicacion, alcaldia, colonia)`**
  * **Forma normal actual:** **2FN** (Segunda Forma Normal).
  * **Dependencia transitiva que conserva:**
    $$\text{id\_ubicacion} \rightarrow \text{colonia} \rightarrow \text{alcaldia}$$
    *(Nota: dentro de una misma alcaldía el nombre de la colonia identifica la unidad territorial; en el contexto de la CDMX, la jerarquía geográfica completa —alcaldía y colonia— se almacena plana en una sola tabla).*
  * **Qué gana el almacén al conservarla:** Elimina la necesidad de realizar reuniones (`JOIN`) adicionales contra una tabla normalizada de alcaldías (`cat_alcaldias`) cada vez que el dashboard web o los scripts de agregación calculan el consumo por alcaldía y colonia, reduciendo latencia de lectura.

* **`dim_indice_des(id_indice_des, indice_des)`**
  * **Forma normal actual:** **BCNF** (Forma Normal de Boyce-Codd) / **3FN**.
  * **Dependencia que conserva:**
    $$\text{id\_indice\_des} \rightarrow \text{indice\_des}$$
    Al contar únicamente con la clave primaria subrogada y un único atributo descriptivo (`indice_des`), no existen atributos no primos que determinen a otros atributos no primos (no hay dependencias transitivas ni parciales).
  * **Qué gana el almacén al conservarla:** Desacopla el texto de la categoría de índice de desarrollo social de la tabla de hechos (`fact_consumo_agua`), ahorrando espacio en disco al almacenar únicamente un entero (`INT`) como clave foránea en millones de registros de hechos.

## 2. ¿Cuándo conviene desnormalizar y qué vigilar en nuestro proyecto propio?

Conviene desnormalizar cuando el sistema responde a una carga analítica (**OLAP**) de solo lectura o actualización por lotes periódicos (ETL), donde predomina el procesamiento de grandes volúmenes históricos mediante agregaciones y filtros multidimensionales y se busca minimizar el costo de reuniones (`JOIN`) entre múltiples niveles jerárquicos. Si aplicáramos desnormalización en nuestro proyecto propio (sistema transaccional **OLTP**), tendríamos que vigilar estrictamente las **anomalías de actualización, inserción y borrado**, así como el riesgo de generar **tuplas espurias** o inconsistencias de integridad: cualquier cambio en un atributo redundante obligaría a modificar múltiples filas de manera atómica dentro de una misma transacción o mediante disparadores (`TRIGGER`) para evitar que dos registros muestren valores contradictorios para una misma entidad.
