\set ON_ERROR_STOP on
\set maximo_ventas 8
\set maximo_rentas 12

CREATE FUNCTION pg_temp.s(t text) RETURNS text LANGUAGE sql IMMUTABLE AS
$$ SELECT CASE WHEN t IS NULL THEN 'null' ELSE '''' || replace(t, '''', ' ') || '''' END $$;
CREATE FUNCTION pg_temp.n(v numeric) RETURNS text LANGUAGE sql IMMUTABLE AS
$$ SELECT CASE WHEN v IS NULL THEN 'null' ELSE v::text END $$;

CREATE TEMP TABLE m_venta AS
SELECT idVenta FROM venta
WHERE (SELECT count(*) FROM venta) <= 30 OR idVenta IN (SELECT idVenta FROM venta ORDER BY idVenta LIMIT :maximo_ventas);

CREATE TEMP TABLE m_detalle AS
SELECT d.idVenta, d.numLinea FROM detalleVenta d JOIN m_venta USING (idVenta);

CREATE TEMP TABLE m_renta AS
SELECT idRenta FROM renta
WHERE (SELECT count(*) FROM renta) <= 30 OR idRenta IN (SELECT idRenta FROM renta ORDER BY idRenta LIMIT :maximo_rentas);

CREATE TEMP TABLE m_inspeccion AS
SELECT i.idInspeccion FROM inspeccionRenta i JOIN m_renta USING (idRenta) ORDER BY i.idInspeccion LIMIT 30;

CREATE TEMP TABLE m_cliente AS
SELECT idCliente FROM cliente
WHERE (SELECT count(*) FROM cliente) <= 30
   OR idCliente IN (SELECT idCliente FROM venta JOIN m_venta USING (idVenta))
   OR idCliente IN (SELECT idCliente FROM renta JOIN m_renta USING (idRenta))
   OR idCliente IN (SELECT idCliente FROM cliente ORDER BY idCliente LIMIT 10);

CREATE TEMP TABLE m_empleado AS
SELECT idEmpleado FROM empleado
WHERE (SELECT count(*) FROM empleado) <= 30
   OR idEmpleado IN (SELECT idEmpleado FROM venta JOIN m_venta USING (idVenta))
   OR idEmpleado IN (SELECT idEmpleado FROM renta JOIN m_renta USING (idRenta))
   OR idEmpleado IN (SELECT idEmpleado FROM empleado ORDER BY idEmpleado LIMIT 10);

CREATE TEMP TABLE m_vv AS
SELECT idVehiculo FROM vehiculoVenta
WHERE (SELECT count(*) FROM vehiculoVenta) <= 30
   OR idVehiculo IN (SELECT idVehiculo FROM detalleVenta JOIN m_venta USING (idVenta))
   OR idVehiculo IN (SELECT idVehiculo FROM vehiculoVenta ORDER BY idVehiculo LIMIT 10);

CREATE TEMP TABLE m_vr AS
SELECT idVehiculo FROM vehiculoRenta
WHERE (SELECT count(*) FROM vehiculoRenta) <= 30
   OR idVehiculo IN (SELECT idVehiculo FROM renta JOIN m_renta USING (idRenta))
   OR idVehiculo IN (SELECT idVehiculo FROM vehiculoRenta ORDER BY idVehiculo LIMIT 10);

CREATE TEMP TABLE m_vehiculo AS
SELECT idVehiculo FROM vehiculo
WHERE (SELECT count(*) FROM vehiculo) <= 30
   OR idVehiculo IN (SELECT idVehiculo FROM m_vv)
   OR idVehiculo IN (SELECT idVehiculo FROM m_vr);

SELECT 'group: Concesionaria' || E'\n';

SELECT 'cliente = {' || E'\n    idCliente:number, nombre:string, apellidoPaterno:string, apellidoMaterno:string, correo:string, calle:string, numero:string, colonia:string, codigoPostal:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(c.idCliente), pg_temp.s(nombre), pg_temp.s(apellidoPaterno), pg_temp.s(apellidoMaterno),
       pg_temp.s(correo), pg_temp.s(calle), pg_temp.s(numero), pg_temp.s(colonia), pg_temp.s(codigoPostal))
FROM cliente c JOIN m_cliente m USING (idCliente) ORDER BY c.idCliente;
SELECT '}' || E'\n';

SELECT 'empleado = {' || E'\n    idEmpleado:number, numeroEmpleado:string, nombre:string, apellidoPaterno:string, apellidoMaterno:string, telefono:string, correo:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(e.idEmpleado), pg_temp.s(numeroEmpleado), pg_temp.s(nombre), pg_temp.s(apellidoPaterno),
       pg_temp.s(apellidoMaterno), pg_temp.s(telefono), pg_temp.s(correo))
FROM empleado e JOIN m_empleado m USING (idEmpleado) ORDER BY e.idEmpleado;
SELECT '}' || E'\n';

SELECT 'vehiculo = {' || E'\n    idVehiculo:number, VIN:string, marca:string, modelo:string, anio:number, color:string, kilometraje:number, estadoInventario:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(v.idVehiculo), pg_temp.s(VIN), pg_temp.s(marca), pg_temp.s(modelo), pg_temp.n(anio),
       pg_temp.s(color), pg_temp.n(kilometraje), pg_temp.s(estadoInventario))
FROM vehiculo v JOIN m_vehiculo m USING (idVehiculo) ORDER BY v.idVehiculo;
SELECT '}' || E'\n';

SELECT 'telefonoCliente = {' || E'\n    idCliente:number, telefono:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(t.idCliente), pg_temp.s(telefono))
FROM telefonoCliente t JOIN m_cliente m USING (idCliente) ORDER BY t.idCliente, t.telefono LIMIT 30;
SELECT '}' || E'\n';

SELECT 'vehiculoVenta = {' || E'\n    idVehiculo:number, precioVenta:number, condicion:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(x.idVehiculo), pg_temp.n(precioVenta), pg_temp.s(condicion))
FROM vehiculoVenta x JOIN m_vv m USING (idVehiculo) ORDER BY x.idVehiculo;
SELECT '}' || E'\n';

SELECT 'vehiculoRenta = {' || E'\n    idVehiculo:number, tarifaDiaria:number, categoria:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(x.idVehiculo), pg_temp.n(tarifaDiaria), pg_temp.s(categoria))
FROM vehiculoRenta x JOIN m_vr m USING (idVehiculo) ORDER BY x.idVehiculo;
SELECT '}' || E'\n';

SELECT 'venta = {' || E'\n    idVenta:number, idCliente:number, idEmpleado:number, fecha:string, importeTotal:number';
SELECT '    ' || concat_ws(', ', pg_temp.n(x.idVenta), pg_temp.n(idCliente), pg_temp.n(idEmpleado), pg_temp.s(to_char(fecha, 'YYYY-MM-DD')),
       pg_temp.n(importeTotal))
FROM venta x JOIN m_venta m USING (idVenta) ORDER BY x.idVenta;
SELECT '}' || E'\n';

SELECT 'detalleVenta = {' || E'\n    idVenta:number, numLinea:number, idVehiculo:number, precioAplicado:number';
SELECT '    ' || concat_ws(', ', pg_temp.n(x.idVenta), pg_temp.n(x.numLinea), pg_temp.n(idVehiculo), pg_temp.n(precioAplicado))
FROM detalleVenta x JOIN m_detalle m USING (idVenta, numLinea) ORDER BY x.idVenta, x.numLinea;
SELECT '}' || E'\n';

SELECT 'renta = {' || E'\n    idRenta:number, idCliente:number, idEmpleado:number, idVehiculo:number, fechaHoraInicio:string, fechaHoraDevPrevista:string, fechaHoraDevReal:string, tarifaAplicada:number, importeTotal:number, estado:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(x.idRenta), pg_temp.n(idCliente), pg_temp.n(idEmpleado), pg_temp.n(idVehiculo),
       pg_temp.s(to_char(fechaHoraInicio, 'YYYY-MM-DD HH24:MI')), pg_temp.s(to_char(fechaHoraDevPrevista, 'YYYY-MM-DD HH24:MI')),
       pg_temp.s(to_char(fechaHoraDevReal, 'YYYY-MM-DD HH24:MI')), pg_temp.n(tarifaAplicada), pg_temp.n(importeTotal), pg_temp.s(estado))
FROM renta x JOIN m_renta m USING (idRenta) ORDER BY x.idRenta;
SELECT '}' || E'\n';

SELECT 'inspeccionRenta = {' || E'\n    idInspeccion:number, idRenta:number, tipo:string, fechaHora:string, kilometraje:number, nivelCombustible:number, observaciones:string';
SELECT '    ' || concat_ws(', ', pg_temp.n(x.idInspeccion), pg_temp.n(idRenta), pg_temp.s(tipo),
       pg_temp.s(to_char(fechaHora, 'YYYY-MM-DD HH24:MI')), pg_temp.n(kilometraje), pg_temp.n(nivelCombustible), pg_temp.s(observaciones))
FROM inspeccionRenta x JOIN m_inspeccion m USING (idInspeccion) ORDER BY x.idInspeccion;
SELECT '}';
