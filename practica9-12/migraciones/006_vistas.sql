\set ON_ERROR_STOP on

CREATE OR REPLACE VIEW v_renta_detalle AS
SELECT r.idrenta,
       c.nombre || ' ' || c.apellidopaterno || COALESCE(' ' || c.apellidomaterno, '') AS cliente,
       e.numeroempleado,
       v.vin, v.marca, v.modelo, v.anio,
       vr.categoria,
       r.estado,
       r.fechahorainicio,
       r.fechahoradevprevista,
       r.fechahoradevreal,
       r.tarifaaplicada,
       r.importetotal
FROM renta r
JOIN cliente c ON c.idcliente = r.idcliente
JOIN empleado e ON e.idempleado = r.idempleado
JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo
JOIN vehiculo v ON v.idvehiculo = vr.idvehiculo;

CREATE OR REPLACE VIEW v_usuario_seguro AS
SELECT idusuario, idempleado, nombreusuario, rol, activo
FROM usuario;

CREATE OR REPLACE VIEW v_vehiculo_disponible AS
SELECT idvehiculo, vin, marca, modelo, anio, color, kilometraje, estadoinventario
FROM vehiculo
WHERE estadoinventario = 'Disponible'
WITH CHECK OPTION;

CREATE OR REPLACE VIEW v_inventario_venta AS
SELECT v.idvehiculo, v.vin, v.marca, v.modelo, v.anio, vv.precioventa, vv.condicion
FROM vehiculo v
JOIN vehiculoventa vv ON vv.idvehiculo = v.idvehiculo
WHERE v.estadoinventario = 'Disponible';

GRANT SELECT ON v_renta_detalle, v_usuario_seguro, v_vehiculo_disponible, v_inventario_venta TO rol_consulta;
GRANT SELECT ON v_vehiculo_disponible, v_inventario_venta TO rol_aplicacion;
