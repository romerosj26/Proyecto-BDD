-- Pregunta: ¿Cuántos clientes hay, cuántos tienen apellido materno y en cuántas colonias distintas viven?
-- Filas: 1
SELECT COUNT(*) AS clientes,
       COUNT(apellidomaterno) AS con_apellido_materno,
       COUNT(DISTINCT colonia) AS colonias
FROM cliente;
