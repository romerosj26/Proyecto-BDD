-- 1. Fugas criticas activas vs consumo bimestral (Issue #2)
SELECT u.alcaldia, u.colonia, r.folio_ciudadano, r.gravedad, r.volumen_estimado_m3,
       ROUND(AVG(f.consumo_total), 2) AS consumo_promedio_m3
FROM fact_reporte_fuga r
JOIN dim_ubicacion u ON r.id_ubicacion = u.id_ubicacion
LEFT JOIN fact_consumo_agua f ON f.id_ubicacion = u.id_ubicacion
GROUP BY u.alcaldia, u.colonia, r.folio_ciudadano, r.gravedad, r.volumen_estimado_m3;

-- 2. Consumo estratificado por tarifa y regimen (Issue #3)
SELECT tt.tipo_tarifa, tt.regimen_tenencia, tt.subsidio_porcentaje,
       COUNT(*) AS total_registros, ROUND(SUM(f.consumo_total), 2) AS volumen_total_m3
FROM fact_consumo_agua f
JOIN dim_tarifa_tenencia tt ON f.id_tarifa = tt.id_tarifa
GROUP BY tt.tipo_tarifa, tt.regimen_tenencia, tt.subsidio_porcentaje;

-- 3. Diagnostico de tandeo vs ahorro real (Issue #4)
SELECT u.alcaldia, u.colonia, fa.nombre_fuente, fa.estado_operativo,
       mt.dias_suministro_semana, mt.horas_promedio_dia,
       CASE WHEN mt.esquema_tandeo = TRUE AND mt.dias_suministro_semana <= 3
            THEN 'Bajo consumo por restriccion de tandeo'
            ELSE 'Suministro continuo / Ahorro real' END AS diagnostico_hidrico
FROM fact_monitoreo_tandeo mt
JOIN dim_ubicacion u ON mt.id_ubicacion = u.id_ubicacion
JOIN dim_fuente_abastecimiento fa ON mt.id_fuente = fa.id_fuente;
