
# from decimal import Decimal, ROUND_HALF_UP

# from psycopg.rows import dict_row

# from app.database.connection import obtener_conexion


# # ==========================================
# # CÁLCULO DEL IMPORTE
# # ==========================================

# def calcular_importe_renta(fecha_inicio, fecha_devolucion, tarifa_diaria):

#     duracion = fecha_devolucion - fecha_inicio

#     segundos_totales = (
#         Decimal(duracion.days * 86400)
#         + Decimal(duracion.seconds)
#         + Decimal(duracion.microseconds) / Decimal("1000000")
#     )

#     segundos_por_dia = Decimal("86400")

#     dias_equivalentes = segundos_totales / segundos_por_dia

#     importe = Decimal(tarifa_diaria) * dias_equivalentes

#     return importe.quantize(
#         Decimal("0.01"),
#         rounding=ROUND_HALF_UP
#     )


# # ==========================================
# # REGISTRO DE RENTAS
# # ==========================================

# def crear_renta(datos, id_empleado):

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

#             # 2. Consultar y bloquear el vehículo.
#             cursor.execute("""
#                 SELECT
#                     v.idvehiculo,
#                     v.estadoinventario,
#                     vr.tarifadiaria

#                 FROM vehiculo v

#                 LEFT JOIN vehiculorenta vr
#                     ON v.idvehiculo = vr.idvehiculo

#                 WHERE v.idvehiculo = %s

#                 FOR UPDATE OF v;
#             """, (datos.id_vehiculo,))

#             vehiculo = cursor.fetchone()

#             # 3. Comprobar que el vehículo exista.
#             if vehiculo is None:
#                 raise ValueError(
#                     "El vehículo seleccionado no existe."
#                 )

#             # 4. Validar el estado general del vehículo.
#             if vehiculo["estadoinventario"] != "Disponible":
#                 raise ValueError(
#                     "El vehículo no está disponible para renta."
#                 )

#             # 5. Comprobar que esté habilitado para renta.
#             if vehiculo["tarifadiaria"] is None:
#                 raise ValueError(
#                     "El vehículo no está habilitado para renta."
#                 )

#             # 6. Obtener la tarifa desde la base de datos.
#             tarifa_diaria = vehiculo["tarifadiaria"]

#             # 7. Calcular el importe según la duración.
#             importe_total = calcular_importe_renta(
#                 datos.fecha_hora_inicio,
#                 datos.fecha_hora_dev_prevista,
#                 tarifa_diaria
#             )

#             # 8. Registrar la renta.
#             # El estado inicial siempre será Reservada.
#             cursor.execute("""
#                 INSERT INTO renta (
#                     idcliente,
#                     idempleado,
#                     idvehiculo,
#                     fechahorainicio,
#                     fechahoradevprevista,
#                     tarifaaplicada,
#                     importetotal,
#                     estado
#                 )

#                 VALUES (
#                     %s, %s, %s, %s, %s, %s, %s, 'Reservada'
#                 )

#                 RETURNING
#                     idrenta,
#                     idcliente,
#                     idempleado,
#                     idvehiculo,
#                     fechahorainicio,
#                     fechahoradevprevista,
#                     fechahoradevreal,
#                     tarifaaplicada,
#                     importetotal,
#                     estado;
#             """, (
#                 datos.id_cliente,
#                 id_empleado,
#                 datos.id_vehiculo,
#                 datos.fecha_hora_inicio,
#                 datos.fecha_hora_dev_prevista,
#                 tarifa_diaria,
#                 importe_total
#             ))

#             renta = cursor.fetchone()

#             # 9. Devolver la renta registrada.
#             return {
#                 "id_renta": renta["idrenta"],
#                 "id_cliente": renta["idcliente"],
#                 "id_empleado": renta["idempleado"],
#                 "id_vehiculo": renta["idvehiculo"],
#                 "fecha_hora_inicio": renta["fechahorainicio"],
#                 "fecha_hora_dev_prevista": renta["fechahoradevprevista"],
#                 "fecha_hora_dev_real": renta["fechahoradevreal"],
#                 "tarifa_aplicada": renta["tarifaaplicada"],
#                 "importe_total": renta["importetotal"],
#                 "estado": renta["estado"]
#             }


# # ==========================================
# # CONSULTA DE RENTAS
# # ==========================================

