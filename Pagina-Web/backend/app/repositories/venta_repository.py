
# from decimal import Decimal

# from psycopg.rows import dict_row

# from app.database.connection import obtener_conexion


# # ==========================================
# # REGISTRO DE VENTAS
# # ==========================================

# def crear_venta(datos, id_empleado):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # 1. Comprobar que el cliente exista.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM cliente
#                     WHERE idcliente = %s
#                 );
#             """, (datos.id_cliente,))

#             cliente_existe = cursor.fetchone()["exists"]

#             if not cliente_existe:
#                 raise ValueError(
#                     "El cliente seleccionado no existe."
#                 )

#             # 2. Bloquear los vehículos para evitar ventas simultáneas.
#             cursor.execute("""
#                 SELECT
#                     v.idvehiculo,
#                     v.estadoinventario,
#                     vv.precioventa

#                 FROM vehiculo v

#                 LEFT JOIN vehiculoventa vv
#                     ON v.idvehiculo = vv.idvehiculo

#                 WHERE v.idvehiculo = ANY(%s)

#                 ORDER BY v.idvehiculo

#                 FOR UPDATE OF v;
#             """, (datos.vehiculos,))

#             vehiculos = cursor.fetchall()

#             # 3. Comprobar que todos los vehículos existan.
#             ids_encontrados = {
#                 vehiculo["idvehiculo"]
#                 for vehiculo in vehiculos
#             }

#             ids_faltantes = (
#                 set(datos.vehiculos) - ids_encontrados
#             )

#             if ids_faltantes:
#                 raise ValueError(
#                     f"No existen los siguientes vehículos: "
#                     f"{sorted(ids_faltantes)}."
#                 )

#             # 4. Validar disponibilidad y modalidad de venta.
#             precios = {}

#             for vehiculo in vehiculos:

#                 id_vehiculo = vehiculo["idvehiculo"]

#                 if vehiculo["estadoinventario"] != "Disponible":
#                     raise ValueError(
#                         f"El vehículo {id_vehiculo} "
#                         "no está disponible para venta."
#                     )

#                 if vehiculo["precioventa"] is None:
#                     raise ValueError(
#                         f"El vehículo {id_vehiculo} "
#                         "no está habilitado para venta."
#                     )

#                 precios[id_vehiculo] = vehiculo["precioventa"]

#             # 5. Calcular el importe total utilizando Decimal.
#             importe_total = sum(
#                 (
#                     precios[id_vehiculo]
#                     for id_vehiculo in datos.vehiculos
#                 ),
#                 Decimal("0.00")
#             )

#             # 6. Registrar el encabezado de la venta.
#             cursor.execute("""
#                 INSERT INTO venta (
#                     idcliente,
#                     idempleado,
#                     importetotal
#                 )
#                 VALUES (%s, %s, %s)

#                 RETURNING
#                     idventa,
#                     idcliente,
#                     idempleado,
#                     fecha,
#                     importetotal;
#             """, (
#                 datos.id_cliente,
#                 id_empleado,
#                 importe_total
#             ))

#             venta = cursor.fetchone()

#             id_venta = venta["idventa"]

#             # 7. Registrar los detalles de la venta.
#             detalles = []

#             for num_linea, id_vehiculo in enumerate(
#                 datos.vehiculos,
#                 start=1
#             ):

#                 precio = precios[id_vehiculo]

#                 cursor.execute("""
#                     INSERT INTO detalleventa (
#                         idventa,
#                         numlinea,
#                         idvehiculo,
#                         precioaplicado
#                     )
#                     VALUES (%s, %s, %s, %s);
#                 """, (
#                     id_venta,
#                     num_linea,
#                     id_vehiculo,
#                     precio
#                 ))

#                 detalles.append({
#                     "num_linea": num_linea,
#                     "id_vehiculo": id_vehiculo,
#                     "precio_aplicado": precio
#                 })

#             # 8. Actualizar el inventario.
#             cursor.execute("""
#                 UPDATE vehiculo

#                 SET estadoinventario = 'Vendido'

#                 WHERE idvehiculo = ANY(%s)
#                 AND estadoinventario = 'Disponible';
#             """, (datos.vehiculos,))

#             if cursor.rowcount != len(datos.vehiculos):
#                 raise ValueError(
#                     "No fue posible actualizar el estado "
#                     "de todos los vehículos."
#                 )

#             # 9. Devolver la venta registrada.
#             return {
#                 "id_venta": venta["idventa"],
#                 "id_cliente": venta["idcliente"],
#                 "id_empleado": venta["idempleado"],
#                 "fecha": venta["fecha"],
#                 "importe_total": venta["importetotal"],
#                 "detalles": detalles
#             }


# # ==========================================
# # CONSULTA DE VENTAS
# # ==========================================

# def obtener_ventas(id_empleado, es_administrador):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             cursor.execute("""
#                 SELECT
#                     ve.idventa AS id_venta,
#                     ve.idcliente AS id_cliente,
#                     ve.idempleado AS id_empleado,
#                     ve.fecha,
#                     ve.importetotal AS importe_total,

