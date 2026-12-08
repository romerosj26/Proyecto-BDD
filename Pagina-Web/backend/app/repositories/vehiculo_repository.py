
# from psycopg.rows import dict_row

# from app.database.connection import obtener_conexion


# def obtener_todos():

#     consulta = """
#     SELECT
#         v.idvehiculo AS id_vehiculo,
#         BTRIM(v.vin) AS vin,
#         v.marca,
#         v.modelo,
#         v.anio,
#         v.color,
#         v.kilometraje,
#         v.tipo,
#         v.version,
#         v.placas,
#         v.estadoinventario AS estado_inventario,

#         vv.precioventa AS precio_venta,
#         vv.condicion,

#         vr.tarifadiaria AS tarifa_diaria,
#         vr.categoria AS categoria_renta,

#         (vr.idvehiculo IS NOT NULL) AS habilitado_renta

#         FROM vehiculo v

#         LEFT JOIN vehiculoventa vv
#             ON v.idvehiculo = vv.idvehiculo

#         LEFT JOIN vehiculorenta vr
#             ON v.idvehiculo = vr.idvehiculo

#         ORDER BY v.idvehiculo;
#     """

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             cursor.execute(consulta)

#             vehiculos = cursor.fetchall()

#             return vehiculos

# def crear_vehiculo(datos):
#     consulta_vehiculo = """
#         INSERT INTO vehiculo (
#             vin,
#             marca,
#             modelo,
#             anio,
#             color,
#             kilometraje,
#             tipo,
#             version,
#             placas,
#             estadoinventario
#         )
#         VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#         RETURNING idvehiculo;
#     """

#     consulta_venta = """
#         INSERT INTO vehiculoventa (
#             idvehiculo,
#             precioventa,
#             condicion
#         )
#         VALUES (%s, %s, %s);
#     """

#     # La conexión confirma ambas inserciones si todo sale bien.
#     # Si ocurre una excepción, PostgreSQL revierte la transacción.
#     with obtener_conexion() as conexion:
#         with conexion.cursor(row_factory=dict_row) as cursor:

#             cursor.execute(
#                 consulta_vehiculo,
#                 (
#                     datos.vin,
#                     datos.marca,
#                     datos.modelo,
#                     datos.anio,
#                     datos.color,
#                     datos.kilometraje,
#                     datos.tipo,
#                     datos.version,
#                     datos.placas,
#                     "Fuera de servicio"
#                     if datos.estado == "Mantenimiento"
#                     else "Disponible"
#                 )
#             )

#             resultado = cursor.fetchone()
#             id_vehiculo = resultado["idvehiculo"]

#             cursor.execute(
#                 consulta_venta,
#                 (
#                     id_vehiculo,
#                     datos.precio_venta,
#                     datos.condicion
#                 )
#             )

#             return {
#                 "id_vehiculo": id_vehiculo,
#                 "vin": datos.vin,
#                 "marca": datos.marca,
#                 "modelo": datos.modelo,
#                 "anio": datos.anio,
#                 "color": datos.color,
#                 "kilometraje": datos.kilometraje,
#                 "tipo": datos.tipo,
#                 "version": datos.version,
#                 "placas": datos.placas,
#                 "estado_inventario": (
#                     "Fuera de servicio"
#                     if datos.estado == "Mantenimiento"
#                     else "Disponible"
#                 ),
#                 "precio_venta": datos.precio_venta,
#                 "condicion": datos.condicion,
#                 "tarifa_diaria": None,
#                 "categoria_renta": None,
#                 "habilitado_renta": False
#             }
        
# def actualizar_vehiculo(id_vehiculo, datos):
#     campos = datos.model_dump(exclude_unset=True)

#     equivalencias = {
#         "vin": "vin",
#         "marca": "marca",
#         "modelo": "modelo",
#         "anio": "anio",
#         "color": "color",
#         "kilometraje": "kilometraje",
#         "tipo": "tipo",
#         "version": "version",
#         "placas": "placas",
#         "precio_venta": "precioventa",
#         "condicion": "condicion",
#         "estado": "estadoinventario"
#     }