# def obtener_rentas(id_empleado, es_administrador):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             cursor.execute("""
#                 SELECT
#                     r.idrenta AS id_renta,
#                     r.idcliente AS id_cliente,
#                     r.idempleado AS id_empleado,
#                     r.idvehiculo AS id_vehiculo,
#                     r.fechahorainicio AS fecha_hora_inicio,
#                     r.fechahoradevprevista AS fecha_hora_dev_prevista,
#                     r.fechahoradevreal AS fecha_hora_dev_real,
#                     r.tarifaaplicada AS tarifa_aplicada,
#                     r.importetotal AS importe_total,
#                     r.estado

#                 FROM renta r

#                 WHERE
#                     %s = TRUE
#                     OR (
#                         r.idempleado = %s
#                         AND r.fechahorainicio::date = CURRENT_DATE
#                     )

#                 ORDER BY
#                     r.fechahorainicio DESC,
#                     r.idrenta DESC;
#             """, (
#                 es_administrador,
#                 id_empleado
#             ))

#             return cursor.fetchall()


# def obtener_renta_por_id(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             cursor.execute("""
#                 SELECT
#                     r.idrenta AS id_renta,
#                     r.idcliente AS id_cliente,
#                     r.idempleado AS id_empleado,
#                     r.idvehiculo AS id_vehiculo,
#                     r.fechahorainicio AS fecha_hora_inicio,
#                     r.fechahoradevprevista AS fecha_hora_dev_prevista,
#                     r.fechahoradevreal AS fecha_hora_dev_real,
#                     r.tarifaaplicada AS tarifa_aplicada,
#                     r.importetotal AS importe_total,
#                     r.estado

#                 FROM renta r

#                 WHERE
#                     r.idrenta = %s
#                     AND (
#                         %s = TRUE
#                         OR (
#                             r.idempleado = %s
#                             AND r.fechahorainicio::date = CURRENT_DATE
#                         )
#                     );
#             """, (
#                 id_renta,
#                 es_administrador,
#                 id_empleado
#             ))

#             return cursor.fetchone()


# # ==========================================
# # INICIAR RENTA
# # ==========================================

# def iniciar_renta(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # 1. Consultar y bloquear la renta.
#             cursor.execute("""
#                 SELECT
#                     idrenta,
#                     idempleado,
#                     estado

#                 FROM renta

#                 WHERE idrenta = %s

#                 FOR UPDATE;
#             """, (id_renta,))

#             renta = cursor.fetchone()

#             if renta is None:
#                 return None

#             # 2. Comprobar permisos.
#             if (
#                 not es_administrador
#                 and renta["idempleado"] != id_empleado
#             ):
#                 return None

#             # 3. Validar el estado actual.
#             if renta["estado"] != "Reservada":
#                 raise ValueError(
#                     "Solo se pueden iniciar rentas que estén Reservadas."
#                 )

#             # 4. Comprobar que exista la inspección de Entrega.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM inspeccionrenta
#                     WHERE idrenta = %s
#                     AND tipo = 'Entrega'
#                 );
#             """, (id_renta,))

#             entrega_existe = cursor.fetchone()["exists"]

#             if not entrega_existe:
#                 raise ValueError(
#                     "No se puede iniciar la renta sin registrar "
#                     "primero la inspección de Entrega."
#                 )

#             # 5. Cambiar el estado de la renta.
#             cursor.execute("""
#                 UPDATE renta

#                 SET estado = 'Activa'

#                 WHERE idrenta = %s

#                 RETURNING
#                     idrenta AS id_renta,
#                     idcliente AS id_cliente,
#                     idempleado AS id_empleado,
#                     idvehiculo AS id_vehiculo,
#                     fechahorainicio AS fecha_hora_inicio,
#                     fechahoradevprevista AS fecha_hora_dev_prevista,
#                     fechahoradevreal AS fecha_hora_dev_real,
#                     tarifaaplicada AS tarifa_aplicada,
#                     importetotal AS importe_total,
#                     estado;
#             """, (id_renta,))

#             return cursor.fetchone()


# # ==========================================
# # FINALIZAR RENTA
# # ==========================================

# def finalizar_renta(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # 1. Consultar y bloquear la renta.
#             cursor.execute("""
#                 SELECT
#                     idrenta,
#                     idempleado,
#                     estado,
#                     tarifaaplicada

#                 FROM renta

#                 WHERE idrenta = %s

#                 FOR UPDATE;
#             """, (id_renta,))

#             renta = cursor.fetchone()

