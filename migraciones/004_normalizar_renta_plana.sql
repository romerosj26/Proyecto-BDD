BEGIN;

INSERT INTO empleado (numeroEmpleado, nombre, apellidoPaterno, telefono, correo)
SELECT DISTINCT p.numeroEmpleado, p.nombreEmpleado, p.apellidoPaternoEmpleado, p.telefonoEmpleado, p.correoEmpleado
FROM rentaPlana p
WHERE NOT EXISTS (SELECT 1 FROM empleado e WHERE e.numeroEmpleado = p.numeroEmpleado);

INSERT INTO cliente (nombre, apellidoPaterno, apellidoMaterno, correo, calle, numero, colonia, codigoPostal,
                     alcaldiaMunicipio, estadoCliente)
SELECT DISTINCT p.nombreCliente, p.apellidoPaternoCliente, p.apellidoMaternoCliente, p.correoCliente,
       p.calleCliente, p.numeroCliente, p.coloniaCliente, p.codigoPostalCliente,
       p.alcaldiaMunicipioCliente, p.estadoCliente
FROM rentaPlana p
WHERE NOT EXISTS (SELECT 1 FROM cliente c WHERE c.correo = p.correoCliente);

INSERT INTO vehiculo (VIN, marca, modelo, anio, color, kilometraje)
SELECT DISTINCT p.VIN, p.marca, p.modelo, p.anio, p.color, p.kilometraje
FROM rentaPlana p
WHERE NOT EXISTS (SELECT 1 FROM vehiculo v WHERE v.VIN = p.VIN);

INSERT INTO vehiculoRenta (idVehiculo, tarifaDiaria, categoria)
SELECT DISTINCT v.idVehiculo, p.tarifaDiaria, p.categoria
FROM rentaPlana p
JOIN vehiculo v ON v.VIN = p.VIN
WHERE NOT EXISTS (SELECT 1 FROM vehiculoRenta r WHERE r.idVehiculo = v.idVehiculo);

INSERT INTO renta (idCliente, idEmpleado, idVehiculo, fechaHoraInicio, fechaHoraDevPrevista,
                   fechaHoraDevReal, tarifaAplicada, importeTotal, estado)
SELECT c.idCliente, e.idEmpleado, v.idVehiculo, p.fechaHoraInicio, p.fechaHoraDevPrevista,
       p.fechaHoraDevReal, p.tarifaAplicada, p.importeTotal, p.estado
FROM rentaPlana p
JOIN cliente  c ON c.correo = p.correoCliente
JOIN empleado e ON e.numeroEmpleado = p.numeroEmpleado
JOIN vehiculo v ON v.VIN = p.VIN
ORDER BY p.fechaHoraInicio, p.VIN;

DO $$
DECLARE
    perdidas  INT;
    sobrantes INT;
BEGIN
    SELECT count(*) INTO perdidas FROM (
        SELECT VIN, fechaHoraInicio, fechaHoraDevPrevista, fechaHoraDevReal, tarifaAplicada, importeTotal, estado,
               correoCliente, nombreCliente, apellidoPaternoCliente, apellidoMaternoCliente, calleCliente,
               numeroCliente, coloniaCliente, codigoPostalCliente, numeroEmpleado, nombreEmpleado,
               apellidoPaternoEmpleado, telefonoEmpleado, correoEmpleado, marca, modelo, anio, color,
               kilometraje, categoria, tarifaDiaria
        FROM rentaPlana
        EXCEPT
        SELECT v.VIN, r.fechaHoraInicio, r.fechaHoraDevPrevista, r.fechaHoraDevReal, r.tarifaAplicada,
               r.importeTotal, r.estado, c.correo, c.nombre, c.apellidoPaterno, c.apellidoMaterno, c.calle,
               c.numero, c.colonia, c.codigoPostal, e.numeroEmpleado, e.nombre, e.apellidoPaterno,
               e.telefono, e.correo, v.marca, v.modelo, v.anio, v.color, v.kilometraje, vr.categoria,
               vr.tarifaDiaria
        FROM renta r
        JOIN cliente c ON c.idCliente = r.idCliente
        JOIN empleado e ON e.idEmpleado = r.idEmpleado
        JOIN vehiculo v ON v.idVehiculo = r.idVehiculo
        JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
    ) d;

    SELECT (SELECT count(*) FROM renta r JOIN vehiculo v USING (idVehiculo)
            JOIN rentaPlana p ON p.VIN = v.VIN AND p.fechaHoraInicio = r.fechaHoraInicio)
         - (SELECT count(*) FROM rentaPlana) INTO sobrantes;

    IF perdidas <> 0 OR sobrantes <> 0 THEN
        RAISE EXCEPTION 'La descomposición de rentaPlana no es sin pérdida: % filas perdidas, % de diferencia',
            perdidas, sobrantes;
    END IF;
END $$;

DROP TABLE rentaPlana;

COMMIT;
