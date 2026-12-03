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