#                     COALESCE(
#                         jsonb_agg(
#                             jsonb_build_object(
#                                 'num_linea', dv.numlinea,
#                                 'id_vehiculo', dv.idvehiculo,
#                                 'precio_aplicado', dv.precioaplicado
#                             )
#                             ORDER BY dv.numlinea
#                         ) FILTER (WHERE dv.idventa IS NOT NULL),
#                         '[]'::jsonb
#                     ) AS detalles

#                 FROM venta ve

#                 LEFT JOIN detalleventa dv
#                     ON ve.idventa = dv.idventa

#                 WHERE
#                     %s = TRUE
#                     OR (
#                         ve.idempleado = %s
#                         AND ve.fecha = CURRENT_DATE
#                     )

#                 GROUP BY
#                     ve.idventa,
#                     ve.idcliente,
#                     ve.idempleado,
#                     ve.fecha,
#                     ve.importetotal

#                 ORDER BY ve.fecha DESC, ve.idventa DESC;
#             """, (
#                 es_administrador,
#                 id_empleado
#             ))

#             return cursor.fetchall()


# def obtener_venta_por_id(
#     id_venta,
#     id_empleado,
#     es_administrador
# ):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             cursor.execute("""
#                 SELECT
#                     ve.idventa AS id_venta,
#                     ve.idcliente AS id_cliente,
#                     ve.idempleado AS id_empleado,
#                     ve.fecha,
#                     ve.importetotal AS importe_total,

#                     COALESCE(
#                         jsonb_agg(
#                             jsonb_build_object(
#                                 'num_linea', dv.numlinea,
#                                 'id_vehiculo', dv.idvehiculo,
#                                 'precio_aplicado', dv.precioaplicado
#                             )
#                             ORDER BY dv.numlinea
#                         ) FILTER (WHERE dv.idventa IS NOT NULL),
#                         '[]'::jsonb
#                     ) AS detalles

#                 FROM venta ve

#                 LEFT JOIN detalleventa dv
#                     ON ve.idventa = dv.idventa

#                 WHERE
#                     ve.idventa = %s
#                     AND (
#                         %s = TRUE
#                         OR (
#                             ve.idempleado = %s
#                             AND ve.fecha = CURRENT_DATE
#                         )
#                     )

#                 GROUP BY
#                     ve.idventa,
#                     ve.idcliente,
#                     ve.idempleado,
#                     ve.fecha,
#                     ve.importetotal;
#             """, (
#                 id_venta,
#                 es_administrador,
#                 id_empleado
#             ))

#             return cursor.fetchone()


from decimal import Decimal

from psycopg.rows import dict_row

from app.database.connection import obtener_conexion


# ==========================================
# REGISTRO DE VENTAS
# ==========================================

