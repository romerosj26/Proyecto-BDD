
from psycopg.rows import dict_row

from app.database.connection import obtener_conexion


# ==========================================
# CONSULTAS AUXILIARES
# ==========================================

def _obtener_cliente(cursor, id_cliente):

    consulta = """
        SELECT
            c.idcliente AS id_cliente,
            c.nombre,
            c.apellidopaterno AS apellido_paterno,
            c.apellidomaterno AS apellido_materno,
            c.correo,
            c.calle,
            c.numero,
            c.colonia,
            c.codigopostal AS codigo_postal,
            c.alcaldiamunicipio AS alcaldia_municipio,
            c.estadocliente AS estado_cliente,

            ARRAY(
                SELECT tc.telefono
                FROM telefonocliente tc
                WHERE tc.idcliente = c.idcliente
                ORDER BY tc.telefono
            ) AS telefonos

        FROM cliente c
        WHERE c.idcliente = %s;
    """

    cursor.execute(consulta, (id_cliente,))

    return cursor.fetchone()


# ==========================================
# CONSULTAR CLIENTES
# ==========================================

def obtener_todos():

    consulta = """
        SELECT
            c.idcliente AS id_cliente,
            c.nombre,
            c.apellidopaterno AS apellido_paterno,
            c.apellidomaterno AS apellido_materno,
            c.correo,
            c.calle,
            c.numero,
            c.colonia,
            c.codigopostal AS codigo_postal,
            c.alcaldiamunicipio AS alcaldia_municipio,
            c.estadocliente AS estado_cliente,

            ARRAY(
                SELECT tc.telefono
                FROM telefonocliente tc
                WHERE tc.idcliente = c.idcliente
                ORDER BY tc.telefono
            ) AS telefonos

        FROM cliente c
        ORDER BY c.idcliente;
    """

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(consulta)

            return cursor.fetchall()


# ==========================================
# CONSULTAR UN CLIENTE
# ==========================================

def obtener_por_id(id_cliente):

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            return _obtener_cliente(cursor, id_cliente)


# ==========================================
# REGISTRAR CLIENTE
# ==========================================

def crear_cliente(datos):

    consulta_cliente = """
        INSERT INTO cliente (
            nombre,
            apellidopaterno,
            apellidomaterno,
            correo,
            calle,
            numero,
            colonia,
            codigopostal,
            alcaldiamunicipio,
            estadocliente
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING idcliente;
    """

    consulta_telefono = """
        INSERT INTO telefonocliente (
            idcliente,
            telefono
        )
        VALUES (%s, %s);
    """

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(
                consulta_cliente,
                (
                    datos["nombre"],
                    datos["apellido_paterno"],
                    datos.get("apellido_materno"),
                    datos["correo"],
                    datos["calle"],
                    datos["numero"],
                    datos["colonia"],
                    datos["codigo_postal"],
                    datos["alcaldia_municipio"],
                    datos.get("estado_cliente") or "Activo"
                )
            )

            resultado = cursor.fetchone()
            id_cliente = resultado["idcliente"]

            telefonos = datos.get("telefonos", [])

            if telefonos:
                cursor.executemany(
                    consulta_telefono,
                    [
                        (id_cliente, telefono)
                        for telefono in telefonos
                    ]
                )

            return _obtener_cliente(cursor, id_cliente)


# ==========================================
# ACTUALIZAR CLIENTE
# ==========================================

def actualizar_cliente(id_cliente, datos):

    equivalencias = {
        "nombre": "nombre",
        "apellido_paterno": "apellidopaterno",
        "apellido_materno": "apellidomaterno",
        "correo": "correo",
        "calle": "calle",
        "numero": "numero",
        "colonia": "colonia",
        "codigo_postal": "codigopostal",
        "alcaldia_municipio": "alcaldiamunicipio",
        "estado_cliente": "estadocliente"
    }

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            # Bloqueamos el cliente durante la actualización.
            cursor.execute("""
                SELECT idcliente
                FROM cliente
                WHERE idcliente = %s
                FOR UPDATE;
            """, (id_cliente,))

            cliente = cursor.fetchone()

            if cliente is None:
                return None

            # Separamos los datos generales de los teléfonos.
            campos_cliente = {
                clave: valor
                for clave, valor in datos.items()
                if clave in equivalencias
            }

            # Actualizamos únicamente los campos recibidos.
            if campos_cliente:

                asignaciones = ", ".join(
                    f"{equivalencias[campo]} = %s"
                    for campo in campos_cliente
                )

                valores = list(campos_cliente.values())
                valores.append(id_cliente)

                cursor.execute(
                    f"""
                    UPDATE cliente
                    SET {asignaciones}
                    WHERE idcliente = %s;
                    """,
                    valores
                )

            # Si se enviaron teléfonos, reemplazamos la lista.
            if "telefonos" in datos:

                cursor.execute("""
                    DELETE FROM telefonocliente
                    WHERE idcliente = %s;
                """, (id_cliente,))

                telefonos = datos["telefonos"]

                if telefonos:
                    cursor.executemany(
                        """
                        INSERT INTO telefonocliente (
                            idcliente,
                            telefono
                        )
                        VALUES (%s, %s);
                        """,
                        [
                            (id_cliente, telefono)
                            for telefono in telefonos
                        ]
                    )

            return _obtener_cliente(cursor, id_cliente)


# ==========================================
# ELIMINAR CLIENTE
# ==========================================

def eliminar_cliente(id_cliente):

    consulta = """
        DELETE FROM cliente
        WHERE idcliente = %s
        RETURNING idcliente;
    """

    with obtener_conexion() as conexion:

        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(consulta, (id_cliente,))

            resultado = cursor.fetchone()

            return resultado is not None