#             if renta is None:
#                 return None

#             # 2. Comprobar permisos.
#             if (
#                 not es_administrador
#                 and renta["idempleado"] != id_empleado
#             ):
#                 return None

#             # 3. Validar el estado actual.
#             if renta["estado"] != "Activa":
#                 raise ValueError(
#                     "Solo se pueden finalizar rentas que estén Activas."
#                 )

#             # 4. Consultar las inspecciones de Entrega y Devolución.
#             cursor.execute("""
#                 SELECT
#                     MAX(fechahora) FILTER (
#                         WHERE tipo = 'Entrega'
#                     ) AS fecha_entrega,

#                     MAX(fechahora) FILTER (
#                         WHERE tipo = 'Devolución'
#                     ) AS fecha_devolucion

#                 FROM inspeccionrenta

#                 WHERE idrenta = %s;
#             """, (id_renta,))

#             inspecciones = cursor.fetchone()

#             fecha_entrega = inspecciones["fecha_entrega"]
#             fecha_devolucion = inspecciones["fecha_devolucion"]

#             # 5. Comprobar que existan ambas inspecciones.
#             if fecha_entrega is None:
#                 raise ValueError(
#                     "No se puede finalizar la renta sin "
#                     "una inspección de Entrega."
#                 )

#             if fecha_devolucion is None:
#                 raise ValueError(
#                     "No se puede finalizar la renta sin "
#                     "una inspección de Devolución."
#                 )

#             # 6. Validar el orden cronológico.
#             if fecha_devolucion <= fecha_entrega:
#                 raise ValueError(
#                     "La inspección de Devolución debe tener "
#                     "una fecha posterior a la inspección de Entrega."
#                 )

#             # 7. Calcular el importe según el tiempo real.
#             importe_total = calcular_importe_renta(
#                 fecha_entrega,
#                 fecha_devolucion,
#                 renta["tarifaaplicada"]
#             )

#             # 8. Actualizar la renta.
#             cursor.execute("""
#                 UPDATE renta

#                 SET
#                     fechahoradevreal = %s,
#                     importetotal = %s,
#                     estado = 'Finalizada'

#                 WHERE idrenta = %s

#                 RETURNING
#                     idrenta AS id_renta,
#                     idcliente AS id_cliente,
#                     idempleado AS id_empleado,
#                     idvehiculo AS id_vehiculo,
#                     fechahorainicio AS fecha_hora_inicio,
#                     fechahoradevprevista AS fecha_hora_dev_prevista,
#                     fechahoradevreal AS fecha_hora_dev_real,
#                     tarifaaplicada AS tarifa_aplicada,
#                     importetotal AS importe_total,
#                     estado;
#             """, (
#                 fecha_devolucion,
#                 importe_total,
#                 id_renta
#             ))

#             return cursor.fetchone()


# # ==========================================
# # CANCELAR RENTA
# # ==========================================

# def cancelar_renta(
#     id_renta,
#     id_empleado,
#     es_administrador
# ):

#     with obtener_conexion() as conexion:

#         with conexion.cursor(row_factory=dict_row) as cursor:

#             # 1. Consultar y bloquear la renta.
#             cursor.execute("""
#                 SELECT
#                     idrenta,
#                     idempleado,
#                     estado

#                 FROM renta

#                 WHERE idrenta = %s

#                 FOR UPDATE;
#             """, (id_renta,))

#             renta = cursor.fetchone()

#             if renta is None:
#                 return None

#             # 2. Comprobar permisos.
#             if (
#                 not es_administrador
#                 and renta["idempleado"] != id_empleado
#             ):
#                 return None

#             # 3. Validar el estado actual.
#             if renta["estado"] != "Reservada":
#                 raise ValueError(
#                     "Solo se pueden cancelar rentas que estén Reservadas."
#                 )

#             # 4. Comprobar que no exista una inspección de Entrega.
#             cursor.execute("""
#                 SELECT EXISTS (
#                     SELECT 1
#                     FROM inspeccionrenta
#                     WHERE idrenta = %s
#                     AND tipo = 'Entrega'
#                 );
#             """, (id_renta,))

#             entrega_existe = cursor.fetchone()["exists"]

#             if entrega_existe:
#                 raise ValueError(
#                     "No se puede cancelar una renta que ya tiene "
#                     "registrada una inspección de Entrega."
#                 )

#             # 5. Cambiar el estado de la renta.
#             cursor.execute("""
#                 UPDATE renta