#     with obtener_conexion() as conexion:
#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # Bloqueamos el vehículo durante esta operación.
#             cursor.execute("""
#                 SELECT idvehiculo, estadoinventario
#                 FROM vehiculo
#                 WHERE idvehiculo = %s
#                 FOR UPDATE;
#             """, (id_vehiculo,))

#             vehiculo = cursor.fetchone()

#             if vehiculo is None:
#                 return None

#             if vehiculo["estadoinventario"] == "Vendido":
#                 raise ValueError(
#                     "No se puede editar un vehículo que ya fue vendido."
#                 )

#             # Comprobamos que el vehículo no tenga una renta vigente.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM renta
#                     WHERE idvehiculo = %s
#                     AND estado IN ('Reservada', 'Activa')
#                 );
#             """, (id_vehiculo,))

#             tiene_renta_vigente = cursor.fetchone()["exists"]

#             if tiene_renta_vigente:
#                 raise ValueError(
#                     "No se puede editar un vehículo que tiene una  renta reservada o activa."
#                 )

#             # Actualizamos los campos generales.
#             campos_vehiculo = {
#                 clave: valor
#                 for clave, valor in campos.items()
#                 if clave in (
#                     "vin",
#                     "marca",
#                     "modelo",
#                     "anio",
#                     "color",
#                     "kilometraje",
#                     "tipo",
#                     "version",
#                     "placas",
#                     "estado"
#                 )
#             }

#             if "estado" in campos_vehiculo:
#                 campos_vehiculo["estado"] = (
#                     "Fuera de servicio"
#                     if campos_vehiculo["estado"] == "Mantenimiento"
#                     else "Disponible"
#                 )

                        
#             if campos_vehiculo:
#                 asignaciones = ", ".join(
#                     f"{equivalencias[campo]} = %s"
#                     for campo in campos_vehiculo
#                 )

#                 valores = list(campos_vehiculo.values())
#                 valores.append(id_vehiculo)

#                 cursor.execute(
#                     f"""
#                     UPDATE vehiculo
#                     SET {asignaciones}
#                     WHERE idvehiculo = %s;
#                     """,
#                     valores
#                 )

#                 if cursor.rowcount == 0:
#                     raise ValueError(
#                         "No fue posible actualizar la información del vehículo."
#                     )


#             # Actualizamos los datos de venta si fueron enviados.
#             campos_venta = {
#                 clave: valor
#                 for clave, valor in campos.items()
#                 if clave in ("precio_venta", "condicion")
#             }

#             if campos_venta:
#                 asignaciones = ", ".join(
#                     f"{equivalencias[campo]} = %s"
#                     for campo in campos_venta
#                 )

#                 valores = list(campos_venta.values())
#                 valores.append(id_vehiculo)

#                 cursor.execute(
#                     f"""
#                     UPDATE vehiculoventa
#                     SET {asignaciones}
#                     WHERE idvehiculo = %s;
#                     """,
#                     valores
#                 )

#             # Devolvemos el vehículo actualizado.
#             cursor.execute("""
#                 SELECT
#                     v.idvehiculo AS id_vehiculo,
#                     BTRIM(v.vin) AS vin,
#                     v.marca,
#                     v.modelo,
#                     v.anio,
#                     v.color,
#                     v.kilometraje,
#                     v.tipo,
#                     v.version,
#                     v.placas,
#                     v.estadoinventario AS estado_inventario,
#                     vv.precioventa AS precio_venta,
#                     vv.condicion,
#                     vr.tarifadiaria AS tarifa_diaria,
#                     vr.categoria AS categoria_renta,
#                     (vr.idvehiculo IS NOT NULL) AS habilitado_renta
#                 FROM vehiculo v
#                 LEFT JOIN vehiculoventa vv
#                     ON v.idvehiculo = vv.idvehiculo
#                 LEFT JOIN vehiculorenta vr
#                     ON v.idvehiculo = vr.idvehiculo
#                 WHERE v.idvehiculo = %s;
#             """, (id_vehiculo,))

