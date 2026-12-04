\set ON_ERROR_STOP on
\echo '--- Pruebas de vistas (ejercicio 2.2) ---'

DO $$
BEGIN
    IF (SELECT COUNT(*) FROM v_renta_detalle) <> (SELECT COUNT(*) FROM renta) THEN
        RAISE EXCEPTION 'v_renta_detalle perdio renglones respecto de renta';
    END IF;
END $$;
\echo 'OK  v_renta_detalle (5 tablas) devuelve una fila por renta'

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_name = 'v_usuario_seguro' AND column_name = 'password_hash') THEN
        RAISE EXCEPTION 'v_usuario_seguro expone password_hash';
    END IF;
    SET LOCAL ROLE usr_consulta;
    PERFORM COUNT(*) FROM v_usuario_seguro;
    BEGIN
        PERFORM COUNT(*) FROM usuario;
        RESET ROLE;
        RAISE EXCEPTION 'usr_consulta pudo leer la tabla usuario';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;
    RESET ROLE;
END $$;
\echo 'OK  usr_consulta lee v_usuario_seguro y no puede leer usuario (permission denied)'

DO $$
BEGIN
    IF (SELECT is_updatable FROM information_schema.views WHERE table_name = 'v_vehiculo_disponible') <> 'YES' THEN
        RAISE EXCEPTION 'v_vehiculo_disponible deberia ser actualizable';
    END IF;
    UPDATE v_vehiculo_disponible SET color = 'Prueba' WHERE idvehiculo = 1;
    IF (SELECT color FROM vehiculo WHERE idvehiculo = 1) <> 'Prueba' THEN
        RAISE EXCEPTION 'el UPDATE a traves de la vista no llego a vehiculo';
    END IF;
    BEGIN
        UPDATE v_vehiculo_disponible SET estadoinventario = 'Vendido' WHERE idvehiculo = 1;
        RAISE EXCEPTION 'WITH CHECK OPTION no bloqueo la salida de la vista';
    EXCEPTION WHEN with_check_option_violation THEN
        NULL;
    END;
    RAISE EXCEPTION 'REVERSA' USING ERRCODE = 'P0002';
EXCEPTION WHEN no_data_found THEN
    NULL;
END $$;
\echo 'OK  v_vehiculo_disponible es actualizable; WITH CHECK OPTION impide sacar la fila de la vista'

DO $$
BEGIN
    IF (SELECT is_updatable FROM information_schema.views WHERE table_name = 'v_inventario_venta') <> 'NO' THEN
        RAISE EXCEPTION 'v_inventario_venta (reunion de dos tablas) no deberia ser actualizable';
    END IF;
    BEGIN
        UPDATE v_inventario_venta SET precioventa = 1 WHERE idvehiculo = 1;
        RAISE EXCEPTION 'el gestor acepto actualizar una vista con reunion';
    EXCEPTION WHEN object_not_in_prerequisite_state THEN
        NULL;
    END;
END $$;
\echo 'OK  v_inventario_venta (reunion) no es actualizable: el gestor rechaza el UPDATE'