#                 SET estado = 'Cancelada'

#                 WHERE idrenta = %s

#                 RETURNING
#                     idrenta AS id_renta,
#                     idcliente AS id_cliente,
#                     idempleado AS id_empleado,
#                     idvehiculo AS id_vehiculo,
#                     fechahorainicio AS fecha_hora_inicio,
#                     fechahoradevprevista AS fecha_hora_dev_prevista,
#                     fechahoradevreal AS fecha_hora_dev_real,
#                     tarifaaplicada AS tarifa_aplicada,
#                     importetotal AS importe_total,
#                     estado;
#             """, (id_renta,))

#             return cursor.fetchone()





from decimal import Decimal, ROUND_HALF_UP

from psycopg.rows import dict_row

from app.database.connection import obtener_conexion


# ==========================================
# CÁLCULO DEL IMPORTE
# ==========================================

def calcular_importe_renta(fecha_inicio, fecha_devolucion, tarifa_diaria):

    duracion = fecha_devolucion - fecha_inicio

    segundos_totales = (
        Decimal(duracion.days * 86400)
        + Decimal(duracion.seconds)
        + Decimal(duracion.microseconds) / Decimal("1000000")
    )

    segundos_por_dia = Decimal("86400")

    dias_equivalentes = segundos_totales / segundos_por_dia

    importe = Decimal(tarifa_diaria) * dias_equivalentes

    return importe.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )


# ==========================================
# REGISTRO DE RENTAS
# ==========================================

def crear_renta(datos, id_empleado):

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

            # 2. Consultar y bloquear el vehículo.
            cursor.execute("""
                SELECT
                    v.idvehiculo,
                    v.estadoinventario,
                    vr.tarifadiaria

                FROM vehiculo v

                LEFT JOIN vehiculorenta vr
                    ON v.idvehiculo = vr.idvehiculo

                WHERE v.idvehiculo = %s

                FOR UPDATE OF v;
            """, (datos.id_vehiculo,))

            vehiculo = cursor.fetchone()

            # 3. Comprobar que el vehículo exista.
            if vehiculo is None:
                raise ValueError(
                    "El vehículo seleccionado no existe."
                )

            # 4. Validar el estado general del vehículo.
            if vehiculo["estadoinventario"] != "Disponible":
                raise ValueError(
                    "El vehículo no está disponible para renta."
                )

            # 5. Comprobar que esté habilitado para renta.
            if vehiculo["tarifadiaria"] is None:
                raise ValueError(
                    "El vehículo no está habilitado para renta."
                )

            # 6. Obtener la tarifa desde la base de datos.
            tarifa_diaria = vehiculo["tarifadiaria"]

            # 7. Calcular el importe según la duración.
            importe_total = calcular_importe_renta(
                datos.fecha_hora_inicio,
                datos.fecha_hora_dev_prevista,
                tarifa_diaria
            )

            # 8. Registrar la renta.
            # El estado inicial siempre será Reservada.
            cursor.execute("""
                INSERT INTO renta (
                    idcliente,
                    idempleado,
                    idvehiculo,
                    fechahorainicio,
                    fechahoradevprevista,
                    tarifaaplicada,
                    importetotal,
                    estado
                )

                VALUES (
                    %s, %s, %s, %s, %s, %s, %s, 'Reservada'
                )

                RETURNING
                    idrenta,
                    idcliente,
                    idempleado,
                    idvehiculo,
                    fechahorainicio,
                    fechahoradevprevista,
                    fechahoradevreal,
                    tarifaaplicada,
                    importetotal,
                    estado;
            """, (
                datos.id_cliente,
                id_empleado,
                datos.id_vehiculo,
                datos.fecha_hora_inicio,
                datos.fecha_hora_dev_prevista,
                tarifa_diaria,
                importe_total
            ))

            renta = cursor.fetchone()

            # 9. Devolver la renta registrada.
            return {
                "id_renta": renta["idrenta"],
                "id_cliente": renta["idcliente"],
                "id_empleado": renta["idempleado"],
                "id_vehiculo": renta["idvehiculo"],
                "fecha_hora_inicio": renta["fechahorainicio"],
                "fecha_hora_dev_prevista": renta["fechahoradevprevista"],
                "fecha_hora_dev_real": renta["fechahoradevreal"],
                "tarifa_aplicada": renta["tarifaaplicada"],
                "importe_total": renta["importetotal"],
                "estado": renta["estado"]
            }


