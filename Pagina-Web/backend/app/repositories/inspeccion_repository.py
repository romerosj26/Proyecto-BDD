
from psycopg.rows import dict_row

from app.database.connection import obtener_conexion
from app.repositories.renta_repository import calcular_importe_renta

# ==========================================
# REGISTRO DE INSPECCIONES
# ==========================================


def crear_inspeccion(
    id_renta,
    datos,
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
                    estado,
                    tarifaaplicada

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

            # 3. Validar el estado y recuperar la Entrega.
            fecha_entrega = None

            if datos.tipo == "Entrega":

                if renta["estado"] != "Reservada":
                    raise ValueError(
                        "Solo se puede registrar una inspección "
                        "de Entrega para una renta Reservada."
                    )

            elif datos.tipo == "Devolución":

                if renta["estado"] != "Activa":
                    raise ValueError(
                        "Solo se puede registrar una inspección "
                        "de Devolución para una renta Activa."
                    )

                cursor.execute("""
                    SELECT fechahora
                    FROM inspeccionrenta
                    WHERE idrenta = %s
                      AND tipo = 'Entrega';
                """, (id_renta,))

                entrega = cursor.fetchone()

                if entrega is None:
                    raise ValueError(
                        "No se puede registrar la Devolución "
                        "sin una inspección de Entrega."
                    )

                fecha_entrega = entrega["fechahora"]

            # 4. Insertar la inspección.
            cursor.execute("""
                INSERT INTO inspeccionrenta (
                    idrenta,
                    tipo,
                    fechahora,
                    kilometraje,
                    nivelcombustible,
                    observaciones
                )

                VALUES (
                    %s,
                    %s,
                    CURRENT_TIMESTAMP,
                    %s,
                    %s,
                    %s
                )

                RETURNING
                    idinspeccion AS id_inspeccion,
                    idrenta AS id_renta,
                    tipo,
                    fechahora AS fecha_hora,
                    kilometraje,
                    nivelcombustible AS nivel_combustible,
                    observaciones;
            """, (
                id_renta,
                datos.tipo,
                datos.kilometraje,
                datos.nivel_combustible,
                datos.observaciones
            ))

            inspeccion = cursor.fetchone()

            # 5. Completar la operación de Entrega.
            if datos.tipo == "Entrega":

                cursor.execute("""
                    UPDATE renta
                    SET estado = 'Activa'
                    WHERE idrenta = %s;
                """, (id_renta,))

            # 6. Completar la operación de Devolución.
            elif datos.tipo == "Devolución":

                fecha_devolucion = inspeccion["fecha_hora"]

                if fecha_devolucion <= fecha_entrega:
                    raise ValueError(
                        "La inspección de Devolución debe tener "
                        "una fecha posterior a la inspección de Entrega."
                    )

                importe_total = calcular_importe_renta(
                    fecha_entrega,
                    fecha_devolucion,
                    renta["tarifaaplicada"]
                )

                cursor.execute("""
                    UPDATE renta

                    SET
                        fechahoradevreal = %s,
                        importetotal = %s,
                        estado = 'Finalizada'

                    WHERE idrenta = %s;
                """, (
                    fecha_devolucion,
                    importe_total,
                    id_renta
                ))

            # 7. Devolver la inspección registrada.
            return inspeccion


# ==========================================
# CONSULTA DE INSPECCIONES
# ==========================================

def obtener_inspecciones(
    id_renta,
    id_empleado,
    es_administrador
):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute("""
                SELECT
                    i.idinspeccion AS id_inspeccion,
                    i.idrenta AS id_renta,
                    i.tipo,
                    i.fechahora AS fecha_hora,
                    i.kilometraje,
                    i.nivelcombustible AS nivel_combustible,
                    i.observaciones

                FROM inspeccionrenta i

                INNER JOIN renta r
                    ON i.idrenta = r.idrenta

                WHERE
                    r.idrenta = %s
                    AND (
                        %s = TRUE
                        OR r.idempleado = %s
                    )

                ORDER BY i.fechahora ASC;
            """, (
                id_renta,
                es_administrador,
                id_empleado
            ))

            return cursor.fetchall()