#             return cursor.fetchone()

# def habilitar_renta(id_vehiculo, datos):
#     with obtener_conexion() as conexion:
#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # Bloqueamos el vehículo para evitar operaciones simultáneas.
#             cursor.execute("""
#                 SELECT idvehiculo, estadoinventario
#                 FROM vehiculo
#                 WHERE idvehiculo = %s
#                 FOR UPDATE;
#             """, (id_vehiculo,))

#             vehiculo = cursor.fetchone()

#             if vehiculo is None:
#                 return None

#             if vehiculo["estadoinventario"] != "Disponible":
#                 raise ValueError(
#                     "Solo se pueden habilitar vehículos disponibles."
#                 )

#             # Comprobamos si ya está habilitado para renta.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM vehiculorenta
#                     WHERE idvehiculo = %s
#                 );
#             """, (id_vehiculo,))

#             ya_habilitado = cursor.fetchone()["exists"]

#             if ya_habilitado:
#                 raise ValueError(
#                     "El vehículo ya está habilitado para renta."
#                 )

#             # Creamos su modalidad de renta.
#             cursor.execute("""
#                 INSERT INTO vehiculorenta (
#                     idvehiculo,
#                     tarifadiaria,
#                     categoria
#                 )
#                 VALUES (%s, %s, %s);
#             """, (
#                 id_vehiculo,
#                 datos.tarifa_diaria,
#                 datos.categoria
#             ))

#             return {
#                 "id_vehiculo": id_vehiculo,
#                 "habilitado_renta": True,
#                 "tarifa_diaria": datos.tarifa_diaria,
#                 "categoria_renta": datos.categoria
#             }


# def deshabilitar_renta(id_vehiculo):

#     with obtener_conexion() as conexion:
#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # Bloqueamos el vehículo para evitar operaciones simultáneas.
#             cursor.execute("""
#                 SELECT idvehiculo
#                 FROM vehiculo
#                 WHERE idvehiculo = %s
#                 FOR UPDATE;
#             """, (id_vehiculo,))

#             vehiculo = cursor.fetchone()

#             if vehiculo is None:
#                 return None

#             # Comprobamos que esté habilitado para renta.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM vehiculorenta
#                     WHERE idvehiculo = %s
#                 );
#             """, (id_vehiculo,))

#             habilitado = cursor.fetchone()["exists"]

#             if not habilitado:
#                 raise ValueError(
#                     "El vehículo no está habilitado para renta."
#                 )

#             # No permitimos retirar vehículos con rentas pendientes o activas.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM renta
#                     WHERE idvehiculo = %s
#                     AND estado IN ('Reservada', 'Activa')
#                 );
#             """, (id_vehiculo,))

#             tiene_rentas_pendientes = cursor.fetchone()["exists"]

#             if tiene_rentas_pendientes:
#                 raise ValueError(
#                     "No se puede retirar la habilitación: "
#                     "el vehículo tiene rentas reservadas o activas."
#                 )

#             # Eliminamos únicamente la modalidad de renta.
#             cursor.execute("""
#                 DELETE FROM vehiculorenta
#                 WHERE idvehiculo = %s;
#             """, (id_vehiculo,))

#             return {
#                 "id_vehiculo": id_vehiculo,
#                 "habilitado_renta": False
#             }


# def habilitar_venta(id_vehiculo, datos):

#     with obtener_conexion() as conexion:
#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # Bloqueamos el vehículo para evitar
#             # operaciones simultáneas.
#             cursor.execute("""
#                 SELECT idvehiculo, estadoinventario
#                 FROM vehiculo
#                 WHERE idvehiculo = %s
#                 FOR UPDATE;
#             """, (id_vehiculo,))

#             vehiculo = cursor.fetchone()

#             if vehiculo is None:
#                 return None

#             if vehiculo["estadoinventario"] != "Disponible":
#                 raise ValueError(
#                     "Solo se pueden habilitar vehículos disponibles."
#                 )