def crear_venta(datos, id_empleado):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            # 1. Comprobar que el cliente exista.
            cursor.execute("""
                SELECT EXISTS (
                    SELECT 1
                    FROM cliente
                    WHERE idcliente = %s
                );
            """, (datos.id_cliente,))

            cliente_existe = cursor.fetchone()["exists"]

            if not cliente_existe:
                raise ValueError(
                    "El cliente seleccionado no existe."
                )

            # 2. Bloquear los vehículos para evitar ventas simultáneas.
            cursor.execute("""
                SELECT
                    v.idvehiculo,
                    v.estadoinventario,
                    vv.precioventa

                FROM vehiculo v

                LEFT JOIN vehiculoventa vv
                    ON v.idvehiculo = vv.idvehiculo

                WHERE v.idvehiculo = ANY(%s)

                ORDER BY v.idvehiculo

                FOR UPDATE OF v;
            """, (datos.vehiculos,))

            vehiculos = cursor.fetchall()

            # 3. Comprobar que todos los vehículos existan.
            ids_encontrados = {
                vehiculo["idvehiculo"]
                for vehiculo in vehiculos
            }

            ids_faltantes = (
                set(datos.vehiculos) - ids_encontrados
            )

            if ids_faltantes:
                raise ValueError(
                    f"No existen los siguientes vehículos: "
                    f"{sorted(ids_faltantes)}."
                )

            # 4. Validar disponibilidad y modalidad de venta.
            precios = {}

            for vehiculo in vehiculos:

                id_vehiculo = vehiculo["idvehiculo"]

                if vehiculo["estadoinventario"] != "Disponible":
                    raise ValueError(
                        f"El vehículo {id_vehiculo} "
                        "no está disponible para venta."
                    )

                if vehiculo["precioventa"] is None:
                    raise ValueError(
                        f"El vehículo {id_vehiculo} "
                        "no está habilitado para venta."
                    )

                precios[id_vehiculo] = vehiculo["precioventa"]

            # 5. Calcular el importe total utilizando Decimal.
            importe_total = sum(
                (
                    precios[id_vehiculo]
                    for id_vehiculo in datos.vehiculos
                ),
                Decimal("0.00")
            )

            # 6. Registrar el encabezado de la venta.
            cursor.execute("""
                INSERT INTO venta (
                    idcliente,
                    idempleado,
                    importetotal
                )
                VALUES (%s, %s, %s)

                RETURNING
                    idventa,
                    idcliente,
                    idempleado,
                    fecha,
                    importetotal;
            """, (
                datos.id_cliente,
                id_empleado,
                importe_total
            ))

            venta = cursor.fetchone()

            id_venta = venta["idventa"]

            # 7. Registrar los detalles de la venta.
            detalles = []

            for num_linea, id_vehiculo in enumerate(
                datos.vehiculos,
                start=1
            ):

                precio = precios[id_vehiculo]

                cursor.execute("""
                    INSERT INTO detalleventa (
                        idventa,
                        numlinea,
                        idvehiculo,
                        precioaplicado
                    )
                    VALUES (%s, %s, %s, %s);
                """, (
                    id_venta,
                    num_linea,
                    id_vehiculo,
                    precio
                ))

                detalles.append({
                    "num_linea": num_linea,
                    "id_vehiculo": id_vehiculo,
                    "precio_aplicado": precio
                })

            # 8. Actualizar el inventario.
            # El disparador de detalleventa ya pudo marcar los vehículos
            # como vendidos; esta instrucción cubre el caso contrario.
            cursor.execute("""
                UPDATE vehiculo

                SET estadoinventario = 'Vendido'

                WHERE idvehiculo = ANY(%s)
                AND estadoinventario = 'Disponible';
            """, (datos.vehiculos,))

            cursor.execute("""
                SELECT COUNT(*) AS vendidos
                FROM vehiculo
                WHERE idvehiculo = ANY(%s)
                AND estadoinventario = 'Vendido';
            """, (datos.vehiculos,))

            if cursor.fetchone()["vendidos"] != len(set(datos.vehiculos)):
                raise ValueError(
                    "No fue posible actualizar el estado "
                    "de todos los vehículos."
                )

            # 9. Devolver la venta registrada.
            return {
                "id_venta": venta["idventa"],
                "id_cliente": venta["idcliente"],
                "id_empleado": venta["idempleado"],
                "fecha": venta["fecha"],
                "importe_total": venta["importetotal"],
                "detalles": detalles
            }


# ==========================================
# CONSULTA DE VENTAS
# ==========================================

def obtener_ventas(id_empleado, es_administrador):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute("""
                SELECT
                    ve.idventa AS id_venta,
                    ve.idcliente AS id_cliente,
                    ve.idempleado AS id_empleado,
                    ve.fecha,
                    ve.importetotal AS importe_total,

                    COALESCE(
                        jsonb_agg(
                            jsonb_build_object(
                                'num_linea', dv.numlinea,
                                'id_vehiculo', dv.idvehiculo,
                                'precio_aplicado', dv.precioaplicado
                            )
                            ORDER BY dv.numlinea
                        ) FILTER (WHERE dv.idventa IS NOT NULL),
                        '[]'::jsonb
                    ) AS detalles

                FROM venta ve

                LEFT JOIN detalleventa dv
                    ON ve.idventa = dv.idventa

                WHERE
                    %s = TRUE
                    OR (
                        ve.idempleado = %s
                        AND ve.fecha = CURRENT_DATE
                    )

                GROUP BY
                    ve.idventa,
                    ve.idcliente,
                    ve.idempleado,
                    ve.fecha,
                    ve.importetotal

                ORDER BY ve.fecha DESC, ve.idventa DESC;
            """, (
                es_administrador,
                id_empleado
            ))

            return cursor.fetchall()


def obtener_venta_por_id(
    id_venta,
    id_empleado,
    es_administrador
):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute("""
                SELECT
                    ve.idventa AS id_venta,
                    ve.idcliente AS id_cliente,
                    ve.idempleado AS id_empleado,
                    ve.fecha,
                    ve.importetotal AS importe_total,

                    COALESCE(
                        jsonb_agg(
                            jsonb_build_object(
                                'num_linea', dv.numlinea,
                                'id_vehiculo', dv.idvehiculo,
                                'precio_aplicado', dv.precioaplicado
                            )
                            ORDER BY dv.numlinea
                        ) FILTER (WHERE dv.idventa IS NOT NULL),
                        '[]'::jsonb
                    ) AS detalles

                FROM venta ve

                LEFT JOIN detalleventa dv
                    ON ve.idventa = dv.idventa

                WHERE
                    ve.idventa = %s
                    AND (
                        %s = TRUE
                        OR (
                            ve.idempleado = %s
                            AND ve.fecha = CURRENT_DATE
                        )
                    )

                GROUP BY
                    ve.idventa,
                    ve.idcliente,
                    ve.idempleado,
                    ve.fecha,
                    ve.importetotal;
            """, (
                id_venta,
                es_administrador,
                id_empleado
            ))

            return cursor.fetchone()