-- Pregunta: ¿Qué apellidos paternos aparecen entre los clientes y los empleados, sin repetir?
-- Filas: 23
SELECT apellidopaterno FROM cliente
UNION
SELECT apellidopaterno FROM empleado
ORDER BY apellidopaterno;