#             # Comprobamos si ya está habilitado para venta.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM vehiculoventa
#                     WHERE idvehiculo = %s
#                 );
#             """, (id_vehiculo,))

#             ya_habilitado = cursor.fetchone()["exists"]

#             if ya_habilitado:
#                 raise ValueError(
#                     "El vehículo ya está habilitado para venta."
#                 )

#             # Creamos su modalidad de venta.
#             cursor.execute("""
#                 INSERT INTO vehiculoventa (
#                     idvehiculo,
#                     precioventa,
#                     condicion
#                 )
#                 VALUES (%s, %s, %s);
#             """, (
#                 id_vehiculo,
#                 datos.precio_venta,
#                 datos.condicion
#             ))

#             return {
#                 "id_vehiculo": id_vehiculo,
#                 "habilitado_venta": True,
#                 "precio_venta": datos.precio_venta,
#                 "condicion": datos.condicion
#             }
        
# def obtener_habilitados_renta():

#     consulta = """
#         SELECT
#             v.idvehiculo AS id_vehiculo,
#             BTRIM(v.vin) AS vin,
#             v.marca,
#             v.modelo,
#             v.anio,
#             v.color,
#             v.kilometraje,
#             v.tipo,
#             v.version,
#             v.placas,
#             v.estadoinventario AS estado_inventario,

#             vv.precioventa AS precio_venta,
#             vv.condicion,

#             vr.tarifadiaria AS tarifa_diaria,
#             vr.categoria AS categoria_renta,

#             TRUE AS habilitado_renta

#         FROM vehiculo v

#         INNER JOIN vehiculorenta vr
#             ON v.idvehiculo = vr.idvehiculo

#         LEFT JOIN vehiculoventa vv
#             ON v.idvehiculo = vv.idvehiculo

#         ORDER BY v.idvehiculo;
#     """

#     with obtener_conexion() as conexion:
#         with conexion.cursor(row_factory=dict_row) as cursor:

#             cursor.execute(consulta)

#             return cursor.fetchall()

# def eliminar_vehiculo(id_vehiculo):

#     with obtener_conexion() as conexion:
#         with conexion.cursor() as cursor:

#             cursor.execute("""
#                 DELETE FROM vehiculo
#                 WHERE idvehiculo = %s;
#             """, (id_vehiculo,))

#             if cursor.rowcount == 0:
#                 return False

#             return True

from psycopg.rows import dict_row

from app.database.connection import obtener_conexion


def obtener_todos():

    consulta = """
    SELECT
        v.idvehiculo AS id_vehiculo,
        BTRIM(v.vin) AS vin,
        v.marca,
        v.modelo,
        v.anio,
        v.color,
        v.kilometraje,
        v.tipo,
        v.version,
        v.placas,
        v.estadoinventario AS estado_inventario,

        vv.precioventa AS precio_venta,
        vv.condicion,

        vr.tarifadiaria AS tarifa_diaria,
        vr.categoria AS categoria_renta,

        (vr.idvehiculo IS NOT NULL) AS habilitado_renta

        FROM vehiculo v

        LEFT JOIN vehiculoventa vv
            ON v.idvehiculo = vv.idvehiculo

        LEFT JOIN vehiculorenta vr
            ON v.idvehiculo = vr.idvehiculo

        ORDER BY v.idvehiculo;
    """

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(consulta)

            vehiculos = cursor.fetchall()

            return vehiculos

