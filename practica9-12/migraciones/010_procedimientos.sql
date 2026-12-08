\set ON_ERROR_STOP on

CREATE OR REPLACE PROCEDURE sp_registrar_venta(
    p_correo_cliente TEXT,
    p_numeroempleado TEXT,
    p_vins TEXT[],
    p_descuento_pct NUMERIC DEFAULT 0,
    INOUT p_idventa INT DEFAULT NULL
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_idcliente INT;
    v_idempleado INT;
    v_vin TEXT;
    v_idvehiculo INT;
    v_estado VARCHAR;
    v_precio NUMERIC;
    v_linea SMALLINT := 0;
BEGIN
    IF p_vins IS NULL OR COALESCE(array_length(p_vins, 1), 0) = 0 THEN
        RAISE EXCEPTION 'La venta debe incluir al menos un vehiculo.';
    END IF;
    IF (SELECT COUNT(DISTINCT x) FROM unnest(p_vins) x) <> array_length(p_vins, 1) THEN
        RAISE EXCEPTION 'La lista de VIN contiene vehiculos repetidos.';
    END IF;
    IF p_descuento_pct IS NULL OR p_descuento_pct < 0 OR p_descuento_pct > 15 THEN
        RAISE EXCEPTION 'El descuento debe estar entre 0 y 15 por ciento (recibido: %).', p_descuento_pct;
    END IF;

    SELECT idcliente INTO v_idcliente FROM cliente WHERE correo = p_correo_cliente;
    IF v_idcliente IS NULL THEN
        RAISE EXCEPTION 'No existe un cliente con el correo %.', p_correo_cliente;
    END IF;
    SELECT idempleado INTO v_idempleado FROM empleado WHERE numeroempleado = p_numeroempleado;
    IF v_idempleado IS NULL THEN
        RAISE EXCEPTION 'No existe el empleado %.', p_numeroempleado;
    END IF;

    INSERT INTO venta (idcliente, idempleado, fecha, importetotal)
    VALUES (v_idcliente, v_idempleado, CURRENT_DATE, 0)
    RETURNING idventa INTO p_idventa;

    FOREACH v_vin IN ARRAY p_vins LOOP
        SELECT v.idvehiculo, v.estadoinventario, vv.precioventa
        INTO v_idvehiculo, v_estado, v_precio
        FROM vehiculo v
        JOIN vehiculoventa vv ON vv.idvehiculo = v.idvehiculo
        WHERE v.vin = v_vin;
        IF v_idvehiculo IS NULL THEN
            RAISE EXCEPTION 'El VIN % no corresponde a un vehiculo en venta.', v_vin;
        END IF;
        IF v_estado <> 'Disponible' THEN
            RAISE EXCEPTION 'El vehiculo con VIN % no esta disponible (estado: %).', v_vin, v_estado;
        END IF;
        v_linea := v_linea + 1;
        INSERT INTO detalleventa (idventa, numlinea, idvehiculo, precioaplicado)
        VALUES (p_idventa, v_linea, v_idvehiculo, ROUND(v_precio * (1 - p_descuento_pct / 100), 2));
    END LOOP;
END $$;

CREATE OR REPLACE PROCEDURE sp_registrar_devolucion(
    p_idrenta INT,
    p_kilometraje INT,
    p_nivelcombustible INT,
    p_observaciones TEXT DEFAULT NULL,
    p_fechahora TIMESTAMP DEFAULT now(),
    INOUT p_importe NUMERIC DEFAULT NULL
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_renta renta%ROWTYPE;
    v_km_entrega INT;
    v_dias INT;
BEGIN
    SELECT * INTO v_renta FROM renta WHERE idrenta = p_idrenta FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'La renta % no existe.', p_idrenta;
    END IF;
    IF v_renta.estado <> 'Activa' THEN
        RAISE EXCEPTION 'La renta % no se puede devolver: su estado es "%" y debe ser "Activa".', p_idrenta, v_renta.estado;
    END IF;
    IF p_nivelcombustible IS NULL OR p_nivelcombustible NOT BETWEEN 0 AND 100 THEN
        RAISE EXCEPTION 'El nivel de combustible debe estar entre 0 y 100 (recibido: %).', p_nivelcombustible;
    END IF;
    IF p_fechahora < v_renta.fechahorainicio THEN
        RAISE EXCEPTION 'La devolucion (%) es anterior al inicio de la renta (%).', p_fechahora, v_renta.fechahorainicio;
    END IF;
    SELECT kilometraje INTO v_km_entrega FROM inspeccionrenta WHERE idrenta = p_idrenta AND tipo = 'Entrega';
    IF v_km_entrega IS NULL THEN
        RAISE EXCEPTION 'La renta % no tiene inspeccion de entrega.', p_idrenta;
    END IF;
    IF p_kilometraje IS NULL OR p_kilometraje < v_km_entrega THEN
        RAISE EXCEPTION 'El kilometraje de devolucion (%) no puede ser menor al de entrega (%).', p_kilometraje, v_km_entrega;
    END IF;

    v_dias := GREATEST(1, CEIL(EXTRACT(EPOCH FROM (p_fechahora - v_renta.fechahorainicio)) / 86400.0)::INT);
    p_importe := v_renta.tarifaaplicada * v_dias;

    INSERT INTO inspeccionrenta (idrenta, tipo, fechahora, kilometraje, nivelcombustible, observaciones)
    VALUES (p_idrenta, 'Devolución', p_fechahora, p_kilometraje, p_nivelcombustible, p_observaciones);

    UPDATE renta
    SET estado = 'Finalizada', fechahoradevreal = p_fechahora, importetotal = p_importe
    WHERE idrenta = p_idrenta;

    UPDATE vehiculo SET kilometraje = p_kilometraje
    WHERE idvehiculo = v_renta.idvehiculo AND kilometraje < p_kilometraje;
END $$;

CREATE OR REPLACE PROCEDURE sp_archivar_rentas(
    p_corte TIMESTAMP,
    INOUT p_rentas INT DEFAULT 0
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO renta_archivo (idrenta, idcliente, idempleado, idvehiculo, fechahorainicio, fechahoradevprevista,
                               fechahoradevreal, tarifaaplicada, importetotal, estado)
    SELECT idrenta, idcliente, idempleado, idvehiculo, fechahorainicio, fechahoradevprevista,
           fechahoradevreal, tarifaaplicada, importetotal, estado
    FROM renta
    WHERE estado IN ('Finalizada', 'Cancelada') AND fechahorainicio < p_corte;
    GET DIAGNOSTICS p_rentas = ROW_COUNT;

    INSERT INTO inspeccionrenta_archivo (idinspeccion, idrenta, tipo, fechahora, kilometraje, nivelcombustible, observaciones)
    SELECT i.idinspeccion, i.idrenta, i.tipo, i.fechahora, i.kilometraje, i.nivelcombustible, i.observaciones
    FROM inspeccionrenta i
    WHERE i.idrenta IN (SELECT idrenta FROM renta_archivo);

    UPDATE vehiculo v
    SET kilometraje = u.km
    FROM (SELECT r.idvehiculo, MAX(i.kilometraje) AS km
          FROM renta_archivo r
          JOIN inspeccionrenta_archivo i ON i.idrenta = r.idrenta
          GROUP BY r.idvehiculo) u
    WHERE v.idvehiculo = u.idvehiculo AND v.kilometraje < u.km;

    DELETE FROM inspeccionrenta WHERE idrenta IN (SELECT idrenta FROM renta_archivo);
    DELETE FROM renta WHERE idrenta IN (SELECT idrenta FROM renta_archivo);
END $$;
