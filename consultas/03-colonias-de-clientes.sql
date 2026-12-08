-- Pregunta: ¿En qué colonias y códigos postales viven los clientes?
-- Algebra: R1 = π colonia, codigoPostal (cliente)
SELECT DISTINCT colonia, codigoPostal FROM cliente
ORDER BY colonia;

WITH idiomatica AS (SELECT DISTINCT colonia, codigoPostal FROM cliente),
     literal AS (SELECT DISTINCT colonia, codigoPostal FROM (SELECT * FROM cliente) c)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