def crear_vehiculo(datos):
    consulta_vehiculo = """
        INSERT INTO vehiculo (
            vin,
            marca,
            modelo,
            anio,
            color,
            kilometraje,
            tipo,
            version,
            placas,
            estadoinventario
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING idvehiculo;
    """

    consulta_venta = """
        INSERT INTO vehiculoventa (
            idvehiculo,
            precioventa,
            condicion
        )
        VALUES (%s, %s, %s);
    """

    # La conexión confirma ambas inserciones si todo sale bien.
    # Si ocurre una excepción, PostgreSQL revierte la transacción.
    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(
                consulta_vehiculo,
                (
                    datos.vin,
                    datos.marca,
                    datos.modelo,
                    datos.anio,
                    datos.color,
                    datos.kilometraje,
                    datos.tipo,
                    datos.version,
                    datos.placas,
                    "Fuera de servicio"
                    if datos.estado == "Mantenimiento"
                    else "Disponible"
                )
            )

            resultado = cursor.fetchone()
            id_vehiculo = resultado["idvehiculo"]

            cursor.execute(
                consulta_venta,
                (
                    id_vehiculo,
                    datos.precio_venta,
                    datos.condicion
                )
            )

            return {
                "id_vehiculo": id_vehiculo,
                "vin": datos.vin,
                "marca": datos.marca,
                "modelo": datos.modelo,
                "anio": datos.anio,
                "color": datos.color,
                "kilometraje": datos.kilometraje,
                "tipo": datos.tipo,
                "version": datos.version,
                "placas": datos.placas,
                "estado_inventario": (
                    "Fuera de servicio"
                    if datos.estado == "Mantenimiento"
                    else "Disponible"
                ),
                "precio_venta": datos.precio_venta,
                "condicion": datos.condicion,
                "tarifa_diaria": None,
                "categoria_renta": None,
                "habilitado_renta": False
            }
        
def actualizar_vehiculo(id_vehiculo, datos):
    campos = datos.model_dump(exclude_unset=True)

    equivalencias = {
        "vin": "vin",
        "marca": "marca",
        "modelo": "modelo",
        "anio": "anio",
        "color": "color",
        "kilometraje": "kilometraje",
        "tipo": "tipo",
        "version": "version",
        "placas": "placas",
        "precio_venta": "precioventa",
        "condicion": "condicion",
        "estado": "estadoinventario"
    }

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            # Bloqueamos el vehículo durante esta operación.
            cursor.execute("""
                SELECT idvehiculo, estadoinventario
                FROM vehiculo
                WHERE idvehiculo = %s
                FOR UPDATE;
            """, (id_vehiculo,))

            vehiculo = cursor.fetchone()

            if vehiculo is None:
                return None

            if vehiculo["estadoinventario"] == "Vendido":
                raise ValueError(
                    "No se puede editar un vehículo que ya fue vendido."
                )

            # Comprobamos que el vehículo no tenga una renta vigente.
            cursor.execute("""
                SELECT EXISTS (
                    SELECT 1
                    FROM renta
                    WHERE idvehiculo = %s
                    AND estado IN ('Reservada', 'Activa')
                );
            """, (id_vehiculo,))

            tiene_renta_vigente = cursor.fetchone()["exists"]

            if tiene_renta_vigente:
                raise ValueError(
                    "No se puede editar un vehículo que tiene una  renta reservada o activa."
                )

            # Actualizamos los campos generales.
            campos_vehiculo = {
                clave: valor
                for clave, valor in campos.items()
                if clave in (
                    "vin",
                    "marca",
                    "modelo",
                    "anio",
                    "color",
                    "kilometraje",
                    "tipo",
                    "version",
                    "placas",
                    "estado"
                )
            }

            if "estado" in campos_vehiculo:
                campos_vehiculo["estado"] = (
                    "Fuera de servicio"
                    if campos_vehiculo["estado"] == "Mantenimiento"
                    else "Disponible"
                )

                        
            if campos_vehiculo:
                asignaciones = ", ".join(
                    f"{equivalencias[campo]} = %s"
                    for campo in campos_vehiculo
                )

                valores = list(campos_vehiculo.values())
                valores.append(id_vehiculo)

                cursor.execute(
                    f"""
                    UPDATE vehiculo
                    SET {asignaciones}
                    WHERE idvehiculo = %s;
                    """,
                    valores
                )

                if cursor.rowcount == 0:
                    raise ValueError(
                        "No fue posible actualizar la información del vehículo."
                    )


            # Actualizamos los datos de venta si fueron enviados.
            campos_venta = {
                clave: valor
                for clave, valor in campos.items()
                if clave in ("precio_venta", "condicion")
            }

            if campos_venta:
                asignaciones = ", ".join(
                    f"{equivalencias[campo]} = %s"
                    for campo in campos_venta
                )

                valores = list(campos_venta.values())
                valores.append(id_vehiculo)

                cursor.execute(
                    f"""
                    UPDATE vehiculoventa
                    SET {asignaciones}
                    WHERE idvehiculo = %s;
                    """,
                    valores
                )

                if cursor.rowcount == 0:
                    # El vehículo aún no tenía modalidad de venta.
                    if (
                        campos_venta.get("precio_venta") is None
                        or campos_venta.get("condicion") is None
                    ):
                        raise ValueError(
                            "Indica el precio y la condición del vehículo."
                        )

                    cursor.execute("""
                        INSERT INTO vehiculoventa (
                            idvehiculo,
                            precioventa,
                            condicion
                        )
                        VALUES (%s, %s, %s);
                    """, (
                        id_vehiculo,
                        campos_venta["precio_venta"],
                        campos_venta["condicion"]
                    ))

            # Devolvemos el vehículo actualizado.
            cursor.execute("""
                SELECT
                    v.idvehiculo AS id_vehiculo,
                    BTRIM(v.vin) AS vin,
                    v.marca,
                    v.modelo,
                    v.anio,
                    v.color,
                    v.kilometraje,
                    v.tipo,
                    v.version,
                    v.placas,
                    v.estadoinventario AS estado_inventario,
                    vv.precioventa AS precio_venta,
                    vv.condicion,
                    vr.tarifadiaria AS tarifa_diaria,
                    vr.categoria AS categoria_renta,
                    (vr.idvehiculo IS NOT NULL) AS habilitado_renta
                FROM vehiculo v
                LEFT JOIN vehiculoventa vv
                    ON v.idvehiculo = vv.idvehiculo
                LEFT JOIN vehiculorenta vr
                    ON v.idvehiculo = vr.idvehiculo
                WHERE v.idvehiculo = %s;
            """, (id_vehiculo,))

            return cursor.fetchone()

