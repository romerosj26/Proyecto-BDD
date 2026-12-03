-- Pregunta: Para los clientes de la colonia Roma Norte, ¿qué combinaciones cliente–categoría de renta se les podrían ofrecer?
-- Algebra: R1 = π idCliente, nombre, apellidoPaterno (σ colonia = 'Roma Norte' (cliente))
-- Algebra: R2 = π categoria (vehiculoRenta)
-- Algebra: R3 = R1 × R2
SELECT c.idCliente, c.nombre, c.apellidoPaterno, k.categoria
FROM (SELECT DISTINCT idCliente, nombre, apellidoPaterno FROM cliente WHERE colonia = 'Roma Norte') c
CROSS JOIN (SELECT DISTINCT categoria FROM vehiculoRenta) k
ORDER BY idCliente, categoria;

WITH idiomatica AS (SELECT c.idCliente, c.nombre, c.apellidoPaterno, k.categoria
FROM (SELECT DISTINCT idCliente, nombre, apellidoPaterno FROM cliente WHERE colonia = 'Roma Norte') c
CROSS JOIN (SELECT DISTINCT categoria FROM vehiculoRenta) k),
     literal AS (WITH r1 AS (SELECT DISTINCT idCliente, nombre, apellidoPaterno FROM cliente WHERE colonia = 'Roma Norte'),
     r2 AS (SELECT DISTINCT categoria FROM vehiculoRenta)
SELECT r1.idCliente, r1.nombre, r1.apellidoPaterno, r2.categoria FROM r1, r2)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
