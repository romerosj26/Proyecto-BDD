
from psycopg.rows import dict_row

from app.database.connection import obtener_conexion


# ==========================================
# CONSULTAS INTERNAS
# ==========================================

def _obtener_empleado(cursor, id_empleado):

    cursor.execute("""
        SELECT
            e.idempleado AS id_empleado,
            e.numeroempleado AS numero_empleado,
            e.nombre,
            e.apellidopaterno AS apellido_paterno,
            e.apellidomaterno AS apellido_materno,
            e.telefono,
            e.correo,
            u.nombreusuario AS nombre_usuario,
            u.rol,
            u.activo
        FROM empleado e
        LEFT JOIN usuario u
            ON e.idempleado = u.idempleado
        WHERE e.idempleado = %s;
    """, (id_empleado,))

    return cursor.fetchone()


# ==========================================
# CONSULTAR TODOS LOS EMPLEADOS
# ==========================================

def obtener_todos():

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute("""
                SELECT
                    e.idempleado AS id_empleado,
                    e.numeroempleado AS numero_empleado,
                    e.nombre,
                    e.apellidopaterno AS apellido_paterno,
                    e.apellidomaterno AS apellido_materno,
                    e.telefono,
                    e.correo,
                    u.nombreusuario AS nombre_usuario,
                    u.rol,
                    u.activo
                FROM empleado e
                LEFT JOIN usuario u
                    ON e.idempleado = u.idempleado
                ORDER BY e.idempleado;
            """)

            return cursor.fetchall()


# ==========================================
# CONSULTAR EMPLEADO POR ID
# ==========================================

def obtener_por_id(id_empleado):

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            return _obtener_empleado(cursor, id_empleado)


# ==========================================
# REGISTRAR EMPLEADO Y SU CUENTA
# ==========================================

def crear_empleado(datos):
    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            # 1. Obtener el siguiente ID generado por PostgreSQL.
            cursor.execute("""
                SELECT nextval(
                    pg_get_serial_sequence('empleado', 'idempleado')
                ) AS idempleado;
            """)

            resultado = cursor.fetchone()
            id_empleado = resultado["idempleado"]

            # 2. Construir automáticamente el número de empleado.
            numero_empleado = f"EMP-{id_empleado:05d}"

            # 3. Registrar los datos del empleado.
            cursor.execute("""
                INSERT INTO empleado (
                    idempleado,
                    numeroempleado,
                    nombre,
                    apellidopaterno,
                    apellidomaterno,
                    telefono,
                    correo
                )
                OVERRIDING SYSTEM VALUE
                VALUES (%s, %s, %s, %s, %s, %s, %s);
            """, (
                id_empleado,
                numero_empleado,
                datos["nombre"],
                datos["apellido_paterno"],
                datos["apellido_materno"],
                datos["telefono"],
                datos["correo"]
            ))

            # 4. Crear la cuenta de usuario del empleado.
            cursor.execute("""
                INSERT INTO usuario (
                    idempleado,
                    nombreusuario,
                    password_hash,
                    rol,
                    activo
                )
                VALUES (%s, %s, %s, 'Empleado', TRUE);
            """, (
                id_empleado,
                datos["nombre_usuario"],
                datos["password_hash"]
            ))

            # 5. Obtener el empleado junto con su cuenta.
            return _obtener_empleado(cursor, id_empleado)


# ==========================================
# ACTUALIZAR DATOS DEL EMPLEADO
# ==========================================

def actualizar_empleado(id_empleado, datos):

    columnas_permitidas = {
        "nombre": "nombre",
        "apellido_paterno": "apellidopaterno",
        "apellido_materno": "apellidomaterno",
        "telefono": "telefono",
        "correo": "correo"
    }

    campos = {
        columna: valor
        for columna, valor in datos.items()
        if columna in columnas_permitidas
    }

    if not campos:
        return obtener_por_id(id_empleado)

    asignaciones = ", ".join(
        f"{columnas_permitidas[columna]} = %s"
        for columna in campos
    )

    valores = list(campos.values())

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute(
                f"""
                UPDATE empleado
                SET {asignaciones}
                WHERE idempleado = %s;
                """,
                (*valores, id_empleado)
            )

            if cursor.rowcount == 0:
                return None

            return _obtener_empleado(cursor, id_empleado)


# ==========================================
# ACTIVAR / DESACTIVAR CUENTA
# ==========================================

def cambiar_estado_usuario(id_empleado, activo):

    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            cursor.execute("""
                UPDATE usuario
                SET activo = %s
                WHERE idempleado = %s
                AND rol = 'Empleado';
            """, (activo, id_empleado))

            if cursor.rowcount == 0:
                return None

            return _obtener_empleado(cursor, id_empleado)

def cambiar_rol(id_empleado, nuevo_rol):
    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            # Bloquear los administradores activos para evitar
            # cambios concurrentes que dejen al sistema sin administradores.
            cursor.execute("""
                SELECT idempleado
                FROM usuario
                WHERE rol = 'Administrador'
                AND activo = TRUE
                FOR UPDATE;
            """)
            administradores_activos = cursor.fetchall()

            cursor.execute("""
                SELECT rol, activo
                FROM usuario
                WHERE idempleado = %s
                FOR UPDATE;
            """, (id_empleado,))

            usuario = cursor.fetchone()

            if usuario is None:
                return None

            # No permitir degradar al último administrador activo.
            if (
                usuario["rol"] == "Administrador"
                and usuario["activo"]
                and nuevo_rol != "Administrador"
                and len(administradores_activos) <= 1
            ):
                raise ValueError(
                    "No puedes cambiar el rol del último administrador activo."
                )

            cursor.execute("""
                UPDATE usuario
                SET rol = %s
                WHERE idempleado = %s;
            """, (nuevo_rol, id_empleado))

            return _obtener_empleado(cursor, id_empleado)

def eliminar_empleado(id_empleado):
    with obtener_conexion() as conexion:
        with conexion.cursor(row_factory=dict_row) as cursor:

            # Bloquear los administradores activos.
            cursor.execute("""
                SELECT idempleado
                FROM usuario
                WHERE rol = 'Administrador'
                AND activo = TRUE
                FOR UPDATE;
            """)
            administradores_activos = cursor.fetchall()

            # Comprobar que el empleado exista.
            cursor.execute("""
                SELECT idempleado
                FROM empleado
                WHERE idempleado = %s;
            """, (id_empleado,))

            empleado = cursor.fetchone()

            if empleado is None:
                return False

            # Consultar si tiene cuenta de usuario.
            cursor.execute("""
                SELECT rol, activo
                FROM usuario
                WHERE idempleado = %s
                FOR UPDATE;
            """, (id_empleado,))

            usuario = cursor.fetchone()

            # No eliminar al último administrador activo.
            if (
                usuario is not None
                and usuario["rol"] == "Administrador"
                and usuario["activo"]
                and len(administradores_activos) <= 1
            ):
                raise ValueError(
                    "No puedes eliminar al último administrador activo."
                )

            # Primero eliminar la cuenta de usuario.
            cursor.execute("""
                DELETE FROM usuario
                WHERE idempleado = %s;
            """, (id_empleado,))

            # Después eliminar el empleado.
            # Las ventas y rentas pueden impedir esta operación
            # mediante sus restricciones de clave foránea.
            cursor.execute("""
                DELETE FROM empleado
                WHERE idempleado = %s;
            """, (id_empleado,))

            return True