def habilitar_renta(id_vehiculo, datos):
    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            # Bloqueamos el vehículo para evitar operaciones simultáneas.
            cursor.execute("""
                SELECT idvehiculo, estadoinventario
                FROM vehiculo
                WHERE idvehiculo = %s
                FOR UPDATE;
            """, (id_vehiculo,))

            vehiculo = cursor.fetchone()

            if vehiculo is None:
                return None

            if vehiculo["estadoinventario"] != "Disponible":
                raise ValueError(
                    "Solo se pueden habilitar vehículos disponibles."
                )

            # Comprobamos si ya está habilitado para renta.
            cursor.execute("""
                SELECT EXISTS (
                    SELECT 1
                    FROM vehiculorenta
                    WHERE idvehiculo = %s
                );
            """, (id_vehiculo,))

            ya_habilitado = cursor.fetchone()["exists"]

            if ya_habilitado:
                raise ValueError(
                    "El vehículo ya está habilitado para renta."
                )

            # Creamos su modalidad de renta.
            cursor.execute("""
                INSERT INTO vehiculorenta (
                    idvehiculo,
                    tarifadiaria,
                    categoria
                )
                VALUES (%s, %s, %s);
            """, (
                id_vehiculo,
                datos.tarifa_diaria,
                datos.categoria
            ))

            return {
                "id_vehiculo": id_vehiculo,
                "habilitado_renta": True,
                "tarifa_diaria": datos.tarifa_diaria,
                "categoria_renta": datos.categoria
            }


