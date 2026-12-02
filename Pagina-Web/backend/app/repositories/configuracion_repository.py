from psycopg.rows import dict_row

from app.database.connection import obtener_conexion


CONSULTA = """
    SELECT
        nombrecomercial AS nombre_comercial,
        razonsocial AS razon_social,
        rfc,
        telefono,
        correo,
        direccion,
        moneda,
        formatofecha AS formato_fecha,
        zonahoraria AS zona_horaria,
        duracionrentadias AS duracion_renta_dias
    FROM configuracion
    WHERE idconfiguracion = 1;
"""


# ==========================================
# CONSULTA
# ==========================================

def obtener_configuracion():

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(CONSULTA)

            return cursor.fetchone()


# ==========================================
# ACTUALIZACIÓN
# ==========================================

def actualizar_configuracion(datos):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            # Se garantiza la fila única aunque el script de
            # migración no la hubiera insertado.
            cursor.execute("""
                INSERT INTO configuracion (
                    idconfiguracion,
                    nombrecomercial,
                    razonsocial,
                    rfc,
                    telefono,
                    correo,
                    direccion,
                    moneda,
                    formatofecha,
                    zonahoraria,
                    duracionrentadias,
                    actualizadoen
                )
                VALUES (
                    1, %s, %s, %s, %s, %s, %s,
                    %s, %s, %s, %s, CURRENT_TIMESTAMP
                )
                ON CONFLICT (idconfiguracion) DO UPDATE SET
                    nombrecomercial = EXCLUDED.nombrecomercial,
                    razonsocial = EXCLUDED.razonsocial,
                    rfc = EXCLUDED.rfc,
                    telefono = EXCLUDED.telefono,
                    correo = EXCLUDED.correo,
                    direccion = EXCLUDED.direccion,
                    moneda = EXCLUDED.moneda,
                    formatofecha = EXCLUDED.formatofecha,
                    zonahoraria = EXCLUDED.zonahoraria,
                    duracionrentadias = EXCLUDED.duracionrentadias,
                    actualizadoen = CURRENT_TIMESTAMP;
            """, (
                datos["nombre_comercial"],
                datos["razon_social"],
                datos["rfc"],
                datos["telefono"],
                datos["correo"],
                datos["direccion"],
                datos["moneda"],
                datos["formato_fecha"],
                datos["zona_horaria"],
                datos["duracion_renta_dias"]
            ))

            cursor.execute(CONSULTA)

            return cursor.fetchone()