# ==========================================
# CONSULTA DE RENTAS
# ==========================================

def obtener_rentas(id_empleado, es_administrador):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute("""
                SELECT
                    r.idrenta AS id_renta,
                    r.idcliente AS id_cliente,
                    r.idempleado AS id_empleado,
                    r.idvehiculo AS id_vehiculo,
                    r.fechahorainicio AS fecha_hora_inicio,
                    r.fechahoradevprevista AS fecha_hora_dev_prevista,
                    r.fechahoradevreal AS fecha_hora_dev_real,
                    r.tarifaaplicada AS tarifa_aplicada,
                    r.importetotal AS importe_total,
                    r.estado

                FROM renta r

                WHERE
                    %s = TRUE
                    OR (
                        r.idempleado = %s
                        AND r.fechahorainicio::date = CURRENT_DATE
                    )

                ORDER BY
                    r.fechahorainicio DESC,
                    r.idrenta DESC;
            """, (
                es_administrador,
                id_empleado
            ))

            return cursor.fetchall()


def obtener_renta_por_id(
    id_renta,
    id_empleado,
    es_administrador
):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute("""
                SELECT
                    r.idrenta AS id_renta,
                    r.idcliente AS id_cliente,
                    r.idempleado AS id_empleado,
                    r.idvehiculo AS id_vehiculo,
                    r.fechahorainicio AS fecha_hora_inicio,
                    r.fechahoradevprevista AS fecha_hora_dev_prevista,
                    r.fechahoradevreal AS fecha_hora_dev_real,
                    r.tarifaaplicada AS tarifa_aplicada,
                    r.importetotal AS importe_total,
                    r.estado

                FROM renta r

                WHERE
                    r.idrenta = %s
                    AND (
                        %s = TRUE
                        OR (
                            r.idempleado = %s
                            AND r.fechahorainicio::date = CURRENT_DATE
                        )
                    );
            """, (
                id_renta,
                es_administrador,
                id_empleado
            ))

            return cursor.fetchone()


# ==========================================
# INICIO Y CIERRE DE UNA RENTA
# ==========================================
# Las transiciones Reservada -> Activa y Activa -> Finalizada las realiza
# únicamente el registro de inspecciones (inspeccion_repository.crear_inspeccion):
# la inspección de Entrega activa la renta y la de Devolución la finaliza
# y calcula el importe. Aquí solo se puede crear, consultar y cancelar.


# ==========================================
# CANCELAR RENTA
# ==========================================

def cancelar_renta(
    id_renta,
    id_empleado,
    es_administrador
):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            # 1. Consultar y bloquear la renta.
            cursor.execute("""
                SELECT
                    idrenta,
                    idempleado,
                    estado

                FROM renta

                WHERE idrenta = %s

                FOR UPDATE;
            """, (id_renta,))

            renta = cursor.fetchone()

            if renta is None:
                return None

            # 2. Comprobar permisos.
            if (
                not es_administrador
                and renta["idempleado"] != id_empleado
            ):
                return None

            # 3. Validar el estado actual.
            if renta["estado"] != "Reservada":
                raise ValueError(
                    "Solo se pueden cancelar rentas que estén Reservadas."
                )

            # 4. Comprobar que no exista una inspección de Entrega.
            cursor.execute("""
                SELECT EXISTS (
                    SELECT 1
                    FROM inspeccionrenta
                    WHERE idrenta = %s
                    AND tipo = 'Entrega'
                );
            """, (id_renta,))

            entrega_existe = cursor.fetchone()["exists"]

            if entrega_existe:
                raise ValueError(
                    "No se puede cancelar una renta que ya tiene "
                    "registrada una inspección de Entrega."
                )

            # 5. Cambiar el estado de la renta.
            cursor.execute("""
                UPDATE renta

                SET estado = 'Cancelada'

                WHERE idrenta = %s

                RETURNING
                    idrenta AS id_renta,
                    idcliente AS id_cliente,
                    idempleado AS id_empleado,
                    idvehiculo AS id_vehiculo,
                    fechahorainicio AS fecha_hora_inicio,
                    fechahoradevprevista AS fecha_hora_dev_prevista,
                    fechahoradevreal AS fecha_hora_dev_real,
                    tarifaaplicada AS tarifa_aplicada,
                    importetotal AS importe_total,
                    estado;
            """, (id_renta,))

            return cursor.fetchone()