def deshabilitar_renta(id_vehiculo):

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            # Bloqueamos el vehículo para evitar operaciones simultáneas.
            cursor.execute("""
                SELECT idvehiculo
                FROM vehiculo
                WHERE idvehiculo = %s
                FOR UPDATE;
            """, (id_vehiculo,))

            vehiculo = cursor.fetchone()

            if vehiculo is None:
                return None

            # Comprobamos que esté habilitado para renta.
            cursor.execute("""
                SELECT EXISTS (
                    SELECT 1
                    FROM vehiculorenta
                    WHERE idvehiculo = %s
                );
            """, (id_vehiculo,))

            habilitado = cursor.fetchone()["exists"]

            if not habilitado:
                raise ValueError(
                    "El vehículo no está habilitado para renta."
                )

            # No permitimos retirar vehículos con rentas pendientes o activas.
            cursor.execute("""
                SELECT EXISTS (
                    SELECT 1
                    FROM renta
                    WHERE idvehiculo = %s
                    AND estado IN ('Reservada', 'Activa')
                );
            """, (id_vehiculo,))

            tiene_rentas_pendientes = cursor.fetchone()["exists"]

            if tiene_rentas_pendientes:
                raise ValueError(
                    "No se puede retirar la habilitación: "
                    "el vehículo tiene rentas reservadas o activas."
                )

            # Eliminamos únicamente la modalidad de renta.
            cursor.execute("""
                DELETE FROM vehiculorenta
                WHERE idvehiculo = %s;
            """, (id_vehiculo,))

            return {
                "id_vehiculo": id_vehiculo,
                "habilitado_renta": False
            }


def habilitar_venta(id_vehiculo, datos):

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            # Bloqueamos el vehículo para evitar
            # operaciones simultáneas.
            cursor.execute("""
                SELECT idvehiculo, estadoinventario
                FROM vehiculo
                WHERE idvehiculo = %s
                FOR UPDATE;
            """, (id_vehiculo,))

            vehiculo = cursor.fetchone()

            if vehiculo is None:
                return None

            if vehiculo["estadoinventario"] != "Disponible":
                raise ValueError(
                    "Solo se pueden habilitar vehículos disponibles."
                )

            # Comprobamos si ya está habilitado para venta.
            cursor.execute("""
                SELECT EXISTS (
                    SELECT 1
                    FROM vehiculoventa
                    WHERE idvehiculo = %s
                );
            """, (id_vehiculo,))

            ya_habilitado = cursor.fetchone()["exists"]

            if ya_habilitado:
                raise ValueError(
                    "El vehículo ya está habilitado para venta."
                )

            # Creamos su modalidad de venta.
            cursor.execute("""
                INSERT INTO vehiculoventa (
                    idvehiculo,
                    precioventa,
                    condicion
                )
                VALUES (%s, %s, %s);
            """, (
                id_vehiculo,
                datos.precio_venta,
                datos.condicion
            ))

            return {
                "id_vehiculo": id_vehiculo,
                "habilitado_venta": True,
                "precio_venta": datos.precio_venta,
                "condicion": datos.condicion
            }
        
def obtener_habilitados_renta():

    consulta = """
        SELECT
            v.idvehiculo AS id_vehiculo,
            BTRIM(v.vin) AS vin,
            v.marca,
            v.modelo,
            v.anio,
            v.color,
            v.kilometraje,
            v.tipo,
            v.version,
            v.placas,
            v.estadoinventario AS estado_inventario,

            vv.precioventa AS precio_venta,
            vv.condicion,

            vr.tarifadiaria AS tarifa_diaria,
            vr.categoria AS categoria_renta,

            TRUE AS habilitado_renta

        FROM vehiculo v

        INNER JOIN vehiculorenta vr
            ON v.idvehiculo = vr.idvehiculo

        LEFT JOIN vehiculoventa vv
            ON v.idvehiculo = vv.idvehiculo

        ORDER BY v.idvehiculo;
    """

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(consulta)

            return cursor.fetchall()

def eliminar_vehiculo(id_vehiculo):

    with obtener_conexion() as conexion:
        with conexion.cursor() as cursor:

            cursor.execute("""
                DELETE FROM vehiculo
                WHERE idvehiculo = %s;
            """, (id_vehiculo,))

            if cursor.rowcount == 0:
                return False

            return True