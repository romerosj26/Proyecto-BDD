# Bitácora Técnica de Levantamiento y Verificación — Proyecto Asignado

**Proyecto:** Almacén de Datos de Consumo de Agua en la Ciudad de México (SACMEX)  
**Repositorio original:** https://github.com/gabrielhuav/Data_Warehouse_static  
**Repositorio Fork del equipo:** https://github.com/EMMAUELMG15/Data_Warehouse_static  
**Confirmación (Commit ID) verificada:** `b221008f51a2d48074d2847a9ff754e60ea9b4a4`  
**Versión estática publicada (GitHub Pages):** https://emmauelmg15.github.io/Data_Warehouse_static/  
**Responsable del montaje:** Morales González Emmanuel (`@EMMAUELMG15`)

---

## 1. Requisitos del Entorno

Para replicar y ejecutar el sistema completo (interfaz web y almacén de datos dimensional) en un entorno local se requieren los siguientes componentes:

* **Sistema Operativo:** Windows 10/11 (con WSL2 habilitado) o distribución Linux (Ubuntu 22.04+).
* **Control de versiones:** Git `2.40+`.
* **Contenedores:** Docker Desktop `4.25+` con Docker Compose v2.
* **Cliente SQL:** `psql` (incluido dentro del contenedor de PostgreSQL) o cliente gráfico (pgAdmin 4 / DBeaver).
* **Puertos locales disponibles:**
  * `8080/tcp` para el servidor web de visualización (`nginx:alpine` / contenedor `web-agua`).
  * `5433/tcp` mapeado al puerto interno `5432/tcp` del motor PostgreSQL 16 (contenedor `data_warehouse_cdmx`), evitando colisiones con el puerto `5432` utilizado por el proyecto propio.

---

## 2. Pasos Exactos de Instalación y Puesta en Marcha

### Paso 1. Bifurcación (Fork) y clonación del repositorio
Se generó un *fork* independiente del repositorio oficial en la cuenta `@EMMAUELMG15` y se clonó localmente:

```bash
git clone https://github.com/EMMAUELMG15/Data_Warehouse_static.git
cd Data_Warehouse_static
git log -n 1 --oneline
```
*Salida esperada:* `b221008 Merge pull request ...` (confirmando el estado exacto del código desplegado).

### Paso 2. Despliegue de los contenedores (PostgreSQL + Interfaz Web)
Desde la raíz del proyecto clonado, se levantaron los servicios en segundo plano utilizando Docker:

```bash
docker compose up -d
docker ps
```
*Verificación:* Ambos contenedores (`data_warehouse_cdmx` en `0.0.0.0:5433->5432/tcp` y `web-agua` en `0.0.0.0:8080->80/tcp`) aparecen en estado `Up`.

### Paso 3. Carga e inspección de la base de datos dimensional
Se verificó la creación de la base de datos `data_warehouse` y la integridad de las tablas del esquema en estrella (`fact_consumo_agua`, `dim_ubicacion`, `dim_tiempo` y dimensiones meteorológicas):

```bash
docker exec -it data_warehouse_cdmx psql -U postgres -d data_warehouse -c "\dt"
```

### Paso 4. Verificación de la interfaz web local y versión estática
1. **Entorno local:** Se accedió desde el navegador a `http://localhost:8080`, comprobando la carga de mapas coropléticos, filtros por alcaldía/bimestre y gráficas de consumo hídrico.
2. **Publicación estática:** Se habilitó GitHub Pages en la rama `main` (`/root`) del fork `EMMAUELMG15/Data_Warehouse_static`, quedando accesible en `https://emmauelmg15.github.io/Data_Warehouse_static/`.

---

## 3. Incidencias Encontradas y Resolución

Durante la puesta en marcha y ejecución de pruebas surgieron los siguientes problemas técnicos, los cuales fueron resueltos de la siguiente manera:

| # | Incidencia / Mensaje de Error | Causa Raíz | Solución Aplicada |
|---|---|---|---|
| 1 | `Bind for 0.0.0.0:5432 failed: port is already allocated` | El puerto estándar `5432` ya estaba ocupado por el contenedor `pg-proyectoBDD` (proyecto propio de la concesionaria). | Se remapeó el puerto externo del almacén del agua al **`5433:5432`** en la configuración del contenedor, permitiendo ejecutar ambos proyectos simultáneamente sin conflicto. |
| 2 | `psql: error: FATAL: database "data_warehouse_cdmx" does not exist` | El contenedor se llama `data_warehouse_cdmx`, pero internamente la base de datos inicializada por el script ETL tiene el nombre **`data_warehouse`**. | Se inspeccionó el catálogo con `\l` dentro de `psql` y se ajustó la cadena de conexión apuntando a `-d data_warehouse`. |
| 3 | `psql: El término 'psql' no se reconoce como nombre de un cmdlet` (en PowerShell) | Los binarios clientes de PostgreSQL no estaban agregados a la variable `PATH` de Windows. | Se ejecutaron las consultas e importación de scripts directamente contra el binario dentro del contenedor mediante `docker exec -i data_warehouse_cdmx psql -U postgres -d data_warehouse`. |
| 4 | Error `404 File not found` inicial al abrir GitHub Pages | GitHub Actions aún se encontraba ejecutando el flujo `pages build and deployment` tras activar la rama `main`. | Se esperó a que concluyera el despliegue automático (~2 minutos) y se verificó el estado activo de la URL pública. |

---

## 4. Verificación Funcional mediante Consultas SQL

Para comprobar que el almacén de datos contiene los **70,886 registros** completos y responde correctamente a consultas analíticas (OLAP), se ejecutaron las siguientes sentencias directamente sobre `data_warehouse`:

### 4.1 Conteo total de hechos cargados
```sql
SELECT COUNT(*) AS total_registros_fact
FROM fact_consumo_agua;
```
**Resultado obtenido:** `70886` filas registradas.

### 4.2 Consulta de agregación por alcaldía (Consumo acumulado y promedio)
```sql
SELECT u.alcaldia,
       COUNT(f.id_fact) AS registros,
       ROUND(SUM(f.consumo_total), 2) AS acumulado_m3,
       ROUND(AVG(f.consumo_total), 2) AS promedio_bimestral_m3
FROM fact_consumo_agua f
JOIN dim_ubicacion u ON f.id_ubicacion = u.id_ubicacion
GROUP BY u.alcaldia
ORDER BY acumulado_m3 DESC
LIMIT 5;
```
**Comprobación:** Los resultados devueltos en consola coinciden con los totales desplegados en las gráficas interactivas de la aplicación web en `localhost:8080`.

---

## 5. Evidencias Gráficas Registradas

* **Arranque de contenedores en Docker:** `evidencias/proyecto-asignado/arranque_docker.png`
* **Interfaz web local en ejecución (`localhost:8080`):** `evidencias/proyecto-asignado/app_local.png`
* **Consulta SQL directa en PostgreSQL (`data_warehouse`):** `evidencias/proyecto-asignado/consulta_